/* Catalogue des images d'origine des pages codées, avec chaque emplacement qui les affiche. */
import "server-only";
import { cleImage } from "@/lib/contenu/images";
import { manifeste, manifesteEditeur } from "./manifeste";

export interface UsageImage {
  route: string;
  libelle: string;
  k: string;
}

/** Image d'origine du site, avec tous les emplacements (pages codées, tuiles des pages domaines) qui l'affichent. */
export interface ImageDuSite {
  cle: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  usages: UsageImage[];
}

let memoImages: Map<string, ImageDuSite> | null = null;

/** Toutes les images des pages codées, regroupées par clé de partage (le manifeste ne change qu'au déploiement). */
export function imagesDuSite(): Map<string, ImageDuSite> {
  if (memoImages !== null) return memoImages;
  const liste = new Map<string, ImageDuSite>();
  for (const route of Object.keys(manifeste)) {
    const page = manifesteEditeur(route);
    if (page === undefined) continue;
    for (const im of page.images) {
      const cle = cleImage(im);
      let entree = liste.get(cle);
      if (entree === undefined) {
        entree = { cle, src: cle, alt: im.alt, width: im.width, height: im.height, usages: [] };
        liste.set(cle, entree);
      }
      /* les dimensions et le texte alternatif de référence sont ceux d'un emplacement qui montre vraiment cette photo */
      if (im.src === cle && entree.usages.every((u) => manifesteEditeur(u.route)?.images.find((x) => x.k === u.k)?.src !== cle)) {
        entree.alt = im.alt;
        entree.width = im.width;
        entree.height = im.height;
      }
      entree.usages.push({ route, libelle: page.libelle, k: im.k });
    }
  }
  memoImages = liste;
  return liste;
}
