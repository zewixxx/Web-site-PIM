/* Aides partagées : poser, retirer ou recopier le réglage d'un emplacement d'image ou d'un texte. */
import "server-only";
import { ROUTE_IMAGES } from "@/lib/contenu/images";
import { tuileProduit, tuilesDomaines } from "@/lib/contenu/tuiles-domaines";
import { imageDansLaListe, ROUTE_LISTE_REALISATIONS } from "@/lib/contenu/tuiles-realisations";
import type { Contenu, ContenuPage, ImageModifiee } from "@/lib/contenu/types";
import { imagesDuSite } from "./images-du-site";
import { canonique, pageVide } from "./stockage";

/** Ce qui reste d'un réglage d'emplacement quand sa photo propre est retirée : texte alternatif et images ajoutées à côté. */
export function sansPhoto(locale: ImageModifiee): ImageModifiee | undefined {
  const reste: ImageModifiee = {};
  if (locale.alt !== undefined) reste.alt = locale.alt;
  if (locale.suite !== undefined && locale.suite.length > 0) reste.suite = locale.suite;
  return Object.keys(reste).length > 0 ? reste : undefined;
}

/** Pose (ou retire, avec undefined) le réglage d'un emplacement d'image dans un jeu de pages. */
export function poserEmplacement(pages: Contenu["pages"], route: string, k: string, img: ImageModifiee | undefined): void {
  const page: ContenuPage = { ...(pages[route] ?? {}) };
  const images = { ...(page.images ?? {}) };
  if (img === undefined) delete images[k];
  else images[k] = structuredClone(img);
  if (Object.keys(images).length > 0) page.images = images;
  else delete page.images;
  if (pageVide(page)) delete pages[route];
  else pages[route] = page;
}

/** Recopie de `source` vers `cible` le réglage de chaque emplacement qui affiche ces images (photos propres, retraits) :
 *  une photo commune ne voyage jamais sans le nettoyage qu'elle a fait sur les autres pages. Renvoie les pages touchées. */
export function recopierEmplacements(source: Contenu["pages"], cible: Contenu["pages"], cles: Iterable<string>, sauf: readonly string[] = []): string[] {
  const touchees = new Set<string>();
  const site = imagesDuSite();
  for (const cle of cles) {
    for (const u of site.get(cle)?.usages ?? []) {
      if (sauf.includes(u.route)) continue;
      /* les images ajoutées à côté appartiennent à la page : elles ne voyagent pas avec la photo commune */
      const avant = cible[u.route]?.images?.[u.k];
      const fusion: ImageModifiee = { ...source[u.route]?.images?.[u.k] };
      delete fusion.suite;
      if (avant?.suite !== undefined) fusion.suite = avant.suite;
      const voulu = Object.keys(fusion).length > 0 ? fusion : undefined;
      if (canonique(voulu ?? null) === canonique(avant ?? null)) continue;
      poserEmplacement(cible, u.route, u.k, voulu);
      touchees.add(u.route);
    }
  }
  return [...touchees];
}

/** Tuiles d'une réalisation sur les pages des domaines (leur photo se règle aussi depuis la fiche de la réalisation). */
function tuilesDe(route: string): { domaine: string; k: string }[] {
  const liste = imageDansLaListe(route);
  return [
    ...Object.keys(tuilesDomaines).flatMap((domaine) => {
      const t = tuileProduit(route, domaine);
      return t === undefined ? [] : [{ domaine, k: t.image.k }];
    }),
    /* tuile de la page Réalisations : publiée avec la réalisation */
    ...(liste === undefined ? [] : [{ domaine: ROUTE_LISTE_REALISATIONS, k: liste }]),
  ];
}

/** Recopie de `source` vers `cible` les photos de ces tuiles ; renvoie les pages des domaines touchées. */
export function recopierTuiles(source: Contenu["pages"], cible: Contenu["pages"], routes: readonly string[]): string[] {
  const touchees = new Set<string>();
  for (const { domaine, k } of routes.flatMap(tuilesDe)) {
    const voulu = source[domaine]?.images?.[k];
    if (canonique(voulu ?? null) === canonique(cible[domaine]?.images?.[k] ?? null)) continue;
    poserEmplacement(cible, domaine, k, voulu);
    touchees.add(domaine);
  }
  return [...touchees];
}

/** Clés dont le remplacement partagé diffère entre deux contenus. */
export function clesPartageesChangees(a: Contenu, b: Contenu): string[] {
  const ia = a.pages[ROUTE_IMAGES]?.images ?? {};
  const ib = b.pages[ROUTE_IMAGES]?.images ?? {};
  return [...new Set([...Object.keys(ia), ...Object.keys(ib)])].filter((c) => canonique(ia[c] ?? null) !== canonique(ib[c] ?? null));
}

/** Pose (ou retire) un texte modifié d'une page ; une valeur égale au défaut est retirée. */
export function poserTexte(page: ContenuPage, k: string, valeur: string | undefined, defaut: string): ContenuPage {
  const textes = { ...(page.textes ?? {}) };
  if (valeur === undefined || valeur === defaut) delete textes[k];
  else textes[k] = valeur;
  const suivante: ContenuPage = { ...page, textes };
  if (Object.keys(textes).length === 0) delete suivante.textes;
  return suivante;
}
