/* Types partagés par l'éditeur de page et ses panneaux. */
import type { RefObject } from "react";
import type { InfoPage } from "@/components/blocs/RenduBloc";
import type { PorteeImage } from "@/lib/contenu/images";
import type { ReglagesEffectifs } from "@/lib/contenu/reglages";
import type { BlocPerso, ChampImage, ChampLien, ChampTexte, ContenuPage, ImageModifiee, PageManifeste } from "@/lib/contenu/types";

/** Autre page qui affiche la même image. */
export interface AutrePage {
  route: string;
  libelle: string;
  /** ce qui s'applique sur cette autre page (règle unique) : photo commune, photo propre, retirée… */
  etat?: PorteeImage;
}

/** État édité : la page, plus les images partagées (remplacées sur toutes les pages) qu'elle affiche. Un seul état pour que
 *  « Annuler » / « Rétablir » et l'enregistrement automatique couvrent les deux. */
export type EtatPage = ContenuPage & { _partagees?: Record<string, ImageModifiee> };

export interface ProprietesEditeur {
  route: string;
  page: PageManifeste;
  initial: ContenuPage;
  /** remplacements partagés des images de cette page (clé : adresse d'origine) */
  partagees: Record<string, ImageModifiee>;
  /** pour chaque clé d'image de la page : les autres pages qui l'affichent */
  usages: Record<string, AutrePage[]>;
  csrf: string;
  nonPublie: boolean;
  /** page créée dans l'administration, pas encore publiée */
  jamaisPubliee: boolean;
  /** page d'une réalisation : sa fiche (Administration › Réalisations) est proposée en tête */
  realisation?: boolean;
  elementInitial?: string;
  catalogue: InfoPage[];
  groupes: string[];
  reglages: ReglagesEffectifs;
}

export type Selection =
  | { type: "texte"; k: string; lien?: string }
  | { type: "image"; k: string; lien?: string }
  | { type: "lien"; k: string }
  | { type: "bloc"; id: string }
  | { type: "commun"; zone: string; href?: string }
  | null;
export type Onglet = "element" | "page" | "blocs" | "contenus";
export type Appareil = "ordinateur" | "tablette" | "mobile";
export type Rect = { x: number; y: number; w: number; h: number };
export type Repere =
  | { kind: "texte" | "image"; k: string; el: Element; lien?: string }
  | { kind: "lien"; k: string; el: Element }
  | { kind: "bloc"; id: string; el: Element }
  | { kind: "commun"; zone: string; el: Element }
  | null;
export type Surcouche = { survol: (Rect & { nom: string }) | null; selection: Rect | null; bloc: (Rect & { id: string }) | null };

/** Gestionnaires appelés depuis le document de l'aperçu (toujours la dernière version, via une référence). */
export interface ActionsCadre {
  enregistrer: (auto?: boolean) => Promise<boolean>;
  selectionner: (s: Selection, defiler?: boolean) => void;
  annuler: () => void;
  retablir: () => void;
  positionTexte: (id: string, x: number, y: number) => void;
  ouvrir: (href: string) => void;
}

export type RefActions = RefObject<ActionsCadre>;

/** Ce qu'il faut pour monter, descendre, masquer, dupliquer ou supprimer un bloc. */
export interface ActionsBloc {
  ordre: string[];
  masques: ReadonlySet<string>;
  deplacer: (id: string, sens: -1 | 1) => void;
  basculer: (id: string) => void;
  dupliquerBloc: (id: string) => void;
  supprimerBloc: (id: string) => Promise<void>;
}

/** Ce qu'il faut pour modifier un lien et ouvrir sa page de destination dans l'éditeur. */
export interface ActionsLien {
  majLien: (champ: ChampLien, href: string) => void;
  editable: (href: string) => string | null;
  ouvrirLien: (href: string) => void;
}

export type BlocCode = PageManifeste["blocs"][number];
export type Champ = ChampTexte | ChampImage | ChampLien;
export type ChoixBibliotheque = (b: { apres?: string } | null) => void;
export type { BlocPerso, InfoPage, ReglagesEffectifs };
