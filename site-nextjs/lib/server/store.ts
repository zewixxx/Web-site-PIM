/* États du serveur (formulaire : limites de débit, jetons et laissez-passer utilisés, puzzles en cours ;
   administration : sessions et échecs de connexion) : un fichier JSON par état dans DATA_DIR.
   Verrou : file d'attente en mémoire par fichier (un seul processus Node : pm2 en mode « fork », 1 instance),
   écriture atomique (fichier temporaire puis renommage), droits 0600. */
import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { config } from "./config";
import { remplacerFichier } from "./ecriture";

export type Valeur = string | number | boolean | null | Valeur[] | { [cle: string]: Valeur };
export type Etat = { [cle: string]: Valeur };

const files = new Map<string, Promise<unknown>>();

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** État lu, {} s'il n'existe pas encore. Un fichier verrouillé (antivirus, synchronisation) est relu quelques fois ;
 *  un fichier illisible ou abîmé lève une erreur : il n'est jamais réécrit vide (sessions et compteurs d'échecs gardés). */
/** fichier momentanément verrouillé (antivirus, synchronisation) : jusqu'à 5 nouveaux essais, après 40, 80, 120… ms */
const ESSAIS_LECTURE = 5;
const ATTENTE_ENTRE_ESSAIS_MS = 40;

async function lire(fichier: string): Promise<Etat> {
  for (let essai = 0; ; essai++) {
    try {
      const brut = await readFile(fichier, "utf8");
      const donnees: unknown = JSON.parse(brut || "{}");
      if (typeof donnees !== "object" || donnees === null || Array.isArray(donnees)) throw new Error("État illisible : " + path.basename(fichier));
      return donnees as Etat;
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (code === "ENOENT") return {};
      if ((code === "EBUSY" || code === "EPERM" || code === "EACCES" || e instanceof SyntaxError) && essai < ESSAIS_LECTURE) {
        await pause(ATTENTE_ENTRE_ESSAIS_MS * (essai + 1));
        continue;
      }
      throw e;
    }
  }
}

/** Lit l'état `nom`, applique `fn` (qui le modifie sur place) puis l'enregistre ; renvoie le résultat de `fn`. */
export type NomEtat = "limites" | "jetons-utilises" | "captcha-passes" | "captchas" | "admin-sessions" | "admin-limites" | "stats";

export function etat<T>(nom: NomEtat, fn: (d: Etat) => T): Promise<T> {
  const dossier = config().dossierDonnees;
  const fichier = path.join(dossier, nom + ".json");
  const precedent = files.get(fichier) ?? Promise.resolve();
  const suivant = precedent
    .catch(() => undefined)
    .then(async () => {
      await mkdir(dossier, { recursive: true, mode: 0o700 });
      const d = await lire(fichier);
      const res = fn(d);
      const tmp = fichier + "." + randomBytes(6).toString("hex") + ".tmp";
      const json = JSON.stringify(d);
      await writeFile(tmp, json, { mode: 0o600 });
      await remplacerFichier(tmp, fichier, json);
      return res;
    });
  files.set(fichier, suivant);
  return suivant;
}

/** Liste d'horodatages (secondes) lue dans un état, valeurs non entières ignorées. */
export function horodatages(v: Valeur | undefined): number[] {
  return Array.isArray(v) ? v.filter((t): t is number => typeof t === "number" && Number.isInteger(t)) : [];
}
