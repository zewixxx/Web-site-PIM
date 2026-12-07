/* Compte administrateur : vérification du mot de passe (scrypt), sessions côté serveur, limite des tentatives.
   Un seul compte, défini par ADMIN_USER et ADMIN_PASSWORD_HASH (voir scripts/admin-mot-de-passe.mjs).
   La session est un cookie HttpOnly signé qui ne contient qu'un identifiant ; l'état de la session (date, dernière
   activité, jeton CSRF) est dans DATA_DIR/admin-sessions.json, donc une session se révoque en la supprimant. */
import "server-only";
import { createHash, randomBytes, scrypt } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { config } from "./config";
import { journalAdmin } from "./journal";
import { controleOrigine, egal, maintenant, nonce, signer } from "./securite";
import { etat, type Valeur } from "./store";

const NOMS_COOKIE = ["__Host-pim_admin", "pim_admin"] as const;
const LONGUEUR_ID = 43; // 32 octets en base64url

/* Réglages scrypt des nouvelles empreintes : coût N = 2^15, taille de bloc r = 8, parallélisme p = 1, clé de 64 octets */
const SCRYPT_COUT = 32768;
const SCRYPT_BLOC = 8;
const SCRYPT_PARALLELISME = 1;
const SCRYPT_LONGUEUR_CLE = 64;
const SEL_OCTETS = 16;
/** empreintes acceptées : coût 2^14 à 2^17, bloc 1 à 16, parallélisme 1 à 4, clé d'au moins 32 octets */
const SCRYPT_COUTS_ACCEPTES = [2 ** 14, 2 ** 15, 2 ** 16, 2 ** 17];
const SCRYPT_BLOC_MAX = 16;
const SCRYPT_PARALLELISME_MAX = 4;
const CLE_OCTETS_MIN = 32;
/** au-delà, le mot de passe saisi est tronqué (évite un calcul coûteux sur un texte énorme) */
const MOT_DE_PASSE_LONGUEUR_MAX = 256;

const UNE_HEURE = 3600;
/** sessions ouvertes en même temps, au plus : à la connexion, les plus anciennes au-delà sont fermées */
const SESSIONS_MAX = 5;
/** la date de dernière activité d'une session n'est réécrite qu'au plus une fois par minute */
const ACTIVITE_PRECISION = 60;
const JETON_CSRF_OCTETS = 24;
const ID_SESSION_OCTETS = 32;

/* ---------- mot de passe ---------- */

function deriver(motDePasse: string, sel: Buffer, cout: number, bloc: number, parallelisme: number, longueur: number): Promise<Buffer> {
  return new Promise((ok, ko) => {
    /* mémoire nécessaire à scrypt : 128 × N × r octets ; on en autorise le double */
    scrypt(motDePasse.normalize("NFKC"), sel, longueur, { N: cout, r: bloc, p: parallelisme, maxmem: 256 * cout * bloc }, (e, cle) => (e ? ko(e) : ok(cle)));
  });
}

/* Format : scrypt:N:r:p:sel:empreinte (base64url, sans « $ » : le fichier .env le développerait comme une variable) */
const EMPREINTE_BIDON = `scrypt:${SCRYPT_COUT}:${SCRYPT_BLOC}:${SCRYPT_PARALLELISME}:` + "A".repeat(22) + ":" + "A".repeat(86);

/** Vrai si `saisi` correspond à l'empreinte. Le temps de calcul est le même si l'empreinte est absente ou mal formée. */
export async function verifierMotDePasse(saisi: string, empreinte: string): Promise<boolean> {
  const parties = empreinte.split(":");
  const valide = parties.length === 6 && parties[0] === "scrypt";
  const [, texteCout, texteBloc, texteParallelisme, sel, attendue] = valide ? parties : EMPREINTE_BIDON.split(":");
  const [cout, bloc, parallelisme] = [Number(texteCout), Number(texteBloc), Number(texteParallelisme)];
  const reglagesAcceptes = SCRYPT_COUTS_ACCEPTES.includes(cout) && bloc >= 1 && bloc <= SCRYPT_BLOC_MAX && parallelisme >= 1 && parallelisme <= SCRYPT_PARALLELISME_MAX;
  const octetsAttendus = Buffer.from(attendue, "base64url");
  if (!reglagesAcceptes || octetsAttendus.length < CLE_OCTETS_MIN) return false;
  const calculee = await deriver(saisi.slice(0, MOT_DE_PASSE_LONGUEUR_MAX), Buffer.from(sel, "base64url"), cout, bloc, parallelisme, octetsAttendus.length);
  return valide && egal(calculee.toString("base64url"), octetsAttendus.toString("base64url"));
}

export async function empreinteMotDePasse(motDePasse: string): Promise<string> {
  const sel = randomBytes(SEL_OCTETS);
  const cle = await deriver(motDePasse, sel, SCRYPT_COUT, SCRYPT_BLOC, SCRYPT_PARALLELISME, SCRYPT_LONGUEUR_CLE);
  return `scrypt:${SCRYPT_COUT}:${SCRYPT_BLOC}:${SCRYPT_PARALLELISME}:${sel.toString("base64url")}:${cle.toString("base64url")}`;
}

/** Identifiant et mot de passe saisis : les deux sont toujours vérifiés (même durée de réponse quel que soit l'échec). */
export async function identifiantsValides(utilisateur: string, motDePasse: string): Promise<boolean> {
  const cfg = config().admin;
  const mdpOk = await verifierMotDePasse(motDePasse, cfg.empreinte);
  const userOk = egal(createHash("sha256").update(utilisateur).digest("hex"), createHash("sha256").update(cfg.utilisateur).digest("hex"));
  return mdpOk && userOk;
}

export function administrationActive(): boolean {
  return config().admin.empreinte !== "";
}

/* ---------- limite des tentatives ---------- */

type Limites = { ips: { [ip: string]: Valeur }; global: Valeur[] };

function lireLimites(d: { [cle: string]: Valeur }): Limites {
  const ips = typeof d.ips === "object" && d.ips !== null && !Array.isArray(d.ips) ? (d.ips as Limites["ips"]) : {};
  const global = Array.isArray(d.global) ? d.global : [];
  d.ips = ips;
  d.global = global;
  return { ips, global };
}

const recents = (liste: Valeur | undefined, depuis: number): number[] =>
  Array.isArray(liste) ? liste.filter((t): t is number => typeof t === "number" && t > depuis) : [];

/** Vrai si cette adresse (ou le site entier) a trop échoué récemment : la connexion est refusée sans vérifier le mot de passe. */
export function connexionBloquee(ip: string): Promise<boolean> {
  const cfg = config().admin;
  const maintenantS = maintenant();
  return etat("admin-limites", (d) => {
    const { ips, global } = lireLimites(d);
    for (const cle of Object.keys(ips)) {
      const echecs = recents(ips[cle], maintenantS - cfg.fenetreEchecs);
      if (echecs.length === 0) delete ips[cle];
      else ips[cle] = echecs;
    }
    d.global = recents(global, maintenantS - UNE_HEURE);
    return recents(ips[ip], maintenantS - cfg.fenetreEchecs).length >= cfg.echecsMax || (d.global as number[]).length >= cfg.echecsGlobauxMax;
  });
}

export function noterEchec(ip: string): Promise<void> {
  const maintenantS = maintenant();
  return etat("admin-limites", (d) => {
    const { ips, global } = lireLimites(d);
    ips[ip] = [...recents(ips[ip], maintenantS - config().admin.fenetreEchecs), maintenantS];
    d.global = [...recents(global, maintenantS - UNE_HEURE), maintenantS];
  });
}

export function effacerEchecs(ip: string): Promise<void> {
  return etat("admin-limites", (d) => {
    const { ips } = lireLimites(d);
    delete ips[ip];
  });
}

/* ---------- sessions ---------- */

export interface SessionAdmin {
  /** empreinte de l'identifiant (clé dans admin-sessions.json) */
  cle: string;
  /** jeton à renvoyer dans l'en-tête X-CSRF-Token des requêtes d'écriture */
  csrf: string;
}

const empreinteId = (id: string): string => createHash("sha256").update(id).digest("hex");

/** Session enregistrée dans admin-sessions.json (clés courtes : format du fichier, gardé tel quel). */
interface SessionEnregistree {
  /** création (secondes) */
  c: number;
  /** dernière activité (secondes) */
  v: number;
  csrf: string;
}

function lireSession(brut: Valeur | undefined): SessionEnregistree | null {
  if (typeof brut !== "object" || brut === null || Array.isArray(brut)) return null;
  return { c: Number(brut.c), v: Number(brut.v), csrf: String(brut.csrf) };
}

/** Session trop ancienne ou inactive depuis trop longtemps (NaN, donc fichier abîmé : expirée aussi). */
function sessionExpiree(s: SessionEnregistree, maintenantS: number, cfg: ReturnType<typeof config>["admin"]): boolean {
  return !(maintenantS - s.c <= cfg.dureeSession && maintenantS - s.v <= cfg.inactivite);
}

/** Crée une session et renvoie la valeur du cookie. */
export async function ouvrirSession(): Promise<string> {
  const cfg = config().admin;
  const id = nonce(ID_SESSION_OCTETS);
  const maintenantS = maintenant();
  await etat("admin-sessions", (d) => {
    for (const [cle, brut] of Object.entries(d)) {
      const session = lireSession(brut);
      if (session === null || sessionExpiree(session, maintenantS, cfg)) delete d[cle];
    }
    /* au plus SESSIONS_MAX sessions ouvertes, celle-ci comprise : les plus anciennes sont fermées */
    const triees = Object.entries(d).sort((a, b) => (lireSession(a[1])?.c ?? 0) - (lireSession(b[1])?.c ?? 0));
    for (const [cle] of triees.slice(0, Math.max(0, triees.length - (SESSIONS_MAX - 1)))) delete d[cle];
    const nouvelle: SessionEnregistree = { c: maintenantS, v: maintenantS, csrf: nonce(JETON_CSRF_OCTETS) };
    d[empreinteId(id)] = { ...nouvelle };
  });
  return id + "." + (await signer("admin|" + id));
}

async function lireCookie(): Promise<string | null> {
  const jar = await cookies();
  for (const nom of NOMS_COOKIE) {
    const valeur = jar.get(nom)?.value;
    if (valeur !== undefined && valeur !== "") return valeur;
  }
  return null;
}

/** Session valide de la requête en cours, ou null. Prolonge l'inactivité ; refuse une session expirée ou révoquée. */
export async function sessionCourante(): Promise<SessionAdmin | null> {
  if (!administrationActive()) return null;
  const brut = await lireCookie();
  if (brut === null) return null;
  const [id = "", signature = ""] = brut.split(".");
  if (id.length !== LONGUEUR_ID || signature === "" || !egal(signature, await signer("admin|" + id))) return null;
  const cfg = config().admin;
  const cle = empreinteId(id);
  const maintenantS = maintenant();
  return etat("admin-sessions", (d) => {
    const session = lireSession(d[cle]);
    if (session === null) return null;
    if (sessionExpiree(session, maintenantS, cfg)) {
      delete d[cle];
      return null;
    }
    const brut = d[cle] as { [cle: string]: Valeur };
    if (maintenantS - session.v > ACTIVITE_PRECISION) brut.v = maintenantS;
    return { cle, csrf: session.csrf };
  });
}

export function fermerSession(cle: string): Promise<void> {
  return etat("admin-sessions", (d) => {
    delete d[cle];
  });
}

/** Pour les pages : renvoie la session ou redirige vers la page de connexion. */
export async function exigerSession(): Promise<SessionAdmin> {
  const session = await sessionCourante();
  if (session === null) redirect("/admin");
  return session;
}

/* ---------- réponses des routes d'écriture ---------- */

export function reponseJson(donnees: unknown, statut = 200): Response {
  return new Response(JSON.stringify(donnees), {
    status: statut,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** Contrôles communs aux routes d'écriture : administration active, origine du site, session valide, jeton CSRF. */
export async function gardeEcriture(request: Request): Promise<{ session: SessionAdmin } | { erreur: Response }> {
  if (!administrationActive()) return { erreur: reponseJson({ ok: false, message: "Introuvable." }, 404) };
  const refus = controleOrigine(request, config().admin.hotes);
  if (refus !== "") {
    await journalAdmin(request.headers, "refus", "écriture refusée : " + refus);
    return { erreur: reponseJson({ ok: false, message: "Requête refusée." }, 403) };
  }
  const session = await sessionCourante();
  if (session === null) return { erreur: reponseJson({ ok: false, message: "Session expirée : reconnectez-vous." }, 401) };
  if (!egal(request.headers.get("x-csrf-token") ?? "", session.csrf)) {
    await journalAdmin(request.headers, "refus", "jeton CSRF invalide");
    return { erreur: reponseJson({ ok: false, message: "Jeton de sécurité invalide : rechargez la page." }, 403) };
  }
  return { session };
}

/** Corps JSON d'une requête, ou undefined s'il est absent, trop volumineux ou invalide. */
export async function lireJson(request: Request, max = 2_000_000): Promise<unknown> {
  /* longueur annoncée obligatoire : un envoi « chunked » sans Content-Length serait lu sans limite */
  const lg = Number(request.headers.get("content-length") ?? "");
  if (!Number.isFinite(lg) || lg <= 0 || lg > max) return undefined;
  try {
    const texte = await request.text();
    return texte.length > max ? undefined : (JSON.parse(texte) as unknown);
  } catch {
    return undefined;
  }
}
