/* Écritures sur le disque du contenu de l'administration : une seule à la fois (file en mémoire) et de façon atomique
   (fichier temporaire puis renommage). Un seul processus Node (voir README, « Stockage »). */
import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

let file: Promise<unknown> = Promise.resolve();

/** Exécute `fn` après toutes les écritures précédentes (une seule à la fois). */
export function serialiser<T>(fn: () => Promise<T>): Promise<T> {
  const suivant = file.catch(() => undefined).then(fn);
  file = suivant;
  return suivant;
}

/** Renomme `tmp` en `chemin`. Sous Windows, un fichier ouvert ailleurs (OneDrive, antivirus, lecture en cours) fait échouer
 *  le renommage (EPERM, EBUSY, EACCES) : on réessaie quelques fois, puis on écrit directement. Le fichier temporaire est
 *  toujours supprimé, pour ne pas laisser de « .tmp » derrière soi. */
export async function remplacerFichier(tmp: string, chemin: string, donnees: string | Buffer, mode = 0o600): Promise<void> {
  let derniere: unknown;
  for (let essai = 0; essai < 8; essai++) {
    try {
      await rename(tmp, chemin);
      return;
    } catch (e) {
      derniere = e;
      const code = (e as NodeJS.ErrnoException).code;
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES") break;
      await new Promise((ok) => setTimeout(ok, 25 * 2 ** essai));
    }
  }
  try {
    await writeFile(chemin, donnees, { mode });
  } catch {
    throw derniere;
  } finally {
    await rm(tmp, { force: true }).catch(() => undefined);
  }
}

export async function ecrireFichier(chemin: string, donnees: string): Promise<void> {
  await mkdir(path.dirname(chemin), { recursive: true, mode: 0o700 });
  const tmp = chemin + "." + randomBytes(6).toString("hex") + ".tmp";
  await writeFile(tmp, donnees, { mode: 0o600 });
  await remplacerFichier(tmp, chemin, donnees);
}
