/* Règles de modification de l'état édité : fonctions pures (état avant -> état après), sans React ni DOM.
   L'éditeur les passe à `modifier` (historique annuler / rétablir). */
import { imageEffective, cleImage } from "@/lib/contenu/images";
import type { BlocPerso, ChampImage, ChampLien, ChampTexte, ContenuPage, ImageModifiee, MetaCreee } from "@/lib/contenu/types";
import { ordreDe, sansVide } from "./outils";
import type { EtatPage } from "./types";

export const creeeModifiee = (etat: EtatPage, partie: Partial<MetaCreee>): EtatPage => (etat.creee === undefined ? etat : { ...etat, creee: { ...etat.creee, ...partie } });

export function seoModifie(etat: EtatPage, cle: "title" | "description", valeur: string, defaut: string): EtatPage {
  const seo = { ...etat.seo };
  if (valeur.trim() === "" || valeur === defaut) delete seo[cle];
  else seo[cle] = valeur;
  return { ...etat, seo: sansVide(seo) };
}

export function texteModifie(etat: EtatPage, champ: ChampTexte, valeur: string): EtatPage {
  const textes = { ...etat.textes };
  if (valeur === champ.defaut) delete textes[champ.k];
  else textes[champ.k] = valeur;
  return { ...etat, textes: sansVide(textes) };
}

export function texteMasque(etat: EtatPage, champ: ChampTexte, masque: boolean): EtatPage {
  const masques = new Set(etat.textesMasques ?? []);
  if (masque) masques.add(champ.k);
  else masques.delete(champ.k);
  return { ...etat, textesMasques: masques.size > 0 ? [...masques] : undefined };
}

/** Modification d'une image demandée par l'éditeur. */
export interface PartieImage {
  media?: string | null;
  src?: string | null;
  alt?: string;
  masquee?: boolean | null;
  reinitialiser?: "page" | "partout";
}

/** Modifie un emplacement d'image, selon la règle unique (lib/contenu/images.ts). Chaque emplacement est indépendant
 *  (`page`) ; `partout` n'est employé que si on l'a demandé pour toutes les pages qui montrent la même image. */
export function imageModifiee(etat: EtatPage, champ: ChampImage, partie: PartieImage, ou: "partout" | "page" = "page"): EtatPage {
  const cle = cleImage(champ);
  const images = { ...etat.images };
  const communes = { ...etat._partagees };
  const locale: ImageModifiee = { ...images[champ.k] };
  if (partie.masquee === true) {
    const suite = locale.suite !== undefined ? { suite: locale.suite } : {};
    if (ou === "page") images[champ.k] = { masquee: true, ...suite };
    else {
      /* retirée de toutes les pages : la photo propre à cette page part aussi (les autres pages : côté serveur) */
      communes[cle] = { masquee: true };
      if (locale.suite !== undefined) images[champ.k] = suite;
      else delete images[champ.k];
    }
    const retiree: EtatPage = { ...etat, images: sansVide(images), _partagees: sansVide(communes) };
    if (retiree.images === undefined) delete retiree.images;
    return retiree;
  }
  if (partie.masquee === null) {
    delete locale.masquee;
    if (communes[cle]?.masquee === true) {
      if (ou === "partout") delete communes[cle];
      /* retirée partout : on la remet ici seulement */
      else Object.assign(locale, { src: champ.src });
    }
  }
  if (partie.reinitialiser !== undefined) {
    delete locale.media;
    delete locale.src;
    delete locale.masquee;
    delete locale.alt;
    if (partie.reinitialiser === "partout") delete communes[cle];
    else if (communes[cle] !== undefined) locale.src = champ.src;
  }
  if (partie.media !== undefined || partie.src !== undefined) {
    delete locale.masquee;
    const photo: ImageModifiee | null = typeof partie.media === "string" ? { media: partie.media } : typeof partie.src === "string" ? { src: partie.src } : null;
    delete locale.media;
    delete locale.src;
    if (ou === "partout") {
      if (photo === null) delete communes[cle];
      else communes[cle] = communes[cle]?.alt !== undefined ? { ...photo, alt: communes[cle].alt } : photo;
    } else if (photo !== null) Object.assign(locale, photo);
  }
  if (partie.alt !== undefined) {
    /* le texte alternatif suit la photo : commun si la photo est commune, sinon propre à la page */
    if (ou === "partout" && imageEffective(locale, communes[cle]).portee === "partout" && locale.alt === undefined) {
      const commune: ImageModifiee = { ...communes[cle] };
      if (partie.alt === champ.alt) delete commune.alt;
      else commune.alt = partie.alt;
      communes[cle] = commune;
    } else if (partie.alt === champ.alt) delete locale.alt;
    else locale.alt = partie.alt;
  }
  if (locale.masquee !== true && locale.media === undefined && locale.src === undefined && locale.alt === undefined && locale.suite === undefined) delete images[champ.k];
  else images[champ.k] = locale;
  const suivant: EtatPage = { ...etat, images: sansVide(images), _partagees: sansVide(communes) };
  if (suivant.images === undefined) delete suivant.images;
  if (suivant._partagees === undefined) delete suivant._partagees;
  return suivant;
}

export function blocAligne(etat: EtatPage, id: string, align: "gauche" | "centre" | "droite"): EtatPage {
  const alignements = { ...(etat.blocs?.align ?? {}) };
  if (align === "gauche") delete alignements[id];
  else alignements[id] = align;
  return { ...etat, blocs: { ...etat.blocs, align: Object.keys(alignements).length > 0 ? alignements : undefined } };
}

export function lienModifie(etat: EtatPage, champ: ChampLien, href: string): EtatPage {
  const liens = { ...etat.liens };
  if (href === champ.defaut || href.trim() === "") delete liens[champ.k];
  else liens[champ.k] = { href };
  return { ...etat, liens: sansVide(liens) };
}

export function blocDeplace(etat: EtatPage, idsCodes: string[], id: string, sens: -1 | 1): EtatPage {
  const base = ordreDe(etat, idsCodes);
  const i = base.indexOf(id);
  const j = i + sens;
  if (i < 0 || j < 0 || j >= base.length) return etat;
  const suivant = [...base];
  [suivant[i], suivant[j]] = [suivant[j], suivant[i]];
  return { ...etat, blocs: { ...etat.blocs, ordre: suivant } };
}

export function blocBascule(etat: EtatPage, id: string): EtatPage {
  const suivant = new Set(etat.blocs?.masques ?? []);
  if (suivant.has(id)) suivant.delete(id);
  else suivant.add(id);
  return { ...etat, blocs: { ...etat.blocs, masques: [...suivant] } };
}

/** Insère un nouveau bloc après `apres` (à la fin si absent). */
export function blocInsere(etat: EtatPage, idsCodes: string[], bloc: BlocPerso, apres?: string): EtatPage {
  const base = ordreDe(etat, idsCodes);
  const i = apres === undefined ? -1 : base.indexOf(apres);
  const suivant = i < 0 ? [...base, bloc.id] : [...base.slice(0, i + 1), bloc.id, ...base.slice(i + 1)];
  return { ...etat, ajouts: [...(etat.ajouts ?? []), bloc], blocs: { ...etat.blocs, ordre: suivant } };
}

export function blocSupprime(etat: EtatPage, id: string): EtatPage {
  const restant = (etat.ajouts ?? []).filter((b) => b.id !== id);
  const blocs: NonNullable<ContenuPage["blocs"]> = {};
  const ordreRestant = etat.blocs?.ordre?.filter((x) => x !== id);
  const masquesRestants = etat.blocs?.masques?.filter((x) => x !== id);
  if (ordreRestant !== undefined) blocs.ordre = ordreRestant;
  if (masquesRestants !== undefined && masquesRestants.length > 0) blocs.masques = masquesRestants;
  const suivant: ContenuPage = { ...etat, blocs: sansVide(blocs) };
  if (restant.length > 0) suivant.ajouts = restant;
  else delete suivant.ajouts;
  return suivant;
}

/** Ajoute `copie` juste après le bloc `id`. */
export function blocCopie(etat: EtatPage, idsCodes: string[], id: string, copie: BlocPerso): EtatPage {
  const base = ordreDe(etat, idsCodes);
  const i = base.indexOf(id);
  return { ...etat, ajouts: [...(etat.ajouts ?? []), copie], blocs: { ...etat.blocs, ordre: [...base.slice(0, i + 1), copie.id, ...base.slice(i + 1)] } };
}

export const blocModifie = (etat: EtatPage, id: string, donnees: BlocPerso["donnees"]): EtatPage => ({ ...etat, ajouts: (etat.ajouts ?? []).map((b) => (b.id === id ? { ...b, donnees } : b)) });
