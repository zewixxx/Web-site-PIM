/* Lecture du contenu modifiable (publié ou brouillon), avec mémoire invalidée quand le fichier change.
   Séparé de contenu.ts pour que les pages publiques n'embarquent pas le manifeste des champs. */
import "server-only";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { idMedia, imageValide, lienValide } from "@/lib/contenu/liens";
import { migrerPhotosDomaines } from "@/lib/contenu/produits-domaines";
import { CONTENU_VIDE, ID_MEDIA, ROUTE_REGLAGES, SUITE_MAX, type Contenu, type ContenuPage, type DomaineProduit, type ImageSuite, type ServiceProduit } from "@/lib/contenu/types";
import { estObjet, mediasDeBlocs, normaliserAjouts, normaliserCreee, normaliserReglages } from "@/lib/contenu/valide";
import { config } from "./config";

export type NomContenu = "publie" | "brouillon";

const racine = (): string => path.join(config().dossierDonnees, "contenu");
export const dossierMedias = (): string => path.join(racine(), "medias");
export const dossierHistorique = (): string => path.join(racine(), "historique");
export const fichier = (nom: NomContenu): string => path.join(racine(), nom + ".json");

const memoire = new Map<string, { mtime: number; contenu: Contenu }>();

export { estObjet };

/** À appeler après une écriture : la date du fichier ne suffit pas quand deux écritures se suivent de très près. */
export function oublierContenu(nom: NomContenu): void {
  memoire.delete(fichier(nom));
}

/** Remet en forme un contenu lu sur le disque : tout ce qui n'a pas la bonne forme est ignoré. */
export function normaliserContenu(brut: unknown): Contenu {
  if (!estObjet(brut) || !estObjet(brut.pages)) return structuredClone(CONTENU_VIDE);
  const pages: Record<string, ContenuPage> = {};
  for (const [route, page] of Object.entries(brut.pages)) {
    if (!estObjet(page)) continue;
    const sortie: ContenuPage = {};
    if (estObjet(page.seo)) {
      const seo: NonNullable<ContenuPage["seo"]> = {};
      if (typeof page.seo.title === "string") seo.title = page.seo.title;
      if (typeof page.seo.description === "string") seo.description = page.seo.description;
      if (seo.title !== undefined || seo.description !== undefined) sortie.seo = seo;
    }
    if (estObjet(page.textes)) {
      const textes: Record<string, string> = {};
      for (const [k, v] of Object.entries(page.textes))       if (typeof v === "string") textes[k] = v;
      sortie.textes = textes;
    }
    if (Array.isArray(page.textesMasques)) {
      const masques = [...new Set(page.textesMasques.filter((k): k is string => typeof k === "string" && /^t\d+$/.test(k)))];
      if (masques.length > 0) sortie.textesMasques = masques;
    }
    if (estObjet(page.images)) {
      const images: NonNullable<ContenuPage["images"]> = {};
      for (const [k, v] of Object.entries(page.images)) {
        if (!estObjet(v)) continue;
        const img: NonNullable<ContenuPage["images"]>[string] = {};
        const suite = lireSuite(v.suite);
        if (v.masquee === true) {
          images[k] = suite.length > 0 ? { masquee: true, suite } : { masquee: true };
          continue;
        }
        if (suite.length > 0) img.suite = suite;
        if (typeof v.media === "string" && ID_MEDIA.test(v.media)) img.media = v.media;
        const src = imageValide(v.src);
        if (src !== "" && !src.startsWith("/media/")) img.src = src;
        if (typeof v.alt === "string") img.alt = v.alt;
        images[k] = img;
      }
      sortie.images = images;
    }
    if (estObjet(page.liens)) {
      const liens: NonNullable<ContenuPage["liens"]> = {};
      for (const [k, v] of Object.entries(page.liens)) {
        const href = estObjet(v) ? lienValide(v.href) : "";
        if (href !== "") liens[k] = { href };
      }
      if (Object.keys(liens).length > 0) sortie.liens = liens;
    }
    const ajouts = normaliserAjouts(page.ajouts);
    if (ajouts !== null && ajouts.length > 0) sortie.ajouts = ajouts;
    const creee = normaliserCreee(page.creee);
    if (creee !== null) sortie.creee = creee;
    if (route === ROUTE_REGLAGES) {
      const reglages = normaliserReglages(page.reglages);
      if (Object.keys(reglages).length > 0) sortie.reglages = reglages;
    }
    if (estObjet(page.blocs)) {
      const blocs: NonNullable<ContenuPage["blocs"]> = {};
      if (Array.isArray(page.blocs.ordre)) blocs.ordre = page.blocs.ordre.filter((x): x is string => typeof x === "string");
      if (Array.isArray(page.blocs.masques)) blocs.masques = page.blocs.masques.filter((x): x is string => typeof x === "string");
      if (estObjet(page.blocs.align)) {
        const align: Record<string, "gauche" | "centre" | "droite"> = {};
        for (const [id, v] of Object.entries(page.blocs.align)) if ((v === "centre" || v === "droite") && /^[a-z0-9]{1,12}$/.test(id)) align[id] = v;
        if (Object.keys(align).length > 0) blocs.align = align;
      }
      sortie.blocs = blocs;
    }
    if (Array.isArray(page.services)) {
      const services: ServiceProduit[] = [];
      for (const s of page.services) {
        if (!estObjet(s) || typeof s.id !== "string" || typeof s.titre !== "string" || typeof s.texte !== "string") continue;
        const service: ServiceProduit = { id: s.id, titre: s.titre, texte: s.texte };
        if (typeof s.media === "string" && ID_MEDIA.test(s.media)) service.media = s.media;
        if (typeof s.alt === "string") service.alt = s.alt;
        services.push(service);
      }
      if (services.length > 0) sortie.services = services;
    }
    if (page.masquee === true) sortie.masquee = true;
    if (estObjet(page.domaines)) {
      const domaines: NonNullable<ContenuPage["domaines"]> = {};
      for (const [d, v] of Object.entries(page.domaines)) {
        if (!estObjet(v)) continue;
        const entree: DomaineProduit = {};
        if (typeof v.media === "string" && ID_MEDIA.test(v.media)) entree.media = v.media;
        else if (typeof v.src === "string" && imageValide(v.src) !== "" && !v.src.startsWith("/media/")) entree.src = v.src;
        if (estObjet(v.vignette)) {
          const src = imageValide(v.vignette.src);
          if (typeof v.vignette.media === "string" && ID_MEDIA.test(v.vignette.media)) entree.vignette = { media: v.vignette.media };
          else if (src !== "" && !src.startsWith("/media/")) entree.vignette = { src };
        }
        if (v.absent === true) entree.absent = true;
        if (typeof v.texte === "string" && v.texte.trim() !== "") entree.texte = v.texte;
        domaines[d] = entree;
      }
      if (Object.keys(domaines).length > 0) sortie.domaines = domaines;
    }
    pages[route] = sortie;
  }
  /* ancien format (photo de domaine à part pour un volet qui a son image sur la fiche) : converti à la lecture,
     y compris pour une version archivée que l'on restaure */
  migrerPhotosDomaines(pages);
  const dates: Record<string, string> = {};
  if (estObjet(brut.dates)) {
    for (const [route, date] of Object.entries(brut.dates)) if (typeof date === "string" && !Number.isNaN(Date.parse(date))) dates[route] = date;
  }
  return { version: 1, modifie: typeof brut.modifie === "string" ? brut.modifie : undefined, dates, pages };
}

/** Images ajoutées à côté d'un emplacement, telles qu'enregistrées (forme seulement). */
function lireSuite(brut: unknown): ImageSuite[] {
  if (!Array.isArray(brut)) return [];
  return brut.slice(0, SUITE_MAX).flatMap((v): ImageSuite[] => {
    if (!estObjet(v)) return [];
    const s: ImageSuite = {};
    if (typeof v.media === "string" && ID_MEDIA.test(v.media)) s.media = v.media;
    else if (imageValide(v.src) !== "" && !String(v.src).startsWith("/media/")) s.src = imageValide(v.src);
    else return [];
    if (typeof v.alt === "string") s.alt = v.alt;
    return [s];
  });
}

/* Le contenu en mémoire est partagé entre les requêtes : chaque lecture en renvoie une copie, pour qu'une modification
   en cours (avant écriture) ne puisse jamais fuir dans ce que lisent les autres requêtes. */
export async function lireContenu(nom: NomContenu): Promise<Contenu> {
  const chemin = fichier(nom);
  const memo = memoire.get(chemin);
  for (let essai = 0; ; essai++) {
    try {
      const { mtimeMs } = await stat(chemin);
      if (memo !== undefined && memo.mtime === mtimeMs) return structuredClone(memo.contenu);
      const contenu = normaliserContenu(JSON.parse(await readFile(chemin, "utf8")));
      memoire.set(chemin, { mtime: mtimeMs, contenu });
      return structuredClone(contenu);
    } catch (e) {
      /* pas encore de fichier : contenu d'origine */
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(CONTENU_VIDE);
      /* fichier verrouillé ou en cours d'écriture (Windows, OneDrive…) : on réessaie, puis on garde la dernière version lue.
         Ne jamais renvoyer un contenu vide ici : le prochain enregistrement effacerait tout le brouillon. */
      if (essai < 6) {
        await new Promise((ok) => setTimeout(ok, 30 * (essai + 1)));
        continue;
      }
      if (memo !== undefined) return structuredClone(memo.contenu);
      throw new Error(`Lecture impossible de ${nom}.json`, { cause: e });
    }
  }
}

/** Brouillon en cours, ou à défaut une copie du contenu publié. */
export async function lireBrouillon(): Promise<Contenu> {
  try {
    await stat(fichier("brouillon"));
  } catch (e) {
    /* seulement s'il n'y a vraiment pas de brouillon : un fichier momentanément verrouillé n'est pas un brouillon vide */
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return lireContenu("publie");
  }
  return lireContenu("brouillon");
}

export function identifiantsMedias(c: Contenu): string[] {
  return Object.values(c.pages).flatMap((p) => [
    ...Object.values(p.images ?? {}).flatMap((i) => [...(i.media !== undefined ? [i.media] : []), ...(i.suite ?? []).flatMap((s) => (s.media !== undefined ? [s.media] : []))]),
    ...mediasDeBlocs(p.ajouts),
    ...(p.creee?.image !== undefined ? (idMedia(p.creee.image) ?? []) : []),
    ...[p.reglages?.entete?.logo, p.reglages?.pied?.logo].flatMap((src) => (src !== undefined ? (idMedia(src) ?? []) : [])),
    ...(p.services ?? []).flatMap((s) => (s.media !== undefined ? [s.media] : [])),
    ...Object.values(p.domaines ?? {}).flatMap((d) => [d.media, d.vignette?.media].filter((m): m is string => m !== undefined)),
  ]);
}

/** Images utilisées par le contenu publié (servies à tout le monde). */
export async function mediasPublies(): Promise<Set<string>> {
  return new Set(identifiantsMedias(await lireContenu("publie")));
}
