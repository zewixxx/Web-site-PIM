/* ---------- Réalisations (Administration › Réalisations) ----------
   Chaque action ne change QUE l'emplacement désigné : aucune photo « commune », et `figerPhotos` empêche les photos
   qui en reprenaient une par défaut de bouger. Une action = une fonction de la table ACTIONS : ajouter un type
   d'action ne touche pas aux autres. */
import "server-only";
import { DOMAINE_PAR_CLE, type Domaine } from "@/lib/contenu/domaines";
import { cleImage, ROUTE_IMAGES } from "@/lib/contenu/images";
import { aEnregistrer, elaguer, figerPhotos, imageDuVolet, photosOrigine, produitDansDomaine, routesProduits } from "@/lib/contenu/produits-domaines";
import { imageValide } from "@/lib/contenu/liens";
import { tuileProduit } from "@/lib/contenu/tuiles-domaines";
import { imageDansLaListe, ROUTE_LISTE_REALISATIONS } from "@/lib/contenu/tuiles-realisations";
import {
  ID_MEDIA,
  LONGUEUR_TEXTE_MAX,
  nettoyerTexte,
  SUITE_MAX,
  type Contenu,
  type ContenuPage,
  type DomaineProduit,
  type ImageModifiee,
  type PageManifeste,
} from "@/lib/contenu/types";
import { existeImage } from "../medias";
import { poserEmplacement, poserTexte, sansPhoto } from "./emplacements";
import { manifesteEditeur } from "./manifeste";
import { ecrireContenu, lireBrouillon, mediaExiste, pageVide, serialiser } from "./stockage";

/** Emplacement de photo d'une réalisation : image de la fiche, photo d'un volet sans image dans le code, ou vignette. */
export type LieuPhoto = { type: "image"; k: string } | { type: "volet"; domaine: string } | { type: "vignette"; domaine: string } | { type: "liste" };

export type ActionRealisation =
  /** `photo` null : revenir à la photo d'origine (ou par défaut) de cet emplacement */
  | { type: "photo"; lieu: LieuPhoto; photo: { media?: string; src?: string } | null }
  | { type: "retirer"; k: string; retirer: boolean }
  | { type: "cote"; k: string; media?: string; enlever?: number }
  | { type: "domaine"; domaine: string; present: boolean }
  | { type: "texte-domaine"; domaine: string; valeur: string }
  | { type: "textes"; textes: Record<string, unknown> };

type Photo = { media?: string; src?: string };

/** État de travail d'une action : brouillon (copie), pages avant l'action, page de la réalisation en cours de modification. */
interface Contexte {
  route: string;
  brouillon: Contenu;
  avant: Contenu["pages"];
  page: ContenuPage;
  champs: PageManifeste | undefined;
  /** volet ou vignette changé par l'action : `figerPhotos` ne le fige pas */
  sauf?: { type: "volet" | "vignette"; domaine: string };
}

const champImage = (ctx: Contexte, k: string) => ctx.champs?.images.find((i) => i.k === k);

function poserImage(ctx: Contexte, k: string, img: ImageModifiee | undefined): void {
  const images = { ...ctx.page.images };
  if (img === undefined || Object.keys(img).length === 0) delete images[k];
  else images[k] = img;
  if (Object.keys(images).length > 0) ctx.page.images = images;
  else delete ctx.page.images;
}

function poserDomaine(ctx: Contexte, routeDomaine: string, entree: DomaineProduit | undefined): void {
  const domaines = { ...ctx.page.domaines };
  if (entree === undefined) delete domaines[routeDomaine];
  else domaines[routeDomaine] = entree;
  if (Object.keys(domaines).length > 0) ctx.page.domaines = domaines;
  else delete ctx.page.domaines;
}

async function verifier(photo: Photo): Promise<Photo | null> {
  if (photo.media !== undefined) return ID_MEDIA.test(photo.media) && (await mediaExiste(photo.media)) ? { media: photo.media } : null;
  const src = imageValide(photo.src ?? "");
  return src !== "" && !src.startsWith("/media/") && (await existeImage(src)) ? { src } : null;
}

/** Retour à l'origine alors qu'une photo commune existe : on fixe la photo d'origine sur cet emplacement seulement. */
function origineSiCommune(ctx: Contexte, champ: Parameters<typeof cleImage>[0]): Photo | undefined {
  const commune = ctx.brouillon.pages[ROUTE_IMAGES]?.images?.[cleImage(champ)];
  return commune?.media !== undefined || commune?.src !== undefined || commune?.masquee === true ? { src: champ.src } : undefined;
}

/* ---------- Une fonction par type d'action ---------- */

function photoFiche(ctx: Contexte, k: string, photo: Photo | null): string | null {
  const champ = champImage(ctx, k);
  if (champ === undefined) return "Emplacement d’image inconnu.";
  const locale = ctx.page.images?.[champ.k];
  const reste = locale === undefined ? undefined : sansPhoto(locale);
  poserImage(ctx, champ.k, { ...reste, ...(photo ?? origineSiCommune(ctx, champ)) });
  return null;
}

/** Tuile de la réalisation sur la page Réalisations : cet emplacement seulement. */
function photoListe(ctx: Contexte, photo: Photo | null): string | null {
  const k = imageDansLaListe(ctx.route);
  const champ = k === undefined ? undefined : manifesteEditeur(ROUTE_LISTE_REALISATIONS)?.images.find((i) => i.k === k);
  if (champ === undefined) return "Cette réalisation n’a pas de tuile sur la page Réalisations.";
  const locale = ctx.brouillon.pages[ROUTE_LISTE_REALISATIONS]?.images?.[champ.k];
  const reste = locale === undefined ? undefined : sansPhoto(locale);
  const voulu = { ...reste, ...(photo ?? origineSiCommune(ctx, champ)) };
  poserEmplacement(ctx.brouillon.pages, ROUTE_LISTE_REALISATIONS, champ.k, Object.keys(voulu).length > 0 ? voulu : undefined);
  return null;
}

function photoDomaine(ctx: Contexte, lieu: { type: "volet" | "vignette"; domaine: string }, photo: Photo | null): string | null {
  const domaine = DOMAINE_PAR_CLE.get(lieu.domaine);
  if (domaine === undefined) return "Domaine inconnu.";
  ctx.sauf = { type: lieu.type, domaine: domaine.cle };
  const entree: DomaineProduit = { ...ctx.page.domaines?.[domaine.route] };
  if (lieu.type === "volet") {
    if (imageDuVolet(ctx.route, domaine.cle) !== null) return "Ce volet a sa propre image dans la fiche.";
    delete entree.media;
    delete entree.src;
    Object.assign(entree, photo);
  } else {
    delete entree.vignette;
    if (photo !== null) entree.vignette = photo;
    /* une photo posée directement sur la tuile (éditeur) cède la place */
    const tuile = tuileProduit(ctx.route, domaine.route);
    const surLaTuile = tuile === undefined ? undefined : ctx.brouillon.pages[domaine.route]?.images?.[tuile.image.k];
    if (tuile !== undefined && surLaTuile !== undefined) {
      const reste = sansPhoto(surLaTuile);
      poserEmplacement(ctx.brouillon.pages, domaine.route, tuile.image.k, reste);
    }
  }
  const prevu = produitDansDomaine(ctx.avant, ctx.route, domaine).prevu;
  poserDomaine(ctx, domaine.route, prevu && Object.keys(entree).length === 0 ? undefined : entree);
  return null;
}

async function actionPhoto(ctx: Contexte, action: Extract<ActionRealisation, { type: "photo" }>): Promise<string | null> {
  let photo: Photo | null = null;
  if (action.photo !== null) {
    photo = await verifier(action.photo);
    if (photo === null) return "Image introuvable.";
  }
  if (action.lieu.type === "image") return photoFiche(ctx, action.lieu.k, photo);
  if (action.lieu.type === "liste") return photoListe(ctx, photo);
  return photoDomaine(ctx, action.lieu, photo);
}

async function actionRetirer(ctx: Contexte, action: Extract<ActionRealisation, { type: "retirer" }>): Promise<string | null> {
  const champ = champImage(ctx, action.k);
  if (champ === undefined) return "Emplacement d’image inconnu.";
  const locale = ctx.page.images?.[champ.k];
  const suite = locale?.suite !== undefined ? { suite: locale.suite } : {};
  if (action.retirer) poserImage(ctx, champ.k, { masquee: true, ...suite });
  else {
    const commune = ctx.brouillon.pages[ROUTE_IMAGES]?.images?.[cleImage(champ)];
    poserImage(ctx, champ.k, { ...suite, ...(commune?.masquee === true ? { src: champ.src } : {}) });
  }
  return null;
}

async function actionCote(ctx: Contexte, action: Extract<ActionRealisation, { type: "cote" }>): Promise<string | null> {
  const champ = champImage(ctx, action.k);
  if (champ === undefined) return "Emplacement d’image inconnu.";
  const img: ImageModifiee = { ...ctx.page.images?.[champ.k] };
  const suite = [...(img.suite ?? [])];
  if (action.media !== undefined) {
    if (suite.length >= SUITE_MAX) return `Pas plus de ${SUITE_MAX} images à côté.`;
    const photo = await verifier({ media: action.media });
    if (photo === null) return "Image introuvable.";
    suite.push(photo);
  } else if (action.enlever !== undefined) suite.splice(action.enlever, 1);
  if (suite.length > 0) img.suite = suite;
  else delete img.suite;
  poserImage(ctx, champ.k, img);
  return null;
}

async function actionTextes(ctx: Contexte, action: Extract<ActionRealisation, { type: "textes" }>): Promise<string | null> {
  let textes = ctx.page;
  for (const champ of ctx.champs?.textes ?? []) {
    if (!Object.hasOwn(action.textes, champ.k)) continue;
    const valeur = nettoyerTexte(action.textes[champ.k], LONGUEUR_TEXTE_MAX);
    if (valeur !== null) textes = poserTexte(textes, champ.k, valeur, champ.defaut);
  }
  if (textes.textes === undefined) delete ctx.page.textes;
  else ctx.page.textes = textes.textes;
  return null;
}

/** Domaine visé, ce que la fiche prévoit pour lui et le réglage actuel de la réalisation. */
function reglageDomaine(ctx: Contexte, cle: string): { domaine: Domaine; infos: ReturnType<typeof produitDansDomaine>; entree: DomaineProduit } | null {
  const domaine = DOMAINE_PAR_CLE.get(cle);
  if (domaine === undefined) return null;
  return { domaine, infos: produitDansDomaine(ctx.avant, ctx.route, domaine), entree: { ...ctx.page.domaines?.[domaine.route] } };
}

async function actionDomaine(ctx: Contexte, action: Extract<ActionRealisation, { type: "domaine" }>): Promise<string | null> {
  const r = reglageDomaine(ctx, action.domaine);
  if (r === null) return "Domaine inconnu.";
  const { domaine, infos, entree } = r;
  delete entree.absent;
  const regle = Object.keys(entree).length > 0;
  if (action.present) poserDomaine(ctx, domaine.route, infos.prevu && !regle ? undefined : entree);
  /* retiré : ses réglages sont gardés pour le jour où on le remet */
  else poserDomaine(ctx, domaine.route, !infos.prevu && !regle ? undefined : { ...entree, absent: true });
  return null;
}

async function actionTexteDomaine(ctx: Contexte, action: Extract<ActionRealisation, { type: "texte-domaine" }>): Promise<string | null> {
  const r = reglageDomaine(ctx, action.domaine);
  if (r === null) return "Domaine inconnu.";
  const { domaine, infos, entree } = r;
  const valeur = nettoyerTexte(action.valeur, LONGUEUR_TEXTE_MAX)?.trim() ?? "";
  if (infos.texte.k !== undefined) {
    const suivante = poserTexte(ctx.page, infos.texte.k, valeur === "" ? undefined : valeur, infos.texte.defaut);
    if (suivante.textes === undefined) delete ctx.page.textes;
    else ctx.page.textes = suivante.textes;
  } else {
    if (valeur === "" || valeur === infos.texte.defaut) delete entree.texte;
    else entree.texte = valeur;
    poserDomaine(ctx, domaine.route, infos.prevu && Object.keys(entree).length === 0 ? undefined : entree);
  }
  return null;
}

type Action<T extends ActionRealisation["type"]> = (ctx: Contexte, action: Extract<ActionRealisation, { type: T }>) => Promise<string | null>;

const ACTIONS: { [T in ActionRealisation["type"]]: Action<T> } = {
  photo: actionPhoto,
  retirer: actionRetirer,
  cote: actionCote,
  textes: actionTextes,
  domaine: actionDomaine,
  "texte-domaine": actionTexteDomaine,
};

/** « Photo d'origine » d'un volet ou d'une vignette : si le défaut montre autre chose, on la fixe. */
function fixerPhotoOrigine(brouillon: Contenu, route: string, lieu: { type: "volet" | "vignette"; domaine: string }): void {
  const domaine = DOMAINE_PAR_CLE.get(lieu.domaine)!;
  const champ = lieu.type === "volet" ? "photo" : "vignette";
  const voulue = photosOrigine(brouillon.pages, route, domaine)[champ];
  if (voulue !== null && produitDansDomaine(brouillon.pages, route, domaine)[champ]?.src !== voulue.src) {
    const photo = aEnregistrer(voulue);
    const actuelle = brouillon.pages[route] ?? {};
    const entree: DomaineProduit = { ...actuelle.domaines?.[domaine.route], ...(champ === "photo" ? photo : { vignette: photo }) };
    brouillon.pages[route] = { ...actuelle, domaines: { ...actuelle.domaines, [domaine.route]: entree } };
  }
}

/** Applique une action sur une réalisation, dans le brouillon. Renvoie un message si refusée. */
export function modifierRealisation(route: string, action: ActionRealisation): Promise<string | null> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    if (!routesProduits(brouillon.pages).includes(route)) return "Réalisation inconnue.";
    const ctx: Contexte = {
      route,
      brouillon,
      avant: structuredClone(brouillon.pages),
      page: structuredClone(brouillon.pages[route] ?? {}),
      champs: manifesteEditeur(route),
    };

    const appliquer = ACTIONS[action.type] as (ctx: Contexte, action: ActionRealisation) => Promise<string | null>;
    const refus = await appliquer(ctx, action);
    if (refus !== null) return refus;

    if (pageVide(ctx.page)) delete brouillon.pages[route];
    else brouillon.pages[route] = ctx.page;
    if (action.type === "photo" && action.photo === null && action.lieu.type !== "image" && action.lieu.type !== "liste") {
      fixerPhotoOrigine(brouillon, route, action.lieu);
    }
    if (action.type === "photo" || action.type === "retirer") {
      figerPhotos(ctx.avant, brouillon.pages, route, ctx.sauf);
      elaguer(brouillon.pages, route);
    }
    await ecrireContenu("brouillon", brouillon);
    return null;
  });
}
