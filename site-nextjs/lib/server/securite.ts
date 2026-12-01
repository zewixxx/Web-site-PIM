/* Outils de sécurité partagés : clé secrète, signatures HMAC, adresse IP, HTTPS, contrôle d'origine. */
import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import path from "node:path";
import { config } from "./config";

let secretMemo: Promise<string> | null = null;

async function chargerSecret(): Promise<string> {
  const cfg = config();
  if (cfg.secret.length >= 32) return cfg.secret;
  await mkdir(cfg.dossierDonnees, { recursive: true, mode: 0o700 });
  const fichier = path.join(cfg.dossierDonnees, "cle-secrete.key");
  try {
    const k = (await readFile(fichier, "utf8")).trim();
    if (k.length >= 64) return k;
  } catch {
    /* pas encore de clé */
  }
  const nouvelle = randomBytes(32).toString("hex");
  await writeFile(fichier, nouvelle, { mode: 0o600 });
  return nouvelle;
}

/** Clé de signature : CONTACT_SECRET (≥ 32 caractères) sinon DATA_DIR/cle-secrete.key (64 hex, créée au premier appel).
    Une seule lecture par processus (promesse partagée : pas de double création). */
export function secret(): Promise<string> {
  if (secretMemo === null) {
    secretMemo = chargerSecret().catch((e: unknown) => {
      secretMemo = null;
      throw e;
    });
  }
  return secretMemo;
}

export function b64url(octets: Buffer): string {
  return octets.toString("base64url");
}

export function nonce(octets: number): string {
  return b64url(randomBytes(octets));
}

/** base64url(HMAC-SHA256(donnees)), sans « = » */
export async function signer(donnees: string): Promise<string> {
  return createHmac("sha256", await secret()).update(donnees).digest("base64url");
}

/** Comparaison à temps constant. */
export function egal(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Adresse du visiteur. Derrière nginx, X-Real-IP = $remote_addr (posé par nginx, écrase la valeur du client).
    Node écoute sur 127.0.0.1 uniquement : personne d'autre que nginx ne peut fournir cet en-tête. */
export function ip(headers: Headers): string {
  const reelle = (headers.get("x-real-ip") ?? "").trim();
  if (isIP(reelle)) return reelle;
  const chaine = (headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim());
  const derniere = chaine[chaine.length - 1] ?? "";
  return isIP(derniere) ? derniere : "0.0.0.0";
}

/** L'adresse IP n'est jamais stockée en clair (RGPD) : empreinte tronquée. */
export async function ipHash(headers: Headers): Promise<string> {
  try {
    return createHmac("sha256", await secret()).update(ip(headers)).digest("hex").slice(0, 16);
  } catch {
    return "inconnue";
  }
}

export function estHttps(request: Request): boolean {
  const proto = (request.headers.get("x-forwarded-proto") ?? "").split(",")[0].trim().toLowerCase();
  if (proto) return proto === "https";
  return new URL(request.url).protocol === "https:";
}

export function nomCookie(request: Request): string {
  return estHttps(request) ? "__Host-pim_cf" : "pim_cf";
}

export function nomCookieAdmin(request: Request): string {
  return estHttps(request) ? "__Host-pim_admin" : "pim_admin";
}

/** Contrôle d'origine des POST : Origin (ou Referer) parmi les domaines autorisés, et Sec-Fetch-Site.
    Renvoie la raison du refus (journalisée) ou "" si la requête vient bien du site. */
export function controleOrigine(request: Request, hotes: string[] = config().hotes): string {
  const origine = request.headers.get("origin") ?? request.headers.get("referer") ?? "";
  let hote = "";
  try {
    const u = new URL(origine);
    hote = u.hostname.toLowerCase() + (u.port ? ":" + u.port : "");
  } catch {
    hote = "";
  }
  if (origine === "" || !hotes.includes(hote)) return "origine " + origine.slice(0, 100);
  const sfs = request.headers.get("sec-fetch-site") ?? "";
  if (sfs !== "" && sfs !== "same-origin" && sfs !== "none") return "sec-fetch-site " + sfs;
  return "";
}

export function maintenant(): number {
  return Math.floor(Date.now() / 1000);
}
