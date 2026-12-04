/* Produits × domaines d'activité : une seule source de vérité pour savoir, pour un produit et un domaine,
     - s'il y est présent (page domaine, filtre de Réalisations, volet de la fiche) ;
     - quelle photo montrer : la photo de l'image du volet de ce domaine sur la fiche, résolue par la règle unique
       (lib/contenu/images.ts : retirée / propre à la fiche / commune / origine), sinon la photo de base du produit.
       Seul un volet sans image modifiable sur la fiche garde une photo à part (`domaines[route].media|src`) ;
     - quel texte montrer dans le volet et où mène le lien (fiche ouverte sur le volet du domaine : #usage-<clé>).
   Ce que prévoit le code vient de produits-domaines.json (npm run domaines) ; ce qu'a réglé l'administration vient de
   `domaines` dans le contenu du produit. Module partagé entre le serveur et l'administration. */
import brut from "./produits-domaines.json";
import { DOMAINES, ancreVolet, type Domaine } from "./domaines";
import { imageEffective, ROUTE_IMAGES } from "./images";
import type { Contenu, ContenuPage, DomaineProduit, ImageModifiee } from "./types";

interface ImageCode {
  /** même photo que le bandeau de la page du domaine (pas reprise sur les tuiles) */
  commeBandeau?: boolean;
  /** emplacement modifiable de la fiche (absent : volet écrit dans le code par UsagesProduit) */
  k?: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProduitCode {
  libelle: string;
  base: ImageCode | null;
  /** la fiche a une section « Ce produit chez vous » dans son code */
  section: boolean;
  volets: Record<string, { image: ImageCode | null; texte: { k?: string; defaut: string } | null }>;
  realisations: string[];
  tuiles: string[];
}

export const PRODUITS_CODES = brut as Record<string, ProduitCode>;

export type OriginePhoto = "domaine" | "volet" | "base" | "aucune";

export interface PhotoDomaine {
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  origine: OriginePhoto;
}

export interface ProduitDansDomaine {
  domaine: Domaine;
  present: boolean;
  /** présent dans ce domaine d'après le code (sinon : ajouté depuis l'administration) */
  prevu: boolean;
  photo: PhotoDomaine | null;
  /** texte du volet : clé du texte de la fiche (volet codé) ou texte saisi dans l'administration */
  texte: { valeur: string; k?: string; defaut: string };
  /** la fiche a (ou aura, une fois le produit présent) un volet pour ce domaine */
  volet: boolean;
  href: string;
}

const media = (id: string) => ({ src: `/media/${id}.webp`, srcSet: `/media/${id}-800.webp 800w, /media/${id}.webp 2560w` });

/** Photo d'un emplacement de la fiche, par la règle unique. `remplacee` : photo choisie dans l'administration (pas celle du code). */
function photoDe(pages: Contenu["pages"], route: string, image: ImageCode | null): { src: string; srcSet?: string; alt: string; remplacee: boolean } | null {
  if (image === null) return null;
  if (image.k === undefined) return { src: image.src, alt: image.alt, remplacee: false };
  const { modif } = imageEffective(pages[route]?.images?.[image.k], pages[ROUTE_IMAGES]?.images?.[image.src]);
  if (modif?.masquee === true) return null;
  const alt = modif?.alt ?? image.alt;
  if (modif?.media !== undefined) return { ...media(modif.media), alt, remplacee: true };
  if (modif?.src !== undefined) return { src: modif.src, alt, remplacee: true };
  return { src: image.src, alt, remplacee: false };
}

/** Exception d'un produit pour un domaine : photo propre à la fiche sur l'image du volet (`k`), ou, pour un volet sans
 *  image modifiable, photo à part rangée dans `domaines`. "retiree" : image du volet retirée de la fiche. */
export function exceptionVolet(pages: Contenu["pages"], route: string, cleDomaine: string): ImageModifiee | "retiree" | null {
  const image = PRODUITS_CODES[route]?.volets[cleDomaine]?.image ?? null;
  if (image?.k !== undefined) {
    const locale = pages[route]?.images?.[image.k];
    if (locale?.masquee === true) return "retiree";
    return locale?.media !== undefined || locale?.src !== undefined ? { media: locale.media, src: locale.media === undefined ? locale.src : undefined } : null;
  }
  const d = DOMAINES.find((x) => x.cle === cleDomaine);
  const entree = d === undefined ? undefined : pages[route]?.domaines?.[d.route];
  return entree?.media !== undefined ? { media: entree.media } : entree?.src !== undefined ? { src: entree.src } : null;
}

/** Image du code d'un volet de fiche, quelle qu'elle soit (null : pas d'image de volet). */
export function imageCodeDuVolet(route: string, cleDomaine: string): ImageCode | null {
  return PRODUITS_CODES[route]?.volets[cleDomaine]?.image ?? null;
}

/** Images d'origine des volets et photos de base des fiches (y compris les volets sans image modifiable, qui suivent aussi
 *  la photo commune de leur image) : ce sont des clés d'images partagées valides. */
export function imagesDesFiches(): Set<string> {
  const cles = new Set<string>();
  for (const code of Object.values(PRODUITS_CODES)) {
    if (code.base) cles.add(code.base.src);
    for (const v of Object.values(code.volets)) if (v.image) cles.add(v.image.src);
  }
  return cles;
}

/** L'image du volet est propre à ce domaine : ni le bandeau de la page domaine, ni la photo de base du produit, ni l'image
 *  d'un autre volet de la même fiche. Seule une telle image reçoit la photo du domaine comme photo commune. */
export function imageVoletPropre(route: string, cleDomaine: string): boolean {
  const code = PRODUITS_CODES[route];
  const image = code?.volets[cleDomaine]?.image;
  if (code === undefined || image == null || image.commeBandeau === true || image.src === code.base?.src) return false;
  return Object.entries(code.volets).every(([d, v]) => d === cleDomaine || v.image?.src !== image.src);
}

/** Image modifiable de la fiche qui porte la photo d'un domaine (volet avec image `k`), ou null (photo à part, `domaines`). */
export function imageDuVolet(route: string, cleDomaine: string): (ImageCode & { k: string }) | null {
  const image = PRODUITS_CODES[route]?.volets[cleDomaine]?.image;
  return image?.k !== undefined ? (image as ImageCode & { k: string }) : null;
}

/** Ancien format : photo d'un domaine rangée dans `domaines` alors que le volet a une image modifiable sur la fiche.
 *  Elle devient la photo propre à la fiche de cette image (ce qui ne change rien à l'affichage), ou disparaît si elle est
 *  déjà la photo commune. Renvoie la description des changements (vide si rien à migrer). */
export function migrerPhotosDomaines(pages: Contenu["pages"]): string[] {
  const journal: string[] = [];
  for (const [route, code] of Object.entries(PRODUITS_CODES)) {
    const page = pages[route];
    if (page?.domaines === undefined) continue;
    for (const d of DOMAINES) {
      const entree = page.domaines?.[d.route];
      const image = imageDuVolet(route, d.cle);
      if (entree === undefined || image === null || (entree.media === undefined && entree.src === undefined)) continue;
      const photo: ImageModifiee = entree.media !== undefined ? { media: entree.media } : { src: entree.src };
      const locale = page.images?.[image.k];
      const commune = pages[ROUTE_IMAGES]?.images?.[image.src];
      if (locale?.masquee === true) {
        journal.push(`${route} ${d.cle} : image du volet retirée de la fiche, photo du domaine laissée telle quelle`);
        continue;
      }
      const memePhoto = (a: ImageModifiee | undefined) => a !== undefined && a.masquee !== true && a.media === photo.media && a.src === photo.src;
      if (!memePhoto(locale) && !(locale?.media === undefined && locale?.src === undefined && image.commeBandeau !== true && memePhoto(commune))) {
        page.images = { ...page.images, [image.k]: { ...photo, ...(locale?.alt !== undefined ? { alt: locale.alt } : {}), ...(locale?.suite !== undefined ? { suite: locale.suite } : {}) } };
        journal.push(`${route} ${d.cle} : photo du domaine → photo propre à la fiche (${image.k})`);
      } else journal.push(`${route} ${d.cle} : photo du domaine déjà affichée, retirée du doublon`);
      const reste: DomaineProduit = { ...entree };
      delete reste.media;
      delete reste.src;
      const domaines: Record<string, DomaineProduit> = { ...page.domaines };
      if (Object.keys(reste).length > 0 || code.volets[d.cle] === undefined) domaines[d.route] = reste;
      else delete domaines[d.route];
      if (Object.keys(domaines).length > 0) page.domaines = domaines;
      else delete page.domaines;
    }
  }
  return journal;
}

/** Tous les produits concernés par les domaines : fiches du code et produits créés dans l'administration. */
export function routesProduits(pages: Contenu["pages"]): string[] {
  const creees = Object.entries(pages)
    .filter(([, p]) => p.creee?.modele === "produit")
    .map(([r]) => r);
  return [...Object.keys(PRODUITS_CODES), ...creees.filter((r) => !Object.hasOwn(PRODUITS_CODES, r))];
}

export function libelleProduit(pages: Contenu["pages"], route: string): string {
  return pages[route]?.creee?.titre ?? PRODUITS_CODES[route]?.libelle ?? route;
}

/** Ce que voit un visiteur de ce domaine pour ce produit. */
export function produitDansDomaine(pages: Contenu["pages"], route: string, domaine: Domaine): ProduitDansDomaine {
  const code = PRODUITS_CODES[route];
  const page: ContenuPage | undefined = pages[route];
  const entree: DomaineProduit | undefined = page?.domaines?.[domaine.route];
  const volet = code?.volets[domaine.cle];
  const prevu = code !== undefined && (volet !== undefined || code.realisations.includes(domaine.cle) || code.tuiles.includes(domaine.cle));
  const present = page?.masquee !== true && entree?.absent !== true && (prevu || entree !== undefined);
  const libelle = libelleProduit(pages, route);

  let photo: PhotoDomaine | null = null;
  const cadre = volet?.image ?? code?.base ?? null;
  const dims = { width: cadre?.width ?? 1600, height: cadre?.height ?? 1200 };
  /* Règle unique : exception (photo propre à la fiche sur l'image du volet, ou photo à part de ce domaine quand le volet
     n'a pas d'image modifiable) > photo commune de l'image du volet > image du volet du code > photo de base.
     Une image de volet identique au bandeau de la page domaine ne compte que si elle a une exception. */
  const imageVolet = volet?.image ?? null;
  const exception = exceptionVolet(pages, route, domaine.cle);
  if (exception === "retiree") photo = null;
  else if (exception !== null) {
    const alt = imageVolet?.k !== undefined ? (page?.images?.[imageVolet.k]?.alt ?? imageVolet.alt) : `${libelle}, domaine ${domaine.libelle}`;
    photo = { ...(exception.media !== undefined ? media(exception.media) : { src: exception.src! }), alt, width: imageVolet?.width ?? dims.width, height: imageVolet?.height ?? dims.height, origine: "domaine" };
  } else if (imageVolet !== null && imageVolet.commeBandeau !== true) {
    const { modif } = imageEffective(undefined, pages[ROUTE_IMAGES]?.images?.[imageVolet.src]);
    if (modif?.masquee !== true) {
      const alt = modif?.alt ?? imageVolet.alt;
      const base = modif?.media !== undefined ? media(modif.media) : { src: modif?.src ?? imageVolet.src };
      photo = { ...base, alt, width: imageVolet.width, height: imageVolet.height, origine: modif !== undefined ? "domaine" : "volet" };
    }
  }
  if (photo === null && code?.base) {
    const p = photoDe(pages, route, code.base);
    if (p !== null) photo = { src: p.src, srcSet: p.srcSet, alt: p.alt, width: code.base.width, height: code.base.height, origine: "base" };
  }
  if (photo === null && page?.creee?.image !== undefined) photo = { src: page.creee.image, alt: libelle, width: 1600, height: 1200, origine: "base" };

  const defaut = `${libelle} pour le domaine ${domaine.libelle.toLowerCase()} : parlons de votre projet.`;
  const texte =
    volet?.texte?.k !== undefined
      ? { valeur: page?.textes?.[volet.texte.k] ?? volet.texte.defaut, k: volet.texte.k, defaut: volet.texte.defaut }
      : { valeur: entree?.texte ?? volet?.texte?.defaut ?? defaut, defaut: volet?.texte?.defaut ?? defaut };
  const aUnVolet = volet !== undefined || page?.creee === undefined;
  return { domaine, present, prevu, photo, texte, volet: aUnVolet, href: aUnVolet ? `${route}#${ancreVolet(domaine.cle)}` : route };
}

/** Les huit domaines pour un produit. */
export const domainesDuProduit = (pages: Contenu["pages"], route: string): ProduitDansDomaine[] => DOMAINES.map((d) => produitDansDomaine(pages, route, d));

/** Domaine dont `k` est l'image du volet, sur cette fiche. */
export function domaineDuVolet(route: string, k: string): Domaine | null {
  const code = PRODUITS_CODES[route];
  return code === undefined ? null : (DOMAINES.find((d) => code.volets[d.cle]?.image?.k === k) ?? null);
}
