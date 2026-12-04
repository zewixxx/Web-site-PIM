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

/* ---------- mot de passe ---------- */

function deriver(motDePasse: string, sel: Buffer, n: number, r: number, p: number, longueur: number): Promise<Buffer> {
  return new Promise((ok, ko) => {
    scrypt(motDePasse.normalize("NFKC"), sel, longueur, { N: n, r, p, maxmem: 256 * n * r }, (e, cle) => (e ? ko(e) : ok(cle)));
  });
}

/* Format : scrypt:N:r:p:sel:empreinte (base64url, sans « $ » : le fichier .env le développerait comme une variable) */
const EMPREINTE_BIDON = "scrypt:32768:8:1:" + "A".repeat(22) + ":" + "A".repeat(86);

/** Vrai si `saisi` correspond à l'empreinte. Le temps de calcul est le même si l'empreinte est absente ou mal formée. */
export async function verifierMotDePasse(saisi: string, empreinte: string): Promise<boolean> {
  const parties = empreinte.split(":");
  const valide = parties.length === 6 && parties[0] === "scrypt";
  const [, n, r, p, sel, attendue] = valide ? parties : EMPREINTE_BIDON.split(":");
  const [N, R, P] = [Number(n), Number(r), Number(p)];
  const bornes = [14, 15, 16, 17].map((e) => 2 ** e).includes(N) && R >= 1 && R <= 16 && P >= 1 && P <= 4;
  const octetsAttendus = Buffer.from(attendue, "base64url");
  if (!bornes || octetsAttendus.length < 32) return false;
  const calculee = await deriver(saisi.slice(0, 256), Buffer.from(sel, "base64url"), N, R, P, octetsAttendus.length);
  return valide && egal(calculee.toString("base64url"), octetsAttendus.toString("base64url"));
}

export async function empreinteMotDePasse(motDePasse: string): Promise<string> {
  const sel = randomBytes(16);
  const cle = await deriver(motDePasse, sel, 32768, 8, 1, 64);
  return `scrypt:32768:8:1:${sel.toString("base64url")}:${cle.toString("base64url")}`;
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
      const r = recents(ips[cle], maintenantS - cfg.fenetreEchecs);
      if (r.length === 0) delete ips[cle];
      else ips[cle] = r;
    }
    d.global = recents(global, maintenantS - 3600);
    return recents(ips[ip], maintenantS - cfg.fenetreEchecs).length >= cfg.echecsMax || (d.global as number[]).length >= cfg.echecsGlobauxMax;
  });
}

export function noterEchec(ip: string): Promise<void> {
  const maintenantS = maintenant();
  return etat("admin-limites", (d) => {
    const { ips, global } = lireLimites(d);
    ips[ip] = [...recents(ips[ip], maintenantS - config().admin.fenetreEchecs), maintenantS];
    d.global = [...recents(global, maintenantS - 3600), maintenantS];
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

/** Crée une session et renvoie la valeur du cookie. */
export async function ouvrirSession(): Promise<string> {
  const cfg = config().admin;
  const id = nonce(32);
  const maintenantS = maintenant();
  await etat("admin-sessions", (d) => {
    for (const [cle, s] of Object.entries(d)) {
      const v = typeof s === "object" && s !== null && !Array.isArray(s) ? s : null;
      if (v === null || maintenantS - Number(v.c) > cfg.dureeSession || maintenantS - Number(v.v) > cfg.inactivite) delete d[cle];
    }
    /* au plus 5 sessions ouvertes : les plus anciennes sont fermées */
    const triees = Object.entries(d).sort((a, b) => Number((a[1] as { c: number }).c) - Number((b[1] as { c: number }).c));
    for (const [cle] of triees.slice(0, Math.max(0, triees.length - 4))) delete d[cle];
    d[empreinteId(id)] = { c: maintenantS, v: maintenantS, csrf: nonce(24) };
  });
  return id + "." + (await signer("admin|" + id));
}

async function lireCookie(): Promise<string | null> {
  const jar = await cookies();
  for (const nom of NOMS_COOKIE) {
    const v = jar.get(nom)?.value;
    if (v !== undefined && v !== "") return v;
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
    const s = d[cle];
    if (typeof s !== "object" || s === null || Array.isArray(s)) return null;
    if (maintenantS - Number(s.c) > cfg.dureeSession || maintenantS - Number(s.v) > cfg.inactivite) {
      delete d[cle];
      return null;
    }
    if (maintenantS - Number(s.v) > 60) s.v = maintenantS;
    return { cle, csrf: String(s.csrf) };
  });
}

export function fermerSession(cle: string): Promise<void> {
  return etat("admin-sessions", (d) => {
    delete d[cle];
  });
}

/** Pour les pages : renvoie la session ou redirige vers la page de connexion. */
export async function exigerSession(): Promise<SessionAdmin> {
  const s = await sessionCourante();
  if (s === null) redirect("/admin");
  return s;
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
