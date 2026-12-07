/* Images partagées entre les pages (page spéciale « _images ») : remplacement « partout », synchronisation,
   état de chaque emplacement. */
import "server-only";
import { imageEffective, ROUTE_IMAGES, type PorteeImage } from "@/lib/contenu/images";
import { imagesDesFiches } from "@/lib/contenu/produits-domaines";
import { imageValide } from "@/lib/contenu/liens";
import { ID_MEDIA, LONGUEUR_ALT_MAX, nettoyerTexte, type Contenu, type ContenuPage, type ImageModifiee } from "@/lib/contenu/types";
import { estObjet } from "../contenu-lecture";
import { existeImage } from "../medias";
import { poserEmplacement, sansPhoto } from "./emplacements";
import { imagesDuSite, type UsageImage } from "./images-du-site";
import { ecrireContenu, lireBrouillon, mediaExiste, pageVide, serialiser } from "./stockage";

/** Remplacements partagés envoyés par l'administration : { clé: image | null (retour à l'origine) }. Les entrées illisibles sont écartées. */
export async function normaliserPartagees(brut: unknown): Promise<Record<string, ImageModifiee | null>> {
  const sortie: Record<string, ImageModifiee | null> = {};
  if (!estObjet(brut)) return sortie;
  const connues = imagesDuSite();
  for (const [cle, v] of Object.entries(brut).slice(0, 400)) {
    /* retour à l'origine : accepté aussi pour un remplacement orphelin (image qui n'est plus dans le code) */
    if (v === null) {
      if (cle.length <= 300) sortie[cle] = null;
      continue;
    }
    const origine = connues.get(cle);
    if (origine === undefined || !estObjet(v)) continue;
    if (v.masquee === true) {
      sortie[cle] = { masquee: true };
      continue;
    }
    const img: ImageModifiee = {};
    if (typeof v.media === "string" && ID_MEDIA.test(v.media) && (await mediaExiste(v.media))) img.media = v.media;
    else if (typeof v.src === "string" && imageValide(v.src) !== "" && !v.src.startsWith("/media/") && v.src !== cle && (await existeImage(v.src))) img.src = v.src;
    const alt = nettoyerTexte(v.alt, LONGUEUR_ALT_MAX)?.replace(/\s+/g, " ").trim();
    if (alt !== undefined && alt !== origine.alt) img.alt = alt;
    sortie[cle] = img.media !== undefined || img.src !== undefined ? img : null;
  }
  return sortie;
}

/** Applique des remplacements partagés. Quand la photo elle-même change (pas seulement son texte alternatif), les photos
 *  posées pour une seule page sur la même image sont retirées : « toutes les pages » veut dire toutes, y compris celles
 *  qui avaient reçu une autre photo avant. Les photos retirées d'une page le restent. `sauf` : page dont le contenu vient
 *  d'être envoyé par l'éditeur (il fait foi). */
export function appliquerPartagees(contenu: Contenu, changements: Record<string, ImageModifiee | null>, { sauf, retirerLocales = true }: { sauf?: string; retirerLocales?: boolean } = {}): void {
  if (Object.keys(changements).length === 0) return;
  const images = { ...(contenu.pages[ROUTE_IMAGES]?.images ?? {}) };
  const site = imagesDuSite();
  for (const [cle, img] of Object.entries(changements)) {
    const avant = images[cle];
    const photoChangee = img === null || avant === undefined || avant.media !== img.media || avant.src !== img.src || avant.masquee !== img.masquee;
    if (img === null) delete images[cle];
    else images[cle] = img;
    if (!photoChangee || !retirerLocales) continue;
    for (const u of site.get(cle)?.usages ?? []) {
      const locale = contenu.pages[u.route]?.images?.[u.k];
      if (u.route === sauf || locale === undefined || locale.masquee === true || (locale.media === undefined && locale.src === undefined)) continue;
      const page: ContenuPage = { ...contenu.pages[u.route], images: { ...contenu.pages[u.route].images } };
      const reste = sansPhoto(locale);
      if (reste !== undefined) page.images![u.k] = reste;
      else delete page.images![u.k];
      if (Object.keys(page.images!).length === 0) delete page.images;
      if (pageVide(page)) delete contenu.pages[u.route];
      else contenu.pages[u.route] = page;
    }
  }
  if (Object.keys(images).length === 0) delete contenu.pages[ROUTE_IMAGES];
  else contenu.pages[ROUTE_IMAGES] = { images };
}

/** Retire les photos propres aux pages (pas les retraits) sur cette image : chaque page suit la photo commune. `sauf` : page
 *  ouverte dans l'éditeur (elle enregistre elle-même son contenu). Renvoie le nombre d'emplacements changés. */
export function imposerPartout(cle: string, sauf?: string): Promise<number> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    let n = 0;
    for (const u of imagesDuSite().get(cle)?.usages ?? []) {
      const locale = brouillon.pages[u.route]?.images?.[u.k];
      if (u.route === sauf || locale === undefined || locale.masquee === true || (locale.media === undefined && locale.src === undefined)) continue;
      poserEmplacement(brouillon.pages, u.route, u.k, sansPhoto(locale));
      n++;
    }
    if (n > 0) await ecrireContenu("brouillon", brouillon);
    return n;
  });
}

/** Remplace (ou rétablit) des images sur toutes les pages qui les affichent, dans le brouillon. */
export function enregistrerPartagees(changements: Record<string, ImageModifiee | null>): Promise<void> {
  return serialiser(async () => {
    const brouillon = await lireBrouillon();
    appliquerPartagees(brouillon, changements);
    await ecrireContenu("brouillon", brouillon);
  });
}

export interface UsageEtat extends UsageImage {
  etat: PorteeImage;
}

/** Chaque endroit qui affiche cette image d'origine, avec ce qui s'y applique (règle unique). */
export function usagesAvecEtat(contenu: Contenu, cle: string): UsageEtat[] {
  const commune = contenu.pages[ROUTE_IMAGES]?.images?.[cle];
  return (imagesDuSite().get(cle)?.usages ?? []).map((u) => ({ ...u, etat: imageEffective(contenu.pages[u.route]?.images?.[u.k], commune).portee }));
}

/** Remplacements partagés dont l'image d'origine n'est plus dans le code (le code a changé) : rien ne les affiche. */
export function clesOrphelines(contenu: Contenu): { cle: string; image: ImageModifiee }[] {
  const site = imagesDuSite();
  const fiches = imagesDesFiches();
  return Object.entries(contenu.pages[ROUTE_IMAGES]?.images ?? {})
    .filter(([cle]) => !site.has(cle) && !fiches.has(cle))
    .map(([cle, image]) => ({ cle, image }));
}

/** Ramène les photos remplacées sur une seule page vers le remplacement partagé, quand la même image est affichée ailleurs
 *  et qu'aucune autre page ne la remplace par une photo différente. Les photos retirées d'une page restent retirées. */
export function synchroniserImages(): Promise<{ synchronisees: number; conflits: string[] }> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    const site = imagesDuSite();
    const partagees = brouillon.pages[ROUTE_IMAGES]?.images ?? {};
    const changements: Record<string, ImageModifiee | null> = {};
    const conflits: string[] = [];
    let synchronisees = 0;
    for (const [cle, image] of site) {
      const locales = image.usages.flatMap((u) => {
        const img = brouillon.pages[u.route]?.images?.[u.k];
        return img !== undefined && img.masquee !== true && (img.media !== undefined || img.src !== undefined) ? [{ u, img }] : [];
      });
      if (locales.length === 0) continue;
      const choix = new Set(locales.map(({ img }) => img.media ?? "src:" + img.src));
      const deja = partagees[cle];
      if (choix.size > 1 || (deja !== undefined && !choix.has(deja.media ?? "src:" + deja.src))) {
        conflits.push(cle);
        continue;
      }
      const [{ img }] = locales;
      const alts = new Set(locales.map((l) => l.img.alt));
      const nouvelle: ImageModifiee = img.media !== undefined ? { media: img.media } : { src: img.src };
      const alt = alts.size === 1 ? [...alts][0] : undefined;
      if (alt !== undefined && alt !== image.alt) nouvelle.alt = alt;
      changements[cle] = nouvelle;
      for (const { u } of locales) {
        const page: ContenuPage = { ...brouillon.pages[u.route] };
        const restantes = { ...page.images };
        const reste: ImageModifiee = {};
        const altLocal = restantes[u.k]?.alt;
        if (altLocal !== undefined && altLocal !== nouvelle.alt && alts.size > 1) reste.alt = altLocal;
        if (restantes[u.k]?.suite !== undefined) reste.suite = restantes[u.k].suite;
        if (reste.alt !== undefined || reste.suite !== undefined) restantes[u.k] = reste;
        else delete restantes[u.k];
        if (Object.keys(restantes).length > 0) page.images = restantes;
        else delete page.images;
        if (pageVide(page)) delete brouillon.pages[u.route];
        else brouillon.pages[u.route] = page;
      }
      synchronisees++;
    }
    appliquerPartagees(brouillon, changements);
    if (synchronisees > 0) await ecrireContenu("brouillon", brouillon);
    return { synchronisees, conflits };
  });
}

/** Nombre d'images remplacées sur une seule page alors qu'elles apparaissent aussi ailleurs (proposées à la synchronisation). */
export function imagesNonSynchronisees(contenu: Contenu): number {
  let n = 0;
  for (const image of imagesDuSite().values()) {
    if (image.usages.length < 2) continue;
    if (image.usages.some((u) => {
      const img = contenu.pages[u.route]?.images?.[u.k];
      return img !== undefined && img.masquee !== true && (img.media !== undefined || img.src !== undefined);
    })) n++;
  }
  return n;
}
