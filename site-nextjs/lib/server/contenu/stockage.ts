/* Seul accès du contenu modifiable aux fichiers : DATA_DIR/contenu/{publie,brouillon}.json et médiathèque.
   Un seul processus Node (comme le reste du stockage JSON) : écritures sérialisées par une file en mémoire
   (`serialiser`), fichiers écrits de façon atomique (fichier temporaire puis renommage). */
import "server-only";
import type { Contenu, ContenuPage } from "@/lib/contenu/types";
import { estObjet, fichier, lireBrouillon, lireContenu, oublierContenu, type NomContenu } from "../contenu-lecture";
import { ecrireFichier, serialiser } from "../ecriture";
import { existeImage } from "../medias";

export { lireBrouillon, lireContenu, serialiser };

export async function ecrireContenu(nom: NomContenu, contenu: Contenu): Promise<void> {
  await ecrireFichier(fichier(nom), JSON.stringify({ ...contenu, modifie: new Date().toISOString() }, null, 1));
  oublierContenu(nom);
}

/** Comparaison indépendante de l'ordre des clés et de la date d'écriture. */
export function canonique(valeur: unknown): string {
  if (Array.isArray(valeur)) return "[" + valeur.map(canonique).join(",") + "]";
  if (estObjet(valeur)) {
    return (
      "{" +
      Object.keys(valeur)
        /* une clé sans valeur n'est pas écrite dans le fichier : elle ne compte pas */
        .filter((k) => k !== "modifie" && valeur[k] !== undefined)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonique(valeur[k]))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(valeur);
}

export function pageVide(page: ContenuPage | undefined): boolean {
  return page === undefined || canonique(page) === "{}";
}

/** Pages dont le brouillon diffère du contenu publié. */
export async function pagesModifiees(): Promise<string[]> {
  const [pub, bro] = await Promise.all([lireContenu("publie"), lireBrouillon()]);
  const routes = new Set([...Object.keys(pub.pages), ...Object.keys(bro.pages)]);
  return [...routes].filter((r) => canonique(pub.pages[r] ?? {}) !== canonique(bro.pages[r] ?? {})).sort();
}

/** Une image de la médiathèque existe-t-elle ? */
export async function mediaExiste(id: string): Promise<boolean> {
  return existeImage(`/media/${id}.webp`);
}
