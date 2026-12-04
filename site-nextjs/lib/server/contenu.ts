/* Stockage du contenu modifiable : DATA_DIR/contenu/{publie,brouillon}.json, historique des versions publiées
   et images envoyées. Un seul processus Node (comme le reste du stockage JSON) : écritures sérialisées par une file
   en mémoire, fichiers écrits de façon atomique (fichier temporaire puis renommage). */
import "server-only";
import { randomBytes } from "node:crypto";
import { readFile, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { nouvelIdBloc } from "@/lib/contenu/blocs";
import { blocsDuGabarit, blocsFicheProduit } from "@/lib/contenu/gabarits";
import { DOMAINE_PAR_CLE } from "@/lib/contenu/domaines";
import { cleImage, imageEffective, ROUTE_IMAGES, type PorteeImage } from "@/lib/contenu/images";
import { imageCodeDuVolet, imagesDesFiches, imageVoletPropre, produitDansDomaine, routesProduits } from "@/lib/contenu/produits-domaines";
import { compterLiens, idMedia, imageValide, lienValide, renommerRoute, routeCreeeValide } from "@/lib/contenu/liens";
import { tuilesDomaines } from "@/lib/contenu/tuiles-domaines";
import manifesteBrut from "@/lib/contenu/manifeste.json";
import type { Reglages } from "@/lib/contenu/reglages";
import {
  ID_MEDIA,
  LONGUEUR_ALT_MAX,
  LONGUEUR_DESCRIPTION_MAX,
  LONGUEUR_TEXTE_MAX,
  LONGUEUR_TITRE_MAX,
  nettoyerTexte,
  ROUTE_REGLAGES,
  SUITE_MAX,
  type Contenu,
  type ContenuPage,
  type DomaineProduit,
  type ImageModifiee,
  type ImageSuite,
  type Manifeste,
  type ModelePage,
  type PageManifeste,
  type ServiceProduit,
} from "@/lib/contenu/types";
import { imagesDeDonnees, mediasDeBlocs, normaliserAjouts, normaliserCreee, retirerImages } from "@/lib/contenu/valide";
import { config } from "./config";
import { dossierHistorique, dossierMedias, estObjet, fichier, lireBrouillon, lireContenu, normaliserContenu, type NomContenu } from "./contenu-lecture";
import { ecrireFichier, serialiser } from "./ecriture";
import { existeImage } from "./medias";

export { dossierMedias, serialiser };
export const manifeste = manifesteBrut as unknown as Manifeste;

/* ---------- Écriture ---------- */

async function ecrireContenu(nom: NomContenu, contenu: Contenu): Promise<void> {
  await ecrireFichier(fichier(nom), JSON.stringify({ ...contenu, modifie: new Date().toISOString() }, null, 1));
}

/** Comparaison indépendante de l'ordre des clés et de la date d'écriture. */
function canonique(valeur: unknown): string {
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

function pageVide(page: ContenuPage | undefined): boolean {
  return page === undefined || canonique(page) === "{}";
}

/** Pages dont le brouillon diffère du contenu publié. */
export async function pagesModifiees(): Promise<string[]> {
  const [pub, bro] = await Promise.all([lireContenu("publie"), lireBrouillon()]);
  const routes = new Set([...Object.keys(pub.pages), ...Object.keys(bro.pages)]);
  return [...routes].filter((r) => canonique(pub.pages[r] ?? {}) !== canonique(bro.pages[r] ?? {})).sort();
}

/** Les tuiles « produits adaptés » sont dessinées hors du fichier de la page : leurs photos et textes
    doivent quand même être modifiables dans l’éditeur. */
export function manifesteEditeur(route: string): PageManifeste | undefined {
  if (!Object.hasOwn(manifeste, route)) return undefined;
  const page = manifeste[route];
  const tuiles = tuilesDomaines[route];
  if (tuiles === undefined) return page;
  const textes = [...page.textes];
  const images = [...page.images];
  const clesT = new Set(textes.map((t) => t.k));
  const clesI = new Set(images.map((i) => i.k));
  const bloc = page.blocs.some((b) => b.id === "b4") ? "b4" : (page.blocs[0]?.id ?? "_");
  for (const tuile of tuiles) {
    if (!clesI.has(tuile.image.k)) {
      images.push({ k: tuile.image.k, bloc, src: tuile.image.src, alt: tuile.image.alt, width: tuile.image.width, height: tuile.image.height });
      clesI.add(tuile.image.k);
    }
    /* la tuile et la photo principale du produit sont une seule et même image partagée */
    if (tuile.image.cle !== undefined) {
      const i = images.findIndex((im) => im.k === tuile.image.k);
      if (i >= 0) images[i] = { ...images[i], cle: tuile.image.cle };
    }
    for (const champ of [tuile.titre, tuile.texte, tuile.lien]) {
      if (!clesT.has(champ.k)) {
        textes.push({ k: champ.k, bloc, libelle: "Tuile", defaut: champ.defaut });
        clesT.add(champ.k);
      }
    }
  }
  return { ...page, textes, images };
}

/** Description d'une page pour l'éditeur : page codée (manifeste) ou page créée dans l'administration. */
export function pageManifeste(route: string, pages: Contenu["pages"]): PageManifeste | undefined {
  const codee = manifesteEditeur(route);
  if (codee !== undefined) return codee;
  const c = pages[route]?.creee;
  if (c === undefined) return undefined;
  return {
    fichier: "",
    libelle: c.titre,
    groupe: c.groupe !== "" ? c.groupe : c.modele === "produit" ? "Produits" : "Pages",
    seo: { title: `${c.titre} | PIM Industrie`, description: c.resume ?? "", robots: c.noindex === true ? "noindex, nofollow" : "index, follow" },
    blocs: [],
    textes: [],
    images: [],
    liens: [],
  };
}

/** Libellé d'une page pour les écrans de l'administration (aussi pour une page supprimée du brouillon mais encore publiée). */
export function libelleDe(route: string, ...sources: Contenu["pages"][]): string {
  if (route === ROUTE_REGLAGES) return "Réglages du site (menu, pied de page, apparence)";
  if (route === ROUTE_IMAGES) return "Images partagées (toutes les pages)";
  if (Object.hasOwn(manifeste, route)) return manifeste[route].libelle;
  for (const pages of sources) if (pages[route]?.creee !== undefined) return pages[route].creee.titre;
  return route;
}

/* ---------- Images partagées entre les pages ---------- */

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
function appliquerPartagees(contenu: Contenu, changements: Record<string, ImageModifiee | null>, { sauf, retirerLocales = true }: { sauf?: string; retirerLocales?: boolean } = {}): void {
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

/** Clés partagées des images d'une page codée. */
export function clesImagesDe(route: string): string[] {
  return [...new Set((manifesteEditeur(route)?.images ?? []).map(cleImage))];
}

/** Ce qui reste d'un réglage d'emplacement quand sa photo propre est retirée : texte alternatif et images ajoutées à côté. */
function sansPhoto(locale: ImageModifiee): ImageModifiee | undefined {
  const reste: ImageModifiee = {};
  if (locale.alt !== undefined) reste.alt = locale.alt;
  if (locale.suite !== undefined && locale.suite.length > 0) reste.suite = locale.suite;
  return Object.keys(reste).length > 0 ? reste : undefined;
}

/** Pose (ou retire, avec undefined) le réglage d'un emplacement d'image dans un jeu de pages. */
function poserEmplacement(pages: Contenu["pages"], route: string, k: string, img: ImageModifiee | undefined): void {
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
function recopierEmplacements(source: Contenu["pages"], cible: Contenu["pages"], cles: Iterable<string>, sauf: readonly string[] = []): string[] {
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

/** Clés dont le remplacement partagé diffère entre deux contenus. */
function clesPartageesChangees(a: Contenu, b: Contenu): string[] {
  const ia = a.pages[ROUTE_IMAGES]?.images ?? {};
  const ib = b.pages[ROUTE_IMAGES]?.images ?? {};
  return [...new Set([...Object.keys(ia), ...Object.keys(ib)])].filter((c) => canonique(ia[c] ?? null) !== canonique(ib[c] ?? null));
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

/** Où une image de la médiathèque est utilisée dans un contenu (pour l'administration). */
export function emplacementsMedia(contenu: Contenu, id: string): { route: string; libelle: string; ou: string }[] {
  const sortie: { route: string; libelle: string; ou: string }[] = [];
  const site = imagesDuSite();
  for (const [route, p] of Object.entries(contenu.pages)) {
    const libelle = libelleDe(route, contenu.pages);
    for (const [k, v] of Object.entries(p.images ?? {})) {
      if ((v.suite ?? []).some((s) => s.media === id)) sortie.push({ route, libelle, ou: `à côté de l’image ${k}` });
      if (v.media !== id) continue;
      if (route === ROUTE_IMAGES) {
        const n = site.get(k)?.usages.length ?? 0;
        sortie.push({ route, libelle: "Photo commune", ou: `remplace ${k.split("/").pop()} (${n} emplacement${n > 1 ? "s" : ""})` });
      } else sortie.push({ route, libelle, ou: `image ${k} (cette page seulement)` });
    }
    for (const [d, v] of Object.entries(p.domaines ?? {})) if (v.media === id) sortie.push({ route, libelle, ou: `photo du domaine ${DOMAINE_PAR_ROUTE_LIBELLE(d)}` });
    for (const sv of p.services ?? []) if (sv.media === id) sortie.push({ route, libelle, ou: `service « ${sv.titre} »` });
    if (mediasDeBlocs(p.ajouts).includes(id)) sortie.push({ route, libelle, ou: "bloc ajouté" });
    if (p.creee?.image !== undefined && idMedia(p.creee.image) === id) sortie.push({ route, libelle, ou: "image de la carte" });
    for (const [cote, logo] of [["en-tête", p.reglages?.entete?.logo], ["pied de page", p.reglages?.pied?.logo]] as const) {
      if (logo !== undefined && idMedia(logo) === id) sortie.push({ route, libelle, ou: `logo (${cote})` });
    }
  }
  return sortie;
}

const DOMAINE_PAR_ROUTE_LIBELLE = (route: string): string => [...DOMAINE_PAR_CLE.values()].find((d) => d.route === route)?.libelle ?? route;

/** Retire une image de la médiathèque de tout le brouillon : chaque emplacement qui l'utilisait revient à sa photo d'origine
 *  (photo commune, photo propre à une page, photo de domaine, service, bloc ajouté, image de carte, logo). Renvoie le nombre
 *  d'utilisations retirées. Le fichier lui-même n'est effacé que lorsque plus aucun contenu (publié, archivé) ne l'utilise. */
export function retirerMediaPartout(id: string): Promise<number> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    let n = 0;
    for (const [route, p0] of Object.entries(brouillon.pages)) {
      const p: ContenuPage = { ...p0 };
      if (p.images !== undefined) {
        const images = { ...p.images };
        for (const [k, v] of Object.entries(images)) {
          let img: ImageModifiee | undefined = v;
          if (v.suite?.some((s) => s.media === id)) {
            const suite = v.suite.filter((s) => s.media !== id);
            n += v.suite.length - suite.length;
            img = { ...v };
            if (suite.length > 0) img.suite = suite;
            else delete img.suite;
          }
          if (img.media === id) {
            img = route === ROUTE_IMAGES ? undefined : sansPhoto(img);
            n++;
          }
          if (img === undefined || Object.keys(img).length === 0) delete images[k];
          else images[k] = img;
        }
        if (Object.keys(images).length > 0) p.images = images;
        else delete p.images;
      }
      if (p.domaines !== undefined) {
        const domaines = { ...p.domaines };
        for (const [d, v] of Object.entries(domaines)) {
          if (v.media !== id) continue;
          const reste = { ...v };
          delete reste.media;
          domaines[d] = reste;
          n++;
        }
        p.domaines = domaines;
      }
      if (p.services !== undefined) {
        p.services = p.services.map((sv) => {
          if (sv.media !== id) return sv;
          n++;
          const reste = { ...sv };
          delete reste.media;
          delete reste.alt;
          return reste;
        });
      }
      if (p.ajouts !== undefined && mediasDeBlocs(p.ajouts).includes(id)) {
        p.ajouts = p.ajouts.map((b) => ({ ...b, donnees: retirerImages(b.donnees, (src) => idMedia(src) !== id) }));
        n++;
      }
      if (p.creee?.image !== undefined && idMedia(p.creee.image) === id) {
        p.creee = { ...p.creee };
        delete p.creee.image;
        n++;
      }
      if (p.reglages !== undefined) {
        const r = structuredClone(p.reglages);
        if (r.entete?.logo !== undefined && idMedia(r.entete.logo) === id) {
          delete r.entete.logo;
          n++;
        }
        if (r.pied?.logo !== undefined && idMedia(r.pied.logo) === id) {
          delete r.pied.logo;
          n++;
        }
        p.reglages = r;
      }
      if (pageVide(p)) delete brouillon.pages[route];
      else brouillon.pages[route] = p;
    }
    if (n > 0) await ecrireContenu("brouillon", brouillon);
    return n;
  });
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

/* ---------- Validation d'une page envoyée par l'administration ---------- */

async function mediaExiste(id: string): Promise<boolean> {
  return existeImage(`/media/${id}.webp`);
}

/** Images ajoutées à côté d'un emplacement, envoyées par l'administration : seules celles qui existent sont gardées. */
async function normaliserSuite(brut: unknown): Promise<ImageSuite[]> {
  if (!Array.isArray(brut)) return [];
  const sortie: ImageSuite[] = [];
  for (const v of brut.slice(0, SUITE_MAX)) {
    if (!estObjet(v)) continue;
    const s: ImageSuite = {};
    if (typeof v.media === "string" && ID_MEDIA.test(v.media) && (await mediaExiste(v.media))) s.media = v.media;
    else if (typeof v.src === "string" && imageValide(v.src) !== "" && !v.src.startsWith("/media/") && (await existeImage(v.src))) s.src = v.src;
    else continue;
    const alt = nettoyerTexte(v.alt, LONGUEUR_ALT_MAX)?.replace(/\s+/g, " ").trim();
    if (alt) s.alt = alt;
    sortie.push(s);
  }
  return sortie;
}

/** Ne garde que ce qui correspond à un champ réel de la page et diffère de la valeur d'origine. */
export async function normaliserPage(brut: unknown, page: PageManifeste, existante?: ContenuPage): Promise<ContenuPage> {
  const sortie: ContenuPage = {};
  if (!estObjet(brut)) return sortie;

  if (estObjet(brut.seo) && page.seo !== null) {
    const title = nettoyerTexte(brut.seo.title, LONGUEUR_TITRE_MAX)?.trim();
    const description = nettoyerTexte(brut.seo.description, LONGUEUR_DESCRIPTION_MAX)?.trim();
    const seo: NonNullable<ContenuPage["seo"]> = {};
    if (title && title !== page.seo.title) seo.title = title.replace(/\s+/g, " ");
    if (description && description !== page.seo.description) seo.description = description.replace(/\s+/g, " ");
    if (seo.title !== undefined || seo.description !== undefined) sortie.seo = seo;
  }

  if (estObjet(brut.textes)) {
    const textes: Record<string, string> = {};
    for (const champ of page.textes) {
      const valeur = nettoyerTexte(brut.textes[champ.k], LONGUEUR_TEXTE_MAX);
      if (valeur !== null && valeur !== champ.defaut) textes[champ.k] = valeur;
    }
    if (Object.keys(textes).length > 0) sortie.textes = textes;
  }
  if (Array.isArray(brut.textesMasques)) {
    const connus = new Set(page.textes.map((t) => t.k));
    const masques = [...new Set(brut.textesMasques.filter((k): k is string => typeof k === "string" && connus.has(k)))];
    if (masques.length > 0) sortie.textesMasques = masques;
  }

  if (estObjet(brut.images)) {
    const images: NonNullable<ContenuPage["images"]> = {};
    for (const champ of page.images) {
      const v = brut.images[champ.k];
      if (!estObjet(v)) continue;
      const img: NonNullable<ContenuPage["images"]>[string] = {};
      const suite = await normaliserSuite(v.suite);
      if (v.masquee === true) {
        images[champ.k] = suite.length > 0 ? { masquee: true, suite } : { masquee: true };
        continue;
      }
      if (suite.length > 0) img.suite = suite;
      if (typeof v.media === "string" && ID_MEDIA.test(v.media) && (await mediaExiste(v.media))) img.media = v.media;
      else if (typeof v.src === "string" && imageValide(v.src) !== "" && !v.src.startsWith("/media/") && (await existeImage(v.src))) img.src = v.src;
      const alt = nettoyerTexte(v.alt, LONGUEUR_ALT_MAX);
      if (alt !== null && alt !== champ.alt) img.alt = alt.replace(/\s+/g, " ").trim();
      if (img.media !== undefined || img.src !== undefined || img.alt !== undefined || img.suite !== undefined) images[champ.k] = img;
    }
    if (Object.keys(images).length > 0) sortie.images = images;
  }

  if (estObjet(brut.liens)) {
    const liens: NonNullable<ContenuPage["liens"]> = {};
    for (const champ of page.liens ?? []) {
      const v = brut.liens[champ.k];
      const href = estObjet(v) ? lienValide(v.href) : "";
      if (href !== "" && href !== champ.defaut) liens[champ.k] = { href };
    }
    if (Object.keys(liens).length > 0) sortie.liens = liens;
  }

  /* blocs ajoutés : mise en forme, puis retrait des images qui n'existent pas */
  const ajouts = normaliserAjouts(brut.ajouts) ?? [];
  if (ajouts.length > 0) {
    const sources = [...new Set(ajouts.flatMap((b) => imagesDeDonnees(b.donnees)))];
    const presentes = new Set((await Promise.all(sources.map(async (s) => ((await existeImage(s)) ? [s] : [])))).flat());
    sortie.ajouts = ajouts.map((b) => ({ ...b, donnees: retirerImages(b.donnees, (s) => presentes.has(s)) }));
  }

  if (estObjet(brut.blocs)) {
    const idsAjouts = (sortie.ajouts ?? []).map((b) => b.id);
    const ordonnables = [...page.blocs.filter((b) => b.ordonnable && !b.fixe).map((b) => b.id), ...idsAjouts];
    const masquables = new Set([...page.blocs.filter((b) => !b.fixe).map((b) => b.id), ...idsAjouts]);
    const blocs: NonNullable<ContenuPage["blocs"]> = {};
    if (Array.isArray(brut.blocs.ordre)) {
      const demande = [...new Set(brut.blocs.ordre.filter((x): x is string => typeof x === "string" && ordonnables.includes(x)))];
      const complet = [...demande, ...ordonnables.filter((id) => !demande.includes(id))];
      if (complet.join("|") !== ordonnables.join("|")) blocs.ordre = complet;
    }
    if (Array.isArray(brut.blocs.masques)) {
      const masques = [...new Set(brut.blocs.masques.filter((x): x is string => typeof x === "string" && masquables.has(x)))];
      if (masques.length > 0) blocs.masques = masques;
    }
    if (estObjet(brut.blocs.align)) {
      const connus = new Set([...page.blocs.map((b) => b.id), ...idsAjouts]);
      const align: Record<string, "gauche" | "centre" | "droite"> = {};
      for (const [id, v] of Object.entries(brut.blocs.align)) {
        if (connus.has(id) && (v === "centre" || v === "droite")) align[id] = v;
      }
      if (Object.keys(align).length > 0) blocs.align = align;
    }
    if (blocs.ordre !== undefined || blocs.masques !== undefined || blocs.align !== undefined) sortie.blocs = blocs;
  }

  if (estObjet(brut.domaines)) {
    const connus = new Set(Object.entries(manifeste).filter(([, p]) => p.groupe === "Industrie · Domaines").map(([r]) => r));
    const domaines: NonNullable<ContenuPage["domaines"]> = {};
    for (const [route, v] of Object.entries(brut.domaines)) {
      if (!connus.has(route) || !estObjet(v)) continue;
      const entree: DomaineProduit = {};
      if (typeof v.media === "string" && ID_MEDIA.test(v.media) && (await mediaExiste(v.media))) entree.media = v.media;
      else if (typeof v.src === "string" && imageValide(v.src) !== "" && !v.src.startsWith("/media/") && (await existeImage(v.src))) entree.src = v.src;
      if (v.absent === true) entree.absent = true;
      const texte = nettoyerTexte(v.texte, LONGUEUR_TEXTE_MAX)?.trim();
      if (texte) entree.texte = texte;
      domaines[route] = entree;
    }
    if (Object.keys(domaines).length > 0) sortie.domaines = domaines;
  }

  /* fiche d'une page créée : titre, catégorie, résumé, image, indexation */
  if (existante?.creee !== undefined) {
    const creee = normaliserCreee(brut.creee, existante.creee) ?? existante.creee;
    if (creee.image !== undefined && !(await existeImage(creee.image))) delete creee.image;
    sortie.creee = creee;
  }
  return sortie;
}

/* ---------- Actions de l'administration ---------- */

const ID_SERVICE = /^s[a-f0-9]{8}$/;
const SERVICES_MAX = 24;

/** Valide la liste envoyée par l’administration. `null` si une entrée est illisible. */
export async function normaliserServices(brut: unknown): Promise<ServiceProduit[] | null> {
  if (!Array.isArray(brut) || brut.length > SERVICES_MAX) return null;
  const vus = new Set<string>();
  const services: ServiceProduit[] = [];
  for (const entree of brut) {
    if (!estObjet(entree)) return null;
    const titre = nettoyerTexte(entree.titre, LONGUEUR_TITRE_MAX)?.trim();
    const texte = nettoyerTexte(entree.texte, LONGUEUR_TEXTE_MAX)?.trim();
    if (!titre || !texte) return null;
    let id = typeof entree.id === "string" && ID_SERVICE.test(entree.id) && !vus.has(entree.id) ? entree.id : "";
    if (id === "") {
      do id = "s" + randomBytes(4).toString("hex");
      while (vus.has(id));
    }
    vus.add(id);
    const service: ServiceProduit = { id, titre, texte };
    if (typeof entree.media === "string" && ID_MEDIA.test(entree.media)) {
      if (!(await mediaExiste(entree.media))) return null;
      service.media = entree.media;
    }
    const alt = nettoyerTexte(entree.alt, LONGUEUR_ALT_MAX)?.replace(/\s+/g, " ").trim();
    if (alt) service.alt = alt;
    services.push(service);
  }
  return services;
}

/** Remplace les services d’une page produit dans le brouillon, sans toucher au reste de la page. */
export function enregistrerServices(route: string, services: ServiceProduit[]): Promise<void> {
  return serialiser(async () => {
    const brouillon = await lireBrouillon();
    const page: ContenuPage = { ...(brouillon.pages[route] ?? {}) };
    if (services.length === 0) delete page.services;
    else page.services = services;
    if (pageVide(page)) delete brouillon.pages[route];
    else brouillon.pages[route] = page;
    await ecrireContenu("brouillon", brouillon);
  });
}

function poserTexte(page: ContenuPage, k: string, valeur: string | undefined, defaut: string): ContenuPage {
  const textes = { ...(page.textes ?? {}) };
  if (valeur === undefined || valeur === defaut) delete textes[k];
  else textes[k] = valeur;
  const suivante: ContenuPage = { ...page, textes };
  if (Object.keys(textes).length === 0) delete suivante.textes;
  return suivante;
}

/** Une fiche produit est répétée en tuile sur plusieurs pages domaines : un titre ou un texte de tuile modifié est recopié
    sur les tuiles du même produit des autres domaines. (Les photos n'ont plus besoin d'être recopiées : la tuile et la photo
    principale du produit partagent la même clé, voir lib/contenu/images.ts.) */
function propagerFiche(brouillon: Contenu, route: string, avant: ContenuPage | undefined, apres: ContenuPage): void {
  const ranger = (cible: string, page: ContenuPage) => {
    if (pageVide(page)) delete brouillon.pages[cible];
    else brouillon.pages[cible] = page;
  };
  const tuilesDu = (produit: string) =>
    Object.entries(tuilesDomaines).flatMap(([domaine, liste]) => liste.filter((t) => t.produit === produit).map((t) => ({ domaine, tuile: t })));

  for (const tuile of tuilesDomaines[route] ?? []) {
    const titreAvant = avant?.textes?.[tuile.titre.k];
    const titreApres = apres.textes?.[tuile.titre.k];
    const texteAvant = avant?.textes?.[tuile.texte.k];
    const texteApres = apres.textes?.[tuile.texte.k];
    if (titreAvant === titreApres && texteAvant === texteApres) continue;
    for (const { domaine, tuile: autre } of tuilesDu(tuile.produit)) {
      if (domaine === route) continue;
      let page = brouillon.pages[domaine] ?? {};
      if (titreAvant !== titreApres) page = poserTexte(page, autre.titre.k, titreApres, autre.titre.defaut);
      if (texteAvant !== texteApres) page = poserTexte(page, autre.texte.k, texteApres, autre.texte.defaut);
      ranger(domaine, page);
    }
  }
}

/** Enregistre une page dans le brouillon, et en même temps (une seule écriture) les images remplacées « partout » depuis cette page. */
export function enregistrerPage(route: string, page: ContenuPage, partagees: Record<string, ImageModifiee | null> = {}): Promise<void> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    const complete: ContenuPage = { ...page };
    /* l’éditeur ne touche ni aux services ni à la visibilité de la page */
    const actuelle = brouillon.pages[route];
    if (actuelle?.services !== undefined && complete.services === undefined) complete.services = actuelle.services;
    if (actuelle?.masquee === true) complete.masquee = true;
    if (actuelle?.creee !== undefined && complete.creee === undefined) complete.creee = actuelle.creee;
    if (pageVide(complete)) delete brouillon.pages[route];
    else brouillon.pages[route] = complete;
    propagerFiche(brouillon, route, actuelle, complete);
    appliquerPartagees(brouillon, partagees, { sauf: route });
    await ecrireContenu("brouillon", brouillon);
  });
}

/** Réglages du site (menu, pied de page, apparence) : enregistrés dans le brouillon, publiés avec « Publier ». */
export function enregistrerReglages(reglages: Reglages): Promise<void> {
  return serialiser(async () => {
    const brouillon = await lireBrouillon();
    if (Object.keys(reglages).length === 0) delete brouillon.pages[ROUTE_REGLAGES];
    else brouillon.pages[ROUTE_REGLAGES] = { reglages };
    await ecrireContenu("brouillon", brouillon);
  });
}

/* ---------- Pages créées dans l'administration ---------- */

export interface DemandeCreation {
  route: string;
  titre: string;
  modele: ModelePage;
  groupe: string;
  resume?: string;
  image?: string;
  gabarit: string;
  /** texte « ce que c’est », caractéristiques et pages domaine : uniquement pour un produit */
  description?: string;
  lignes?: { cle: string; valeur: string }[];
  domaines?: string[];
}

const DOMAINES_PRODUIT = new Set([
  "/pages/industrie/domaines/domaine-aeronautique",
  "/pages/industrie/domaines/domaine-automatisation",
  "/pages/industrie/domaines/domaine-automobile",
  "/pages/industrie/domaines/domaine-electronique",
  "/pages/industrie/domaines/domaine-machines-outils",
  "/pages/industrie/domaines/domaine-medical",
  "/pages/industrie/domaines/domaine-nautique",
  "/pages/industrie/domaines/domaine-transports",
]);

/** Crée une page ou un produit dans le brouillon (rien n'est public avant la publication). Renvoie un message si refusé. */
export function creerPage(d: DemandeCreation): Promise<string | null> {
  return serialiser(async () => {
    const route = routeCreeeValide(d.route);
    if (route === "") return "Adresse invalide : lettres minuscules, chiffres et tirets seulement (par exemple /mon-produit).";
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    if (Object.hasOwn(manifeste, route) || brouillon.pages[route] !== undefined || publie.pages[route] !== undefined) return "Cette adresse est déjà utilisée par une autre page.";
    const meta = normaliserCreee({ titre: d.titre, modele: d.modele, groupe: d.groupe, resume: d.resume, image: d.image });
    if (meta === null) return "Le titre est obligatoire.";
    if (meta.image !== undefined && !(await existeImage(meta.image))) delete meta.image;
    const ajouts =
      d.modele === "produit"
        ? blocsFicheProduit({
            titre: meta.titre,
            famille: meta.groupe,
            accroche: meta.resume ?? "",
            description: (d.description ?? "").trim(),
            image: meta.image,
            lignes: d.lignes ?? [],
          })
        : blocsDuGabarit(d.gabarit, { titre: meta.titre, groupe: meta.groupe, resume: meta.resume, image: meta.image });
    const page: ContenuPage = { creee: meta, ajouts };
    if (d.modele === "produit" && d.domaines !== undefined && d.domaines.length > 0) {
      const photo = meta.image !== undefined ? idMedia(meta.image) : null;
      const domaines: NonNullable<ContenuPage["domaines"]> = {};
      for (const routeDomaine of d.domaines) {
        if (!DOMAINES_PRODUIT.has(routeDomaine)) continue;
        domaines[routeDomaine] = photo !== null ? { media: photo } : {};
      }
      if (Object.keys(domaines).length > 0) page.domaines = domaines;
    }
    brouillon.pages[route] = page;
    await ecrireContenu("brouillon", brouillon);
    return null;
  });
}

/** Copie une page créée sous une nouvelle adresse (les blocs reçoivent de nouveaux identifiants). */
export function dupliquerPage(source: string, route: string, titre: string): Promise<string | null> {
  return serialiser(async () => {
    const cible = routeCreeeValide(route);
    if (cible === "") return "Adresse invalide.";
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    const origine = brouillon.pages[source];
    if (origine?.creee === undefined) return "Seules les pages créées dans l'administration peuvent être dupliquées.";
    if (Object.hasOwn(manifeste, cible) || brouillon.pages[cible] !== undefined || publie.pages[cible] !== undefined) return "Cette adresse est déjà utilisée par une autre page.";
    const copie = structuredClone(origine);
    delete copie.masquee;
    copie.creee = { ...origine.creee, titre, cree: new Date().toISOString() };
    const correspondance = new Map<string, string>();
    copie.ajouts = (copie.ajouts ?? []).map((b) => {
      const id = nouvelIdBloc();
      correspondance.set(b.id, id);
      return { ...b, id };
    });
    if (copie.blocs !== undefined) {
      copie.blocs = {
        ordre: copie.blocs.ordre?.map((id) => correspondance.get(id) ?? id),
        masques: copie.blocs.masques?.map((id) => correspondance.get(id) ?? id),
      };
    }
    brouillon.pages[cible] = copie;
    await ecrireContenu("brouillon", brouillon);
    return null;
  });
}

/** Change l'adresse d'une page créée ; les liens qui y mènent (blocs, menus, pied de page) suivent dans le brouillon. */
export function renommerPageCreee(ancienne: string, nouvelle: string): Promise<string | null> {
  return serialiser(async () => {
    const cible = routeCreeeValide(nouvelle);
    if (cible === "") return "Adresse invalide : lettres minuscules, chiffres et tirets seulement.";
    if (cible === ancienne) return null;
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    if (brouillon.pages[ancienne]?.creee === undefined) return "Page introuvable.";
    if (Object.hasOwn(manifeste, cible) || brouillon.pages[cible] !== undefined || publie.pages[cible] !== undefined) return "Cette adresse est déjà utilisée par une autre page.";
    const pages: Contenu["pages"] = {};
    for (const [r, p] of Object.entries(brouillon.pages)) {
      if (r === ancienne) continue;
      pages[r] = renommerRoute(p, ancienne, cible);
    }
    pages[cible] = renommerRoute(brouillon.pages[ancienne], ancienne, cible);
    await ecrireContenu("brouillon", { ...brouillon, pages });
    return null;
  });
}

/** Nombre de liens (blocs, menus, pied de page, liens modifiés) qui mènent à une page, dans le brouillon et le publié. */
export async function liensVers(route: string): Promise<number> {
  const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
  const hors = (c: Contenu) => Object.entries(c.pages).filter(([r]) => r !== route);
  return Math.max(compterLiens(hors(brouillon), route), compterLiens(hors(publie), route));
}

/** Supprime une page créée du brouillon ET du site publié, tout de suite. La version publiée est archivée (« Versions »). */
export function supprimerPageCreee(route: string): Promise<boolean> {
  return serialiser(async () => {
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    const existe = brouillon.pages[route]?.creee !== undefined || publie.pages[route]?.creee !== undefined;
    if (!existe) return false;
    if (publie.pages[route] !== undefined) {
      await archiver(publie);
      const copie: Contenu = { ...publie, pages: { ...publie.pages } };
      delete copie.pages[route];
      if (copie.dates !== undefined) {
        copie.dates = { ...copie.dates };
        delete copie.dates[route];
      }
      await ecrireContenu("publie", copie);
    }
    delete brouillon.pages[route];
    await ecrireContenu("brouillon", brouillon);
    return true;
  });
}

/** Retire des pages du site (ou les réaffiche) immédiatement, dans le publié comme dans le brouillon,
 *  sans publier leurs autres modifications en attente. */
export function definirVisibilite(routes: string[], masquee: boolean): Promise<void> {
  return serialiser(async () => {
    for (const nom of ["publie", "brouillon"] as const) {
      const contenu = nom === "publie" ? await lireContenu("publie") : await lireBrouillon();
      const copie: Contenu = structuredClone(contenu);
      for (const route of routes) {
        /* une page créée qui n'a jamais été publiée n'existe pas encore côté public */
        if (nom === "publie" && !Object.hasOwn(manifeste, route) && copie.pages[route] === undefined) continue;
        const page: ContenuPage = { ...(copie.pages[route] ?? {}) };
        if (masquee) page.masquee = true;
        else delete page.masquee;
        if (pageVide(page)) delete copie.pages[route];
        else copie.pages[route] = page;
      }
      await ecrireContenu(nom, copie);
    }
  });
}

/** Abandonne les modifications non publiées d'une page (ou de tout le site si `route` est omis). */
export function annulerBrouillon(route?: string): Promise<void> {
  return serialiser(async () => {
    const publie = await lireContenu("publie");
    if (route === undefined) {
      await ecrireContenu("brouillon", publie);
      return;
    }
    const brouillon = structuredClone(await lireBrouillon());
    /* avant de remettre la page : quelles images partagées diffèrent de la version publiée */
    const changees = new Set(clesPartageesChangees(publie, brouillon));
    if (publie.pages[route] === undefined) delete brouillon.pages[route];
    else brouillon.pages[route] = structuredClone(publie.pages[route]);
    /* les images partagées remplacées depuis cette page reviennent aussi à leur version publiée */
    if (route !== ROUTE_REGLAGES) {
      const cles = (route === ROUTE_IMAGES ? [...changees] : clesImagesDe(route)).filter((c) => changees.has(c));
      const retour: Record<string, ImageModifiee | null> = {};
      for (const cle of cles) retour[cle] = publie.pages[ROUTE_IMAGES]?.images?.[cle] ?? null;
      appliquerPartagees(brouillon, retour, { retirerLocales: false });
      recopierEmplacements(publie.pages, brouillon.pages, cles);
    }
    await ecrireContenu("brouillon", brouillon);
  });
}

async function listeHistorique(): Promise<string[]> {
  try {
    return (await readdir(dossierHistorique())).filter((f) => /^\d{8}T\d{6}Z\.json$/.test(f)).sort().reverse();
  } catch {
    return [];
  }
}

export async function historique(): Promise<{ nom: string; date: string }[]> {
  return (await listeHistorique()).map((nom) => {
    const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z\.json$/.exec(nom);
    return { nom, date: m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : nom };
  });
}

/** Garde une copie du contenu publié avant de le modifier (les plus anciennes copies sont supprimées au-delà de la limite). */
async function archiver(ancien: Contenu): Promise<void> {
  let horodatage = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  if ((await listeHistorique()).includes(horodatage + ".json")) horodatage = new Date(Date.now() + 1000).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  await ecrireFichier(path.join(dossierHistorique(), horodatage + ".json"), JSON.stringify(ancien, null, 1));
  const garder = config().admin.historique;
  for (const vieux of (await listeHistorique()).slice(garder)) await rm(path.join(dossierHistorique(), vieux), { force: true });
}

/** Rend le brouillon public (toutes les pages modifiées, ou seulement `routes`) : l'ancienne version est archivée,
 *  les pages concernées sont régénérées. */
export function publier(demande?: string[]): Promise<{ pages: string[] }> {
  const routes = demande;
  /* Une page publiée seule n'emporte que les images partagées qu'elle affiche elle-même : les remplacements d'images
     qui concernent d'autres pages restent dans le brouillon (avant, tout « _images » partait avec n'importe quelle page). */
  const clesPartagees = demande === undefined || demande.includes(ROUTE_IMAGES) ? null : new Set(demande.filter((r) => !r.startsWith("_")).flatMap(clesImagesDe));
  return serialiser(async () => {
    const [ancien, brouillon] = await Promise.all([lireContenu("publie"), lireBrouillon()]);
    const concernees = [
      ...new Set(
        [...Object.keys(ancien.pages), ...Object.keys(brouillon.pages)].filter(
          (r) => (routes === undefined || routes.includes(r)) && canonique(ancien.pages[r] ?? {}) !== canonique(brouillon.pages[r] ?? {}),
        ),
      ),
    ].sort();

    /* images partagées affichées sur la (les) page(s) publiée(s) seule(s) : publication clé par clé */
    let imagesPartielles: NonNullable<ContenuPage["images"]> | null = null;
    if (clesPartagees !== null && clesPartagees.size > 0) {
      const avant = ancien.pages[ROUTE_IMAGES]?.images ?? {};
      const apres = brouillon.pages[ROUTE_IMAGES]?.images ?? {};
      const fusion = { ...avant };
      let change = false;
      for (const cle of clesPartagees) {
        if (canonique(avant[cle] ?? null) === canonique(apres[cle] ?? null)) continue;
        change = true;
        if (apres[cle] === undefined) delete fusion[cle];
        else fusion[cle] = structuredClone(apres[cle]);
      }
      if (change) imagesPartielles = fusion;
    }
    if (concernees.length === 0 && imagesPartielles === null) return { pages: [] };

    await archiver(ancien);

    const dates = { ...ancien.dates };
    for (const route of concernees) dates[route] = new Date().toISOString();
    const publie: Contenu = { ...ancien, pages: { ...ancien.pages }, dates };
    for (const route of concernees) {
      if (brouillon.pages[route] === undefined) {
        delete publie.pages[route];
        delete dates[route];
      } else publie.pages[route] = structuredClone(brouillon.pages[route]);
    }
    if (imagesPartielles !== null) {
      if (Object.keys(imagesPartielles).length === 0) delete publie.pages[ROUTE_IMAGES];
      else publie.pages[ROUTE_IMAGES] = { ...(publie.pages[ROUTE_IMAGES] ?? {}), images: imagesPartielles };
      dates[ROUTE_IMAGES] = new Date().toISOString();
    }
    /* Une photo commune (ou un retrait partout) publiée emporte le réglage de chaque emplacement qui affiche cette image,
       sur toutes les pages : sinon une ancienne photo propre à une autre page resterait en ligne. */
    const emportees = routes === undefined ? [] : recopierEmplacements(brouillon.pages, publie.pages, clesPartageesChangees(ancien, publie), concernees);
    for (const r of emportees) dates[r] = new Date().toISOString();
    await ecrireContenu("publie", publie);
    await ecrireContenu("brouillon", { ...brouillon, dates });
    return { pages: [...new Set([...concernees, ...(imagesPartielles !== null ? [ROUTE_IMAGES] : []), ...emportees])] };
  });
}

/** Recharge une ancienne version publiée dans le brouillon (elle n'est publique qu'après « Publier »). */
export function restaurer(nom: string): Promise<boolean> {
  return serialiser(async () => {
    if (!(await listeHistorique()).includes(nom)) return false;
    const ancien = normaliserContenu(JSON.parse(await readFile(path.join(dossierHistorique(), nom), "utf8")));
    await ecrireContenu("brouillon", ancien);
    return true;
  });
}

/* ---------- Produits × domaines (Administration › Produits par domaine) ---------- */

export type ChangementDomaine = { action: "presence"; present: boolean } | { action: "photo"; media?: string; src?: string } | { action: "texte"; valeur: string };

/** Règle la présence, la photo ou le texte d'un produit pour un domaine, dans le brouillon. Renvoie un message si refusé. */
export function modifierProduitDomaine(produit: string, cleDomaine: string, changement: ChangementDomaine): Promise<string | null> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    const domaine = DOMAINE_PAR_CLE.get(cleDomaine);
    if (domaine === undefined) return "Domaine inconnu.";
    if (!routesProduits(brouillon.pages).includes(produit)) return "Produit inconnu.";
    const infos = produitDansDomaine(brouillon.pages, produit, domaine);
    const page: ContenuPage = { ...(brouillon.pages[produit] ?? {}) };
    const domaines = { ...(page.domaines ?? {}) };
    const entree: DomaineProduit = { ...(domaines[domaine.route] ?? {}) };
    let partageeVolet: Record<string, ImageModifiee | null> | null = null;

    if (changement.action === "presence") {
      if (changement.present || !infos.prevu) delete entree.absent;
      else entree.absent = true;
    } else if (changement.action === "photo") {
      let photo: ImageModifiee | null = null;
      if (changement.media !== undefined) {
        if (!ID_MEDIA.test(changement.media) || !(await mediaExiste(changement.media))) return "Image introuvable.";
        photo = { media: changement.media };
      } else if (changement.src !== undefined) {
        const src = imageValide(changement.src);
        if (src === "" || src.startsWith("/media/") || !(await existeImage(src))) return "Image introuvable.";
        photo = { src };
      }
      /* Règle unique (voir produitDansDomaine) : la photo d'un produit pour un domaine est la photo commune de l'image du
         volet (elle change aussi ailleurs où cette image apparaît). Exception (photo propre à la fiche, ou photo à part du
         domaine) quand l'image du volet n'est pas propre à ce domaine (aucune, bandeau de la page domaine, photo de base
         ou photo d'un autre volet de la fiche : la remplacer partout changerait d'autres domaines).
         Revenir en arrière retire d'abord l'exception s'il y en a une, sinon la photo commune. */
      const image = imageCodeDuVolet(produit, domaine.cle);
      const commune = image !== null && imageVoletPropre(produit, domaine.cle);
      const exception = entree.media !== undefined || entree.src !== undefined || (image?.k !== undefined && page.images?.[image.k] !== undefined && page.images[image.k].masquee !== true && (page.images[image.k].media !== undefined || page.images[image.k].src !== undefined));
      const images = { ...(page.images ?? {}) };
      const poserException = (p: ImageModifiee | null) => {
        delete entree.media;
        delete entree.src;
        if (image?.k !== undefined) {
          /* seule la photo change : le texte alternatif et les images ajoutées à côté restent */
          const reste = images[image.k] !== undefined ? sansPhoto(images[image.k]) : undefined;
          if (p !== null) images[image.k] = { ...reste, ...p };
          else if (reste !== undefined) images[image.k] = reste;
          else delete images[image.k];
        } else if (p !== null) Object.assign(entree, p);
      };
      if (!commune || (photo === null && exception)) poserException(photo);
      else {
        poserException(null);
        partageeVolet = { [image.src]: photo };
      }
      if (Object.keys(images).length > 0) page.images = images;
      else delete page.images;
    } else {
      const valeur = nettoyerTexte(changement.valeur, LONGUEUR_TEXTE_MAX)?.trim() ?? "";
      if (infos.texte.k !== undefined) {
        /* volet écrit dans le code de la fiche : c'est son texte qui change (aussi modifiable dans l'éditeur) */
        const textes = { ...(page.textes ?? {}) };
        if (valeur === "" || valeur === infos.texte.defaut) delete textes[infos.texte.k];
        else textes[infos.texte.k] = valeur;
        if (Object.keys(textes).length > 0) page.textes = textes;
        else delete page.textes;
      } else if (valeur === "" || valeur === infos.texte.defaut) delete entree.texte;
      else entree.texte = valeur;
    }

    for (const cle of Object.keys(entree) as (keyof DomaineProduit)[]) if (entree[cle] === undefined) delete entree[cle];
    /* Produit prévu par le code : l'entrée ne sert qu'à le retirer ou à régler sa photo / son texte.
       Produit ajouté depuis l'administration : c'est l'entrée qui le rend présent (la retirer le sort du domaine). */
    const presentApres = changement.action === "presence" ? changement.present : infos.present;
    const garder = !infos.prevu ? presentApres : Object.keys(entree).length > 0;
    if (garder) domaines[domaine.route] = entree;
    else delete domaines[domaine.route];
    if (Object.keys(domaines).length > 0) page.domaines = domaines;
    else delete page.domaines;
    if (pageVide(page)) delete brouillon.pages[produit];
    else brouillon.pages[produit] = page;
    if (partageeVolet !== null) appliquerPartagees(brouillon, partageeVolet);
    await ecrireContenu("brouillon", brouillon);
    return null;
  });
}
