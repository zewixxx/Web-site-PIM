/* Journaux (LOG_DIR) : contact.log pour le formulaire, admin.log pour l'administration.
   Adresse IP en empreinte, rotation au-delà de 512 Ko. */
import "server-only";
import { appendFile, chmod, mkdir, readFile, rename, stat } from "node:fs/promises";
import path from "node:path";
import { config } from "./config";
import { ipHash } from "./securite";

/** Date ISO 8601 à l'heure de Paris, avec le décalage horaire. */
export function dateParis(d: Date): string {
  const parties = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "longOffset",
  }).formatToParts(d);
  const partie = (type: Intl.DateTimeFormatPartTypes): string => parties.find((x) => x.type === type)?.value ?? "";
  const decalage = partie("timeZoneName").replace("GMT", "") || "+00:00";
  return `${partie("year")}-${partie("month")}-${partie("day")}T${partie("hour")}:${partie("minute")}:${partie("second")}${decalage}`;
}

/** au-delà de 512 Ko, le journal est renommé en « .1 » (l'ancien « .1 » est remplacé) et un nouveau commence */
const TAILLE_JOURNAL_MAX = 512 * 1024;

async function ecrire(fichierJournal: string, headers: Headers, niveau: string, msg: string): Promise<void> {
  try {
    const dossier = config().dossierJournaux;
    await mkdir(dossier, { recursive: true, mode: 0o700 });
    const fichier = path.join(dossier, fichierJournal);
    const ligne = `${dateParis(new Date())} [${niveau}] ip=${await ipHash(headers)} ${msg.replace(/[\x00-\x1F\x7F]+/g, " ")}\n`;
    try {
      if ((await stat(fichier)).size > TAILLE_JOURNAL_MAX) await rename(fichier, fichier + ".1");
    } catch {
      /* pas encore de journal : rien à faire tourner */
    }
    await appendFile(fichier, ligne, { mode: 0o600 });
    await chmod(fichier, 0o600);
  } catch {
    /* le journal ne doit jamais bloquer une réponse */
  }
}

/** Dernières actions de l'administration, sans l'empreinte d'adresse IP (la plus récente en premier). */
/* Niveaux liés aux tentatives d'accès : résumés à part pour ne pas noyer les actions de contenu */
const NIVEAUX_SECURITE = new Set(["refus", "echec", "bloque"]);

export async function activiteAdmin(n: number): Promise<{ date: string; niveau: string; message: string }[]> {
  try {
    const lignes = (await readFile(path.join(config().dossierJournaux, "admin.log"), "utf8")).split("\n").filter(Boolean).reverse();
    return lignes
      .flatMap((l) => {
        const m = /^(\S+) \[([^\]]+)\] ip=\S+ (.*)$/.exec(l);
        return m && !NIVEAUX_SECURITE.has(m[2]) ? [{ date: m[1], niveau: m[2], message: m[3] }] : [];
      })
      .slice(0, n);
  } catch {
    return [];
  }
}

/** Nombre de tentatives d'accès refusées (mauvais mot de passe, blocage, requête d'origine étrangère) sur les dernières heures. */
export async function alertesSecurite(heures = 24): Promise<number> {
  try {
    const depuis = Date.now() - heures * 3600 * 1000;
    const lignes = (await readFile(path.join(config().dossierJournaux, "admin.log"), "utf8")).split("\n");
    return lignes.filter((l) => {
      const m = /^(\S+) \[([^\]]+)\]/.exec(l);
      return m !== null && NIVEAUX_SECURITE.has(m[2]) && Date.parse(m[1]) >= depuis;
    }).length;
  } catch {
    return 0;
  }
}

export function journal(headers: Headers, niveau: string, msg: string): Promise<void> {
  return ecrire("contact.log", headers, niveau, msg);
}

export function journalAdmin(headers: Headers, niveau: string, msg: string): Promise<void> {
  return ecrire("admin.log", headers, niveau, msg);
}
