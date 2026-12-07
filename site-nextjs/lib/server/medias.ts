/* Médiathèque : images envoyées depuis l'administration (voir images.ts pour leur traitement) et photos du site.
   Les fichiers envoyés sont dans DATA_DIR/contenu/medias, hors de tout dossier public ; /media/<id>.webp ne les sert
   qu'une fois publiés (voir app/media). Un petit index (index.json) garde le nom d'origine, la date et les dimensions. */
import "server-only";
import { readFile, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { idMedia, imageValide } from "@/lib/contenu/liens";
import { ID_MEDIA } from "@/lib/contenu/types";
import { dossierMedias } from "./contenu-lecture";
import { ecrireFichier, serialiser } from "./ecriture";

export interface MediaInfo {
  id: string;
  nom: string;
  ajoute: string;
  largeur: number;
  hauteur: number;
  octets: number;
}

const fichierIndex = (): string => path.join(dossierMedias(), "index.json");

async function lireIndex(): Promise<Record<string, Partial<MediaInfo>>> {
  try {
    const brut = JSON.parse(await readFile(fichierIndex(), "utf8")) as unknown;
    return typeof brut === "object" && brut !== null && !Array.isArray(brut) ? (brut as Record<string, Partial<MediaInfo>>) : {};
  } catch {
    return {};
  }
}

function nomPropre(nom: string | undefined): string {
  if (nom === undefined) return "";
  const base = nom.split(/[\\/]/).pop() ?? "";
  return base.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 80);
}

/** Enregistre dans l'index le nom d'origine, la date et les dimensions d'une image qui vient d'être envoyée. */
export async function noterMedia(id: string, info: { nom?: string; largeur: number; hauteur: number; octets: number }): Promise<void> {
  await serialiser(async () => {
    const index = await lireIndex();
    index[id] = { nom: nomPropre(info.nom), ajoute: new Date().toISOString(), largeur: info.largeur, hauteur: info.hauteur, octets: info.octets };
    await ecrireFichier(fichierIndex(), JSON.stringify(index));
  });
}

/** Toutes les images envoyées, les plus récentes d'abord. */
export async function listerMedias(): Promise<MediaInfo[]> {
  let fichiers: string[];
  try {
    fichiers = await readdir(dossierMedias());
  } catch {
    return [];
  }
  const index = await lireIndex();
  const ids = fichiers.flatMap((f) => {
    const m = /^([a-f0-9]{24})\.webp$/.exec(f);
    return m === null ? [] : [m[1]];
  });
  const infos = await Promise.all(
    ids.map(async (id): Promise<MediaInfo> => {
      const connu = index[id];
      let ajoute = connu?.ajoute;
      let octets = connu?.octets;
      if (ajoute === undefined || octets === undefined) {
        const s = await stat(path.join(dossierMedias(), id + ".webp")).catch(() => null);
        ajoute ??= s?.mtime.toISOString() ?? new Date(0).toISOString();
        octets ??= s?.size ?? 0;
      }
      return { id, nom: connu?.nom ?? "", ajoute, largeur: connu?.largeur ?? 0, hauteur: connu?.hauteur ?? 0, octets };
    }),
  );
  return infos.sort((a, b) => b.ajoute.localeCompare(a.ajoute));
}

export async function supprimerMedia(id: string): Promise<void> {
  if (!ID_MEDIA.test(id)) return;
  await rm(path.join(dossierMedias(), id + ".webp"), { force: true });
  await rm(path.join(dossierMedias(), id + "-800.webp"), { force: true });
  await serialiser(async () => {
    const index = await lireIndex();
    if (index[id] === undefined) return;
    delete index[id];
    await ecrireFichier(fichierIndex(), JSON.stringify(index));
  });
}

/* ---------- images du site (dossier public/img) ----------
   Les chemins ci-dessous ne sont connus qu'à l'exécution : le commentaire « turbopackIgnore » empêche le build de copier
   tout le projet (sources, données) dans la sortie serveur. public/ y est copié à part (script postbuild). */

function dossiersImagesSite(): string[] {
  const cwd = process.cwd();
  const racine = path.basename(cwd) === "standalone" && path.basename(path.dirname(cwd)) === ".next" ? path.resolve(cwd, "..", "..") : cwd;
  return [path.join(cwd, "public", "img"), path.join(racine, "public", "img")];
}

async function dossierImagesSite(): Promise<string | null> {
  for (const d of dossiersImagesSite()) {
    try {
      if ((await stat(/*turbopackIgnore: true*/ d)).isDirectory()) return d;
    } catch {
      /* essai suivant */
    }
  }
  return null;
}

/** Photos déjà présentes sur le site (une seule entrée par image : les versions « -800 » sont ignorées). */
export async function imagesDuSite(): Promise<{ src: string; nom: string }[]> {
  const dossier = await dossierImagesSite();
  if (dossier === null) return [];
  const noms = await readdir(/*turbopackIgnore: true*/ dossier);
  const tous = new Set(noms);
  return noms
    .filter((n) => /\.(webp|jpe?g|png|gif)$/i.test(n) && !/^(favicon|apple-touch)/i.test(n))
    .filter((n) => !(/-800\.webp$/i.test(n) && tous.has(n.replace(/-800\.webp$/i, ".webp"))))
    .sort((a, b) => a.localeCompare(b))
    .map((n) => ({ src: "/img/" + n, nom: n }));
}

/** Contenu d'une image du site ou de la médiathèque, ou null si elle n'existe pas. */
export async function lireOctetsImage(src: string): Promise<Buffer | null> {
  if (imageValide(src) === "") return null;
  const id = idMedia(src);
  try {
    if (id !== null) return await readFile(path.join(dossierMedias(), id + ".webp"));
    const dossier = await dossierImagesSite();
    if (dossier === null) return null;
    return await readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dossier, src.slice("/img/".length)));
  } catch {
    return null;
  }
}

/** Vrai si l'image désignée existe (envoyée depuis l'administration, ou présente dans public/img). */
export async function existeImage(src: string): Promise<boolean> {
  if (imageValide(src) === "") return false;
  const id = idMedia(src);
  try {
    if (id !== null) return (await stat(path.join(dossierMedias(), id + ".webp"))).isFile();
    const dossier = await dossierImagesSite();
    return dossier !== null && (await stat(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dossier, src.slice("/img/".length)))).isFile();
  } catch {
    return false;
  }
}
