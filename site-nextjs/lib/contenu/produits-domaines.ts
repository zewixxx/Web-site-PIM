/* Produits × domaines d'activité : une seule source de vérité pour savoir, pour un produit et un domaine,
     - s'il y est présent (page domaine, filtre de Réalisations, volet de la fiche) ;
     - quelle photo montrer (photo choisie pour ce domaine, sinon photo du volet de la fiche, sinon photo de base du produit) ;
     - quel texte montrer dans le volet et où mène le lien (fiche ouverte sur le volet du domaine : #usage-<clé>).
   Ce que prévoit le code vient de produits-domaines.json (npm run domaines) ; ce qu'a réglé l'administration vient de
   `domaines` dans le contenu du produit. Module partagé entre le serveur et l'administration. */
import brut from "./produits-domaines.json";
import { DOMAINES, ancreVolet, type Domaine } from "./domaines";
import { imageEffective, ROUTE_IMAGES } from "./images";
import type { Contenu, ContenuPage, DomaineProduit } from "./types";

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

function photoDe(pages: Contenu["pages"], route: string, image: ImageCode | null): { src: string; srcSet?: string; alt: string } | null {
  if (image === null) return null;
  if (image.k === undefined) return { src: image.src, alt: image.alt };
  const { modif } = imageEffective(pages[route]?.images?.[image.k], pages[ROUTE_IMAGES]?.images?.[image.src]);
  if (modif?.masquee === true) return null;
  const alt = modif?.alt ?? image.alt;
  if (modif?.media !== undefined) return { ...media(modif.media), alt };
  if (modif?.src !== undefined) return { src: modif.src, alt };
  return { src: image.src, alt };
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
  if (entree?.media !== undefined) photo = { ...media(entree.media), alt: `${libelle}, domaine ${domaine.libelle}`, ...dims, origine: "domaine" };
  else if (entree?.src !== undefined) photo = { src: entree.src, alt: `${libelle}, domaine ${domaine.libelle}`, ...dims, origine: "domaine" };
  if (photo === null && volet?.image && volet.image.commeBandeau !== true) {
    const p = photoDe(pages, route, volet.image);
    if (p !== null) photo = { ...p, width: volet.image.width, height: volet.image.height, origine: "volet" };
  }
  if (photo === null && code?.base) {
    const p = photoDe(pages, route, code.base);
    if (p !== null) photo = { ...p, width: code.base.width, height: code.base.height, origine: "base" };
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

/** Photo imposée à l'emplacement `k` d'une fiche quand c'est l'image du volet d'un domaine et qu'une photo a été choisie pour ce domaine. */
export function photoVoletImposee(pages: Contenu["pages"], route: string, k: string): { src: string; srcSet?: string } | null {
  const code = PRODUITS_CODES[route];
  if (code === undefined) return null;
  for (const d of DOMAINES) {
    if (code.volets[d.cle]?.image?.k !== k) continue;
    const entree = pages[route]?.domaines?.[d.route];
    if (entree?.media !== undefined) return media(entree.media);
    if (entree?.src !== undefined) return { src: entree.src };
    return null;
  }
  return null;
}

/** Domaine dont `k` est l'image du volet, sur cette fiche. */
export function domaineDuVolet(route: string, k: string): Domaine | null {
  const code = PRODUITS_CODES[route];
  return code === undefined ? null : (DOMAINES.find((d) => code.volets[d.cle]?.image?.k === k) ?? null);
}
