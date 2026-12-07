/* Validation de ce qu'envoie l'administration : ne garde que les champs réels de la page, des images qui existent
   et des textes nettoyés. */
import "server-only";
import { randomBytes } from "node:crypto";
import { imageValide, lienValide } from "@/lib/contenu/liens";
import {
  ID_MEDIA,
  LONGUEUR_ALT_MAX,
  LONGUEUR_DESCRIPTION_MAX,
  LONGUEUR_TEXTE_MAX,
  LONGUEUR_TITRE_MAX,
  nettoyerTexte,
  SUITE_MAX,
  type ContenuPage,
  type DomaineProduit,
  type ImageSuite,
  type PageManifeste,
  type ServiceProduit,
} from "@/lib/contenu/types";
import { imagesDeDonnees, normaliserAjouts, normaliserCreee, retirerImages } from "@/lib/contenu/valide";
import { estObjet } from "../contenu-lecture";
import { existeImage } from "../medias";
import { manifeste } from "./manifeste";
import { mediaExiste } from "./stockage";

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
      if (estObjet(v.vignette)) {
        if (typeof v.vignette.media === "string" && ID_MEDIA.test(v.vignette.media) && (await mediaExiste(v.vignette.media))) entree.vignette = { media: v.vignette.media };
        else if (typeof v.vignette.src === "string" && imageValide(v.vignette.src) !== "" && !v.vignette.src.startsWith("/media/") && (await existeImage(v.vignette.src))) entree.vignette = { src: v.vignette.src };
      }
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
