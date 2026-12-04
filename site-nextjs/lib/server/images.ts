/* Traitement des images envoyées depuis l'administration : le vrai format est lu dans l'image elle-même (pas dans le nom ni
   le type déclaré), puis l'image est entièrement ré-encodée en WebP : rien d'autre que les pixels n'est conservé.
   Séparé de medias.ts pour que seules les routes d'envoi chargent sharp. */
import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { config } from "./config";
import { dossierMedias } from "./contenu-lecture";
import { noterMedia } from "./medias";

const FORMATS = new Set(["jpeg", "png", "webp"]);

export class ErreurImage extends Error {}

/** Rectangle choisi dans l’image affichée (pixels, après rotation EXIF). */
export interface CadrageDemande {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function lireCadrage(brut: FormDataEntryValue | null): CadrageDemande | undefined {
  if (typeof brut !== "string" || brut.trim() === "") return undefined;
  let valeur: unknown;
  try {
    valeur = JSON.parse(brut);
  } catch {
    throw new ErreurImage("Cadrage invalide.");
  }
  if (valeur === null || typeof valeur !== "object") throw new ErreurImage("Cadrage invalide.");
  const o = valeur as Record<string, unknown>;
  const nombres = [o.x, o.y, o.w, o.h].map((n) => Number(n));
  /* x et y peuvent être négatifs : le cadre dépasse alors de la photo (marges transparentes) */
  if (nombres.some((n) => !Number.isFinite(n) || n < -40000 || n > 40000)) throw new ErreurImage("Cadrage invalide.");
  const [x, y, w, h] = nombres;
  if (w < 1 || h < 1) throw new ErreurImage("Cadrage invalide.");
  return { x, y, w, h };
}

/** Format (largeur / hauteur) de l'emplacement tel qu'il est affiché, envoyé par l'éditeur ; borné. */
export function lireRatio(brut: FormDataEntryValue | null): number | undefined {
  const r = Number(brut);
  return Number.isFinite(r) && r >= 0.2 && r <= 5 ? r : undefined;
}

type Zone = { left: number; top: number; width: number; height: number };

/** Zone gardée, au format voulu. Elle peut dépasser de la photo (jusqu'à la contenir entièrement) : la partie hors photo
 *  devient transparente. */
function zoneCadrage(demande: CadrageDemande, iw: number, ih: number, ratio: number | undefined): Zone {
  /* le plus grand cadre utile : celui qui contient toute la photo */
  const contenant = ratio !== undefined && ratio > 0 ? (iw / ih > ratio ? { w: iw, h: iw / ratio } : { w: ih * ratio, h: ih }) : { w: iw, h: ih };
  let w = Math.min(contenant.w, Math.max(1, demande.w));
  let h = Math.min(contenant.h, Math.max(1, demande.h));
  if (ratio !== undefined && ratio > 0) {
    if (w / h > ratio) w = h * ratio;
    else h = w / ratio;
  }
  const width = Math.max(1, Math.round(w));
  const height = Math.max(1, Math.round(h));
  if (width < 32 || height < 32) throw new ErreurImage("Le cadrage est trop petit. Agrandissez un peu le cadre.");
  /* le cadre garde au moins une partie de la photo : bornes selon qu'il est plus petit ou plus grand qu'elle */
  const borne = (v: number, taille: number, image: number) => (taille <= image ? Math.max(0, Math.min(image - taille, v)) : Math.max(image - taille, Math.min(0, v)));
  const left = Math.round(borne(demande.x + demande.w / 2 - width / 2, width, iw));
  const top = Math.round(borne(demande.y + demande.h / 2 - height / 2, height, ih));
  return { left, top, width, height };
}

export async function enregistrerImage(
  octets: Buffer,
  largeurCible: number,
  hauteurCible: number,
  recadrer: boolean,
  options: { nom?: string; minimum?: number; cadrage?: CadrageDemande; ratio?: number } = {},
): Promise<string> {
  if (octets.length === 0) throw new ErreurImage("Fichier vide.");
  if (octets.length > config().admin.tailleImageMax) throw new ErreurImage("Image trop lourde (8 Mo au maximum).");
  const minimum = options.minimum ?? 200;

  let meta: Metadata;
  let orientee: Metadata;
  try {
    meta = await sharp(octets, { limitInputPixels: 40_000_000 }).metadata();
    orientee = await sharp(octets, { limitInputPixels: 40_000_000 }).rotate().metadata();
  } catch {
    throw new ErreurImage("Ce fichier n’est pas une image lisible (JPEG, PNG ou WebP).");
  }
  if (meta.format === undefined || !FORMATS.has(meta.format)) throw new ErreurImage("Format non pris en charge : utilisez une image JPEG, PNG ou WebP.");
  if ((meta.pages ?? 1) > 1) throw new ErreurImage("Les images animées ne sont pas acceptées.");
  if ((orientee.width ?? 0) < minimum || (orientee.height ?? 0) < minimum) throw new ErreurImage(`Image trop petite (${minimum} × ${minimum} pixels au minimum).`);

  /* Deux fois la taille d'affichage, pour les écrans rétina, sans dépasser 2560 px.
     On n'agrandit jamais une photo plus petite : l'agrandissement la floute. */
  const largeur = Math.min(2560, Math.max(400, largeurCible || 1600) * 2);
  /* format : celui de l'emplacement tel qu'il est affiché (envoyé par l'éditeur), sinon celui déclaré dans le code */
  const hauteur = !recadrer ? undefined : options.ratio !== undefined ? Math.round(largeur / options.ratio) : hauteurCible > 0 && largeurCible > 0 ? Math.round((largeur * hauteurCible) / largeurCible) : undefined;
  const ratio = hauteur !== undefined && largeur > 0 ? largeur / hauteur : undefined;
  const zone = options.cadrage !== undefined && (orientee.width ?? 0) > 0 && (orientee.height ?? 0) > 0 ? zoneCadrage(options.cadrage, orientee.width ?? 0, orientee.height ?? 0, ratio) : undefined;
  /* cadre qui dépasse de la photo : on l'entoure d'abord de marges blanches (fond du site, pas de démarcation) */
  const iw = orientee.width ?? 0;
  const ih = orientee.height ?? 0;
  const marges = zone === undefined ? null : { left: Math.max(0, -zone.left), top: Math.max(0, -zone.top), right: Math.max(0, zone.left + zone.width - iw), bottom: Math.max(0, zone.top + zone.height - ih) };
  const avecMarges = marges !== null && (marges.left > 0 || marges.top > 0 || marges.right > 0 || marges.bottom > 0);
  const source = avecMarges ? await sharp(octets, { limitInputPixels: 40_000_000 }).rotate().extend({ ...marges, background: { r: 255, g: 255, b: 255, alpha: 1 } }).png().toBuffer() : null;
  const produire = (l: number) => {
    let pipeline = source !== null ? sharp(source, { limitInputPixels: 80_000_000 }) : sharp(octets, { limitInputPixels: 40_000_000 }).rotate();
    if (zone !== undefined && marges !== null) pipeline = pipeline.extract({ left: zone.left + marges.left, top: zone.top + marges.top, width: zone.width, height: zone.height });
    const hauteurSortie = hauteur === undefined ? undefined : Math.round((l * hauteur) / largeur);
    return pipeline
      .resize({
        width: l,
        height: hauteurSortie === undefined ? l : hauteurSortie,
        fit: hauteurSortie === undefined ? "inside" : zone !== undefined ? "fill" : "cover",
        withoutEnlargement: true,
        kernel: "lanczos3",
      })
      .webp({ quality: 90, effort: 5, smartSubsample: true })
      .toBuffer();
  };

  const id = randomBytes(12).toString("hex");
  const dossier = dossierMedias();
  await mkdir(dossier, { recursive: true, mode: 0o700 });
  const principale = await produire(largeur);
  await writeFile(path.join(dossier, id + ".webp"), principale, { mode: 0o600 });
  /* toujours une version 800 px : l'image peut être réutilisée dans un emplacement plus grand (images partagées) */
  await writeFile(path.join(dossier, id + "-800.webp"), largeur > 800 ? await produire(800) : principale, { mode: 0o600 });

  const finale = await sharp(principale).metadata();
  await noterMedia(id, { nom: options.nom, largeur: finale.width ?? 0, hauteur: finale.height ?? 0, octets: principale.length });
  return id;
}