/* Contenu modifiable du site. Les pages codées gardent leurs textes d'origine dans le code ; seules les différences
   saisies dans l'administration sont enregistrées (data/contenu/publie.json et brouillon.json).
   Les pages créées dans l'administration (pages et produits) sont entièrement décrites par leurs blocs. */
import type { Reglages } from "./reglages";

export interface ImageModifiee {
  /** identifiant d'une image envoyée (data/contenu/medias/<id>.webp), servie par /media/<id>.webp */
  media?: string;
  /** image du site (/img/…) choisie dans la médiathèque */
  src?: string;
  alt?: string;
  /** l'image d'origine n'est plus affichée sur la page */
  masquee?: boolean;
  /** images ajoutées à côté de celle-ci, dans le même cadre (propres à la page, jamais partagées) */
  suite?: ImageSuite[];
}

/** Image ajoutée à côté d'un emplacement (voir `ImageModifiee.suite`). */
export interface ImageSuite {
  media?: string;
  src?: string;
  alt?: string;
}

/** Nombre d'images que l'on peut ajouter à côté d'un emplacement. */
export const SUITE_MAX = 3;

/** Réglages d'un produit pour un domaine d'activité. */
export interface DomaineProduit {
  /** photo du volet de la fiche, quand ce volet n'a pas d'emplacement d'image dans le code */
  media?: string;
  src?: string;
  /** vignette (page du domaine et Réalisations filtrées), indépendante de la photo du volet */
  vignette?: { media?: string; src?: string };
  absent?: boolean;
  texte?: string;
}

/** Service ajouté sur une page produit depuis l’administration. */
export interface ServiceProduit {
  id: string;
  titre: string;
  texte: string;
  media?: string;
  alt?: string;
}

/** Lien d'une page codée dont l'adresse a été changée dans l'administration. */
export interface LienModifie {
  href: string;
}

export type DonneesBloc = Record<string, unknown>;

/** Bloc ajouté depuis l'administration (voir lib/contenu/blocs.ts pour les types et leurs champs). */
export interface BlocPerso {
  /** « c » + 8 caractères hexadécimaux */
  id: string;
  type: string;
  donnees: DonneesBloc;
}

export type ModelePage = "page" | "produit";

/** Présente seulement sur les pages et produits créés dans l'administration. */
export interface MetaCreee {
  titre: string;
  modele: ModelePage;
  /** catégorie (rubrique) : sert à classer la page et à alimenter les listes automatiques */
  groupe: string;
  /** résumé affiché sur les cartes et dans Google quand aucune description n'est saisie */
  resume?: string;
  /** image de la carte et du partage (/media/<id>.webp ou /img/…) */
  image?: string;
  /** page absente de Google (balise noindex) */
  noindex?: boolean;
  cree: string;
}

export interface ContenuPage {
  seo?: { title?: string; description?: string };
  textes?: Record<string, string>;
  /** textes d'origine retirés de la page (les clés t1, t2…). La mise en page se referme. */
  textesMasques?: string[];
  images?: Record<string, ImageModifiee>;
  liens?: Record<string, LienModifie>;
  blocs?: { ordre?: string[]; masques?: string[]; align?: Record<string, "gauche" | "centre" | "droite"> };
  /** blocs ajoutés par l'administrateur, quelle que soit la page (codée ou créée) */
  ajouts?: BlocPerso[];
  services?: ServiceProduit[];
  /** page retirée du site (404 pour les visiteurs, absente du plan du site), réversible depuis l’administration */
  masquee?: boolean;
  /** domaines d’activité du produit (clé : route de la page domaine), voir lib/server/produits-domaines.ts.
      `absent` retire le produit du domaine ; une entrée sans `absent` l'ajoute (voir DomaineProduit pour le reste).
      `texte` : texte du volet de ce domaine quand la fiche n'en a pas dans le code. */
  domaines?: Record<string, DomaineProduit>;
  /** page créée dans l'administration */
  creee?: MetaCreee;
  /** uniquement sur la page spéciale `_reglages` : menu, pied de page, apparence */
  reglages?: Reglages;
}

export interface Contenu {
  version: 1;
  /** date ISO de la dernière écriture */
  modifie?: string;
  /** date ISO de la dernière publication de chaque page (alimente la date de mise à jour du sitemap) */
  dates?: Record<string, string>;
  pages: Record<string, ContenuPage>;
}

/* Description des champs de chaque page codée, générée par scripts/champs.mjs à partir du code des pages. */
export interface ChampTexte {
  k: string;
  bloc: string;
  libelle: string;
  defaut: string;
}

export interface ChampImage {
  k: string;
  bloc: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  /** clé de partage quand elle diffère de `src` (tuile d'une page domaine = photo principale du produit) */
  cle?: string;
}

export interface ChampLien {
  k: string;
  bloc: string;
  /** texte affiché par le lien */
  libelle: string;
  /** adresse d'origine */
  defaut: string;
}

export interface ChampBloc {
  id: string;
  libelle: string;
  /** bloc d'en-tête (titre de la page) : ni déplacé ni masqué */
  fixe: boolean;
  /** bloc placé dans <main> : peut changer de place (les autres peuvent seulement être masqués) */
  ordonnable: boolean;
}

export interface PageManifeste {
  fichier: string;
  libelle: string;
  groupe: string;
  seo: { title: string; description: string; robots: string } | null;
  blocs: ChampBloc[];
  textes: ChampTexte[];
  images: ChampImage[];
  liens?: ChampLien[];
}

export type Manifeste = Record<string, PageManifeste>;

/** Page spéciale qui porte les réglages du site (menu, pied de page, apparence) dans le brouillon et le contenu publié. */
export const ROUTE_REGLAGES = "_reglages";

export const ID_MEDIA = /^[a-f0-9]{24}$/;
export const ID_BLOC = /^c[a-f0-9]{8}$/;
export const LONGUEUR_TEXTE_MAX = 4000;
export const LONGUEUR_TITRE_MAX = 120;
export const LONGUEUR_DESCRIPTION_MAX = 320;
export const LONGUEUR_ALT_MAX = 300;
export const BLOCS_MAX = 80;

export const CONTENU_VIDE: Contenu = { version: 1, pages: {} };

/** Retire les caractères de contrôle (sauf retour à la ligne et tabulation) et borne la longueur. */
export function nettoyerTexte(valeur: unknown, max: number): string | null {
  if (typeof valeur !== "string") return null;
  const propre = valeur.replace(/\r\n?/g, "\n").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u2028\u2029]/g, "");
  return propre.length > max ? propre.slice(0, max) : propre;
}

/** Remplace, partout dans une structure JSON, les chaînes égales à une valeur d'origine par la valeur saisie. */
export function remplacerChaines<T>(valeur: T, table: ReadonlyMap<string, string>): T {
  if (table.size === 0) return valeur;
  if (typeof valeur === "string") return (table.get(valeur) ?? valeur) as T;
  if (Array.isArray(valeur)) return valeur.map((v) => remplacerChaines(v, table)) as T;
  if (valeur !== null && typeof valeur === "object") {
    const sortie: Record<string, unknown> = {};
    for (const [cle, v] of Object.entries(valeur)) sortie[cle] = remplacerChaines(v, table);
    return sortie as T;
  }
  return valeur;
}
