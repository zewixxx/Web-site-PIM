/* Images partagées : une même photo du site (même fichier d'origine) affichée sur plusieurs pages n'est remplacée qu'à un
   seul endroit, la page spéciale `_images` du contenu, dont les entrées sont rangées par « clé » (l'adresse de l'image
   d'origine, ou celle de la photo principale du produit pour une tuile de page domaine).
   Ordre de priorité : voir `imageEffective` (règle unique). La photo d'un produit pour un domaine n'est pas un réglage à
   part : c'est la photo de l'image du volet de ce domaine sur la fiche (voir produits-domaines.ts).
   Module partagé entre le serveur et l'éditeur (navigateur) : aucune dépendance serveur. */
import type { ChampImage, ImageModifiee } from "./types";

/** Page spéciale qui porte les images remplacées sur tout le site. Ses `images` sont rangées par clé (adresse d'origine). */
export const ROUTE_IMAGES = "_images";

/** Clé de partage d'un emplacement d'image. */
export const cleImage = (champ: Pick<ChampImage, "src" | "cle">): string => champ.cle ?? champ.src;

const aUnePhoto = (img: ImageModifiee | undefined): boolean => img !== undefined && (img.media !== undefined || img.src !== undefined);

/** `retiree` : retirée de cette page ; `retiree-partout` : retirée de toutes les pages qui l'affichent. */
export type PorteeImage = "retiree" | "retiree-partout" | "page" | "partout" | "origine";

/** RÈGLE UNIQUE, la même pour chaque endroit du site (page, tuile, volet de domaine, Réalisations, aperçu de l'administration) :
 *    1. retirée de cette page            (pages[route].images[k].masquee)
 *    2. photo propre à cette page        (pages[route].images[k].media|src) — exception, signalée dans l'administration
 *    3. retirée de toutes les pages      (pages._images.images[clé].masquee)
 *    4. photo commune                    (pages._images.images[clé].media|src)
 *    5. image d'origine du code. */
export function imageEffective(locale: ImageModifiee | undefined, partagee: ImageModifiee | undefined): { modif: ImageModifiee | undefined; portee: PorteeImage } {
  if (locale?.masquee === true) return { modif: { masquee: true }, portee: "retiree" };
  if (aUnePhoto(locale)) return { modif: locale, portee: "page" };
  if (partagee?.masquee === true) return { modif: { masquee: true }, portee: "retiree-partout" };
  if (aUnePhoto(partagee)) {
    const modif: ImageModifiee = { ...partagee };
    if (locale?.alt !== undefined) modif.alt = locale.alt;
    else if (partagee?.alt === undefined) delete modif.alt;
    return { modif, portee: "partout" };
  }
  if (locale?.alt !== undefined) return { modif: { alt: locale.alt }, portee: "origine" };
  return { modif: undefined, portee: "origine" };
}

/** Cadre imposé à une photo remplacée : les proportions de l'emplacement d'origine, photo rognée (ou contenue pour un logo). */
export function styleCadre(largeur: unknown, hauteur: unknown, classe: string | undefined, srcOrigine: string): { aspectRatio?: string; objectFit?: "cover" | "contain" } {
  const l = Number(largeur);
  const h = Number(hauteur);
  if (!(l > 0 && h > 0)) return {};
  const contenir = /\bcontain\b/.test(classe ?? "") || srcOrigine.startsWith("/img/logos/");
  return { aspectRatio: `${l} / ${h}`, objectFit: contenir ? "contain" : "cover" };
}

/** Adresse à afficher pour un emplacement (miniature de l'administration ou aperçu). */
export function srcAffichee(modif: ImageModifiee | undefined, champ: Pick<ChampImage, "src" | "width">, miniature = false): string {
  if (modif?.media !== undefined) return `/media/${modif.media}${miniature && champ.width > 800 ? "-800" : ""}.webp`;
  return modif?.src ?? champ.src;
}
