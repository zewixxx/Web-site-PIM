/* Captcha « puzzle » auto-hébergé : aucune dépendance externe, aucun cookie supplémentaire.
   Le serveur choisit une photo de l'atelier (private/captcha-images), y découpe une pièce à une position aléatoire (sharp),
   et n'envoie au navigateur que la photo trouée et la pièce. La position horizontale reste sur le serveur. Le visiteur fait
   glisser la pièce ; le serveur vérifie la position (± tolérance), le nombre d'essais et le geste (durée, trajectoire),
   puis délivre un « laissez-passer » signé, à usage unique, exigé pour l'envoi.

   Deux repères de mesure :
   - « unités logiques » : coordonnées échangées avec le navigateur (image de 640 × 300) ;
   - « pixels image » : pixels réels des images fabriquées (2 par unité logique, pour les écrans haute densité). */
import "server-only";
import { randomInt, createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { config } from "./config";
import { etat, horodatages, type Etat, type Valeur } from "./store";
import { egal, maintenant, nonce, signer } from "./securite";

/* ---------- dimensions ---------- */
const LARGEUR_LOGIQUE = 640;
const HAUTEUR_LOGIQUE = 300;
const PIXELS_PAR_UNITE = 2;
/** côté du carré de la pièce (pixels image) */
const COTE_PIECE = 92;
/** rayon des tenons et des creux de la pièce (pixels image) */
const RAYON_TENON = 17;
/** marge autour de la pièce pour le contour et l'anticrénelage (pixels image) */
const MARGE_PIECE = 6;
/** arrondi des coins du carré de la pièce (pixels image) */
const ARRONDI_COINS = 6;

/* ---------- placement (unités logiques) ---------- */
/** distance minimale entre le départ du curseur et la vraie place (au-delà de la largeur de la pièce) */
const ECART_DEPUIS_LE_DEPART = 40;
const MARGE_BORD_DROIT = 12;
const MARGE_BORD = 10;

/* ---------- rendu ---------- */
const QUALITE_JPEG = 82;
const COMPRESSION_PNG = 6;
/** variations aléatoires de chaque image : luminosité (−10 à +10) et contraste (−6 à +6) */
const VARIATION_LUMINOSITE = 10;
const VARIATION_CONTRASTE = 6;
/** trou de la vraie place : assombrissement et liseré clair ; leurre : même dessin, très discret */
const TROU = { assombrissement: 0.58, lisere: 0.55 };
const LEURRE = { assombrissement: 0.16, lisere: 0.12 };

/* ---------- limites ---------- */
const DIX_MINUTES = 600;
/** vérifications par IP sur 10 minutes : empêche d'essayer toutes les positions */
const VERIFICATIONS_MAX_PAR_IP = 40;
/** défis gardés en mémoire : au-delà de DEFIS_SEUIL, on ne garde que les DEFIS_GARDES plus récents */
const DEFIS_SEUIL = 3000;
const DEFIS_GARDES = 2000;
/** une réponse arrivée moins de 600 ms après l'affichage de l'image est trop rapide pour un humain */
const DELAI_HUMAIN_MS = 600;
const TRACE_TEXTE_MAX = 20000;
const PASS_TEXTE_MAX = 200;
/** les laissez-passer déjà utilisés sont oubliés une minute après leur expiration */
const MARGE_OUBLI_PASS = 60;

/** Dimensions de la pièce (pixels image) : boîte englobante, marge comprise ; `depassement` = place des tenons. */
export function taillePiece(): { largeur: number; hauteur: number; depassement: number } {
  const depassement = Math.ceil(RAYON_TENON * 1.45);
  let largeur = COTE_PIECE + depassement + 2 * MARGE_PIECE;
  largeur += largeur % 2; // pair : taille logique entière
  return { largeur, hauteur: largeur, depassement };
}

/** Distance signée au contour de la pièce (négative à l'intérieur). Repère : coin haut-gauche du carré. */
export function distance(x: number, y: number): number {
  const cote = COTE_PIECE;
  const decalageTenon = RAYON_TENON * 0.45;
  /* carré aux coins arrondis */
  const qx = Math.abs(x - cote / 2) - (cote / 2 - ARRONDI_COINS);
  const qy = Math.abs(y - cote / 2) - (cote / 2 - ARRONDI_COINS);
  const carre = Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2) + Math.min(Math.max(qx, qy), 0) - ARRONDI_COINS;
  const disque = (cx: number, cy: number): number => Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) - RAYON_TENON;
  let d = Math.min(carre, disque(cote / 2, -decalageTenon), disque(cote + decalageTenon, cote / 2)); // tenons en haut et à droite
  d = Math.max(d, -disque(cote / 2, cote + decalageTenon), -disque(-decalageTenon, cote / 2)); // creux en bas et à gauche
  return d;
}

const entre0Et255 = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Applique la luminosité puis le contraste (mêmes formules que la bibliothèque GD) sur des pixels RGB. */
function luminositeContraste(pixels: Buffer, luminosite: number, contraste: number): void {
  let facteur = (100 - contraste) / 100;
  facteur *= facteur;
  for (let i = 0; i < pixels.length; i++) {
    const v = entre0Et255(pixels[i] + luminosite);
    pixels[i] = Math.trunc(entre0Et255(((v / 255 - 0.5) * facteur + 0.5) * 255));
  }
}

/** Fabrique la photo trouée et la pièce, positions en pixels image. Renvoie [jpeg du fond, png de la pièce]. */
async function dessiner(photo: string, pieceX: number, pieceY: number, leurreX: number, leurreY: number): Promise<[Buffer, Buffer]> {
  const largeurImage = LARGEUR_LOGIQUE * PIXELS_PAR_UNITE;
  const hauteurImage = HAUTEUR_LOGIQUE * PIXELS_PAR_UNITE;
  let image = sharp(photo).resize(largeurImage, hauteurImage, { fit: "fill" }).removeAlpha();
  // Variations aléatoires : miroir, luminosité, contraste (une même photo ne donne jamais deux fois la même image)
  if (randomInt(0, 2) === 1) image = image.flop();
  const fond = await image.raw().toBuffer();
  luminositeContraste(fond, randomInt(-VARIATION_LUMINOSITE, VARIATION_LUMINOSITE + 1), randomInt(-VARIATION_CONTRASTE, VARIATION_CONTRASTE + 1));

  const { largeur, hauteur, depassement } = taillePiece();
  const piece = Buffer.alloc(largeur * hauteur * 4); // RGBA, transparent
  const origineX = MARGE_PIECE;
  const origineY = MARGE_PIECE + depassement; // coin haut-gauche du carré dans la boîte de la pièce
  /** opacité du bord (anticrénelage) : 1 à l'intérieur, 0 au-delà d'un demi-pixel du contour */
  const couverture = (d: number): number => Math.max(0, Math.min(1, 0.5 - d));
  for (let j = 0; j < hauteur; j++) {
    for (let i = 0; i < largeur; i++) {
      const d = distance(i - origineX + 0.5, j - origineY + 0.5);
      if (d > 2.5) continue;
      const opacite = couverture(d);
      if (opacite <= 0) continue;
      const source = ((pieceY + j) * largeurImage + (pieceX + i)) * 3;
      const [r, v, b] = [fond[source], fond[source + 1], fond[source + 2]];
      // Pièce : pixels de la photo + liseré clair sur 2,4 px à l'intérieur du bord
      const eclaircissement = d > -2.4 ? 0.7 * (1 - Math.max(0, -d) / 2.4) : 0;
      const cible = (j * largeur + i) * 4;
      piece[cible] = Math.round(r + (255 - r) * eclaircissement);
      piece[cible + 1] = Math.round(v + (255 - v) * eclaircissement);
      piece[cible + 2] = Math.round(b + (255 - b) * eclaircissement);
      piece[cible + 3] = Math.round((Math.round(127 * opacite) * 255) / 127); // opacité arrondie sur 127 niveaux, ramenée à 0–255
    }
  }
  // Trou : zone assombrie + liseré clair sur 1,8 px (dessiné après la copie de la pièce)
  const creuser = (x0: number, y0: number, { assombrissement, lisere }: { assombrissement: number; lisere: number }): void => {
    for (let j = 0; j < hauteur; j++) {
      for (let i = 0; i < largeur; i++) {
        const d = distance(i - origineX + 0.5, j - origineY + 0.5);
        if (d > 1.8) continue;
        const pixel = ((y0 + j) * largeurImage + (x0 + i)) * 3;
        const sombre = 1 - assombrissement * couverture(d);
        const clair = Math.abs(d) < 1.8 ? lisere * (1 - Math.abs(d) / 1.8) : 0;
        for (let canal = 0; canal < 3; canal++) {
          let valeur = fond[pixel + canal] * sombre;
          valeur += (255 - valeur) * clair;
          fond[pixel + canal] = Math.round(valeur);
        }
      }
    }
  };
  creuser(pieceX, pieceY, TROU);
  creuser(leurreX, leurreY, LEURRE); // leurre discret : gêne la détection automatique du trou

  const jpg = await sharp(fond, { raw: { width: largeurImage, height: hauteurImage, channels: 3 } }).jpeg({ quality: QUALITE_JPEG }).toBuffer();
  const png = await sharp(piece, { raw: { width: largeur, height: hauteur, channels: 4 } }).png({ compressionLevel: COMPRESSION_PNG }).toBuffer();
  return [jpg, png];
}

export type ReponseCaptcha = { statut: number; corps: Record<string, Valeur> };

const MSG_TROP = "Trop de tentatives. Patientez quelques minutes, ou écrivez-nous à info@pim-industrie.fr.";

/** Défi gardé sur le serveur (fichier d'état « captchas »), clé = identifiant envoyé au navigateur. */
interface DefiGarde {
  /** vraie place de la pièce (unités logiques) */
  x: number;
  y: number;
  /** création : secondes (expiration) et millisecondes (geste trop rapide) */
  cree: number;
  creeMs: number;
  essais: number;
  ip: string;
}

function lireDefiGarde(v: Valeur | undefined): DefiGarde | null {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return null;
  const { x, y, cree, creeMs, essais, ip } = v;
  if (typeof x !== "number" || typeof cree !== "number") return null;
  return { x, y: typeof y === "number" ? y : 0, cree, creeMs: typeof creeMs === "number" ? creeMs : 0, essais: typeof essais === "number" ? essais : 0, ip: typeof ip === "string" ? ip : "" };
}

/** GET ?captcha=1 : nouvelle image. */
export async function nouveau(ipKey: string): Promise<ReponseCaptcha> {
  const cfg = config();
  const reglages = cfg.captcha;
  const maintenantS = maintenant();
  const trop = await etat("limites", (d) => {
    const cle = "cap:" + ipKey;
    const recents = horodatages(d[cle]).filter((t) => t > maintenantS - DIX_MINUTES);
    if (recents.length >= reglages.limite10min) {
      d[cle] = recents;
      return true;
    }
    recents.push(maintenantS);
    d[cle] = recents;
    return false;
  });
  if (trop) return { statut: 429, corps: { ok: false, message: MSG_TROP } };

  const photos = (await readdir(cfg.dossierImages)).filter((f) => f.toLowerCase().endsWith(".jpg")).sort();
  if (!photos.length) throw new Error("aucune photo captcha");
  const photo = path.join(cfg.dossierImages, photos[randomInt(0, photos.length)]);

  const piece = taillePiece();
  const largeurPiece = Math.trunc(piece.largeur / PIXELS_PAR_UNITE);
  const hauteurPiece = Math.trunc(piece.hauteur / PIXELS_PAR_UNITE);
  const x = randomInt(largeurPiece + ECART_DEPUIS_LE_DEPART, LARGEUR_LOGIQUE - largeurPiece - MARGE_BORD_DROIT + 1);
  const y = randomInt(MARGE_BORD, HAUTEUR_LOGIQUE - hauteurPiece - MARGE_BORD + 1);
  let leurreX: number;
  let leurreY: number;
  do {
    // leurre : ailleurs, sans chevaucher la vraie place
    leurreX = randomInt(MARGE_BORD, LARGEUR_LOGIQUE - largeurPiece - MARGE_BORD + 1);
    leurreY = randomInt(MARGE_BORD, HAUTEUR_LOGIQUE - hauteurPiece - MARGE_BORD + 1);
  } while (Math.abs(leurreX - x) < largeurPiece + MARGE_BORD);

  const id = nonce(16);
  await etat("captchas", (d) => {
    for (const cle of Object.keys(d)) {
      const defi = lireDefiGarde(d[cle]);
      if (defi === null || defi.cree < maintenantS - reglages.dureeDefi) delete d[cle];
    }
    const cles = Object.keys(d);
    if (cles.length > DEFIS_SEUIL) cles.slice(0, cles.length - DEFIS_GARDES).forEach((cle) => delete d[cle]);
    const defi: DefiGarde = { x, y, cree: maintenantS, creeMs: Date.now(), essais: 0, ip: ipKey };
    d[id] = { ...defi };
  });

  const [jpg, png] = await dessiner(photo, x * PIXELS_PAR_UNITE, y * PIXELS_PAR_UNITE, leurreX * PIXELS_PAR_UNITE, leurreY * PIXELS_PAR_UNITE);
  return {
    statut: 200,
    corps: {
      ok: true,
      id,
      w: LARGEUR_LOGIQUE,
      h: HAUTEUR_LOGIQUE,
      pw: largeurPiece,
      ph: hauteurPiece,
      y,
      essais: reglages.essais,
      tolerance: reglages.tolerance,
      mode: "serveur",
      fond: "data:image/jpeg;base64," + jpg.toString("base64"),
      piece: "data:image/png;base64," + png.toString("base64"),
    },
  };
}

const estNumerique = (v: unknown): boolean =>
  (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?\s*$/.test(v));

const arrondiDixieme = (v: number): string => String(Math.sign(v) * Math.round(Math.abs(v) * 10) / 10 + 0);

/* Seuils de l'analyse du geste (temps en ms, positions en unités logiques) */
const GESTE = {
  pointsMin: 2,
  pointsMax: 600,
  /** la dernière position du geste doit être celle envoyée, à 1,5 près */
  ecartFinalMax: 1.5,
  dureeClavierMin: 250,
  pointsPointeurMin: 5,
  dureePointeurMin: 220,
  /** nombre minimal de positions différentes (au dixième près) : sinon la pièce n'a pas vraiment bougé */
  positionsDistinctesMin: 4,
  /** en dessous de ces écarts-types, intervalles ou vitesse trop réguliers : geste synthétique */
  ecartIntervallesMin: 0.35,
  ecartVitesseMin: 0.0008,
  mesuresPourRegularite: 6,
};

/** Analyse du geste. Renvoie '' si plausible, sinon la raison (journalisée, jamais montrée au visiteur). */
export function geste(trace: unknown[], mode: "clavier" | "pointeur", x: number): string {
  const n = trace.length;
  if (n < GESTE.pointsMin || n > GESTE.pointsMax) return "trace " + n + " points";
  const temps: number[] = [];
  const positions: number[] = [];
  for (const point of trace) {
    if (!Array.isArray(point) || point.length !== 2 || !estNumerique(point[0]) || !estNumerique(point[1])) return "trace illisible";
    temps.push(Number(point[0]));
    positions.push(Number(point[1]));
  }
  for (let i = 1; i < n; i++) if (temps[i] < temps[i - 1]) return "temps non croissant";
  const duree = temps[n - 1] - temps[0];
  if (Math.abs(positions[n - 1] - x) > GESTE.ecartFinalMax) return "position finale incoherente";
  if (mode === "clavier") return duree >= GESTE.dureeClavierMin ? "" : "clavier trop rapide";
  if (n < GESTE.pointsPointeurMin) return "trop peu de points";
  if (duree < GESTE.dureePointeurMin) return "geste trop rapide " + Math.trunc(duree) + "ms";
  if (new Set(positions.map(arrondiDixieme)).size < GESTE.positionsDistinctesMin) return "trajectoire figee";
  // Intervalles de temps parfaitement réguliers ou vitesse parfaitement constante : geste synthétique
  const intervalles: number[] = [];
  const vitesses: number[] = [];
  for (let i = 1; i < n; i++) {
    intervalles.push(temps[i] - temps[i - 1]);
    if (temps[i] > temps[i - 1]) vitesses.push((positions[i] - positions[i - 1]) / (temps[i] - temps[i - 1]));
  }
  const ecartType = (valeurs: number[]): number => {
    const moyenne = valeurs.reduce((s, e) => s + e, 0) / Math.max(1, valeurs.length);
    const somme = valeurs.reduce((acc, e) => acc + (e - moyenne) ** 2, 0);
    return Math.sqrt(somme / Math.max(1, valeurs.length));
  };
  if (intervalles.length >= GESTE.mesuresPourRegularite && ecartType(intervalles) < GESTE.ecartIntervallesMin) return "cadence parfaitement reguliere";
  if (vitesses.length >= GESTE.mesuresPourRegularite && ecartType(vitesses) < GESTE.ecartVitesseMin) return "vitesse parfaitement constante";
  return "";
}

type ResultatVerification = { etat: "expire" } | { etat: "ok" } | { etat: "epuise"; geste: string } | { etat: "rate"; restant: number; geste: string };

/** POST ?captcha=1 : vérification de la position (après contrôles de taille et d'origine faits par la route). */
export async function verifier(
  champs: { id: string; x: string; mode: string; trace: string },
  ipKey: string,
  noter: (niveau: string, msg: string) => Promise<void>,
): Promise<ReponseCaptcha> {
  const reglages = config().captcha;
  const mode = champs.mode === "clavier" ? "clavier" : "pointeur";
  let trace: unknown = null;
  try {
    trace = JSON.parse(champs.trace);
  } catch {
    trace = null;
  }
  const points: unknown[] | null = Array.isArray(trace) ? trace : typeof trace === "object" && trace !== null ? Object.values(trace) : null;
  if (!/^[A-Za-z0-9_-]{22}$/.test(champs.id) || !estNumerique(champs.x) || points === null || champs.trace.length > TRACE_TEXTE_MAX) {
    await noter("refus", "captcha : requete invalide");
    return { statut: 400, corps: { ok: false, nouveau: true, message: "La vérification a expiré. Une nouvelle image est chargée." } };
  }
  const x = Number(champs.x);
  const maintenantS = maintenant();
  const maintenantMs = Date.now();
  const trop = await etat("limites", (d) => {
    const cle = "capv:" + ipKey;
    const recents = horodatages(d[cle]).filter((t) => t > maintenantS - DIX_MINUTES);
    recents.push(maintenantS);
    d[cle] = recents;
    return recents.length > VERIFICATIONS_MAX_PAR_IP;
  });
  if (trop) {
    await noter("limite", "captcha : trop de verifications");
    return { statut: 429, corps: { ok: false, nouveau: true, message: MSG_TROP } };
  }
  const anomalieDuGeste = geste(points, mode, x);
  const resultat = await etat("captchas", (d: Etat): ResultatVerification => {
    const defi = lireDefiGarde(d[champs.id]);
    if (defi === null || defi.cree < maintenantS - reglages.dureeDefi) {
      delete d[champs.id];
      return { etat: "expire" };
    }
    const anomalie = maintenantMs - defi.creeMs < DELAI_HUMAIN_MS ? anomalieDuGeste || "resolu trop vite" : anomalieDuGeste;
    if (anomalie === "" && Math.abs(x - defi.x) <= reglages.tolerance) {
      delete d[champs.id];
      return { etat: "ok" };
    }
    const essais = defi.essais + 1;
    if (essais >= reglages.essais) {
      delete d[champs.id];
      return { etat: "epuise", geste: anomalie };
    }
    d[champs.id] = { ...defi, essais };
    return { etat: "rate", restant: reglages.essais - essais, geste: anomalie };
  });
  if (resultat.etat === "ok") {
    const horodatage = String(maintenantS);
    const alea = nonce(18);
    const pass = horodatage + "." + alea + "." + (await signer("captcha-pass|" + horodatage + "|" + alea));
    return { statut: 200, corps: { ok: true, pass, message: "Vérification réussie." } };
  }
  if (resultat.etat !== "expire" && resultat.geste) await noter("spam", "captcha : geste suspect (" + resultat.geste + ")");
  if (resultat.etat === "expire") return { statut: 200, corps: { ok: false, nouveau: true, message: "L’image a expiré. Une nouvelle image est chargée." } };
  if (resultat.etat === "epuise") {
    await noter("refus", "captcha : essais epuises");
    return { statut: 200, corps: { ok: false, nouveau: true, message: "Ce n’est pas tout à fait ça. Voici une nouvelle image." } };
  }
  const restant = resultat.restant;
  return {
    statut: 200,
    corps: { ok: false, restant, message: "Pas tout à fait : ajustez la pièce. " + restant + (restant > 1 ? " essais restants." : " essai restant.") },
  };
}

/** Laissez-passer reçu avec le formulaire : forme et signature valides, non expiré. Renvoie son aléa ou null. */
export async function passValide(pass: string | undefined): Promise<string | null> {
  const reglages = config().captcha;
  if (typeof pass !== "string" || pass.length > PASS_TEXTE_MAX) return null;
  const [horodatage, alea, signature] = pass.split(".");
  if (pass.split(".").length !== 3 || !/^[0-9]+$/.test(horodatage) || !/^[A-Za-z0-9_-]{24}$/.test(alea)) return null;
  if (!egal(await signer("captcha-pass|" + horodatage + "|" + alea), signature)) return null;
  const age = maintenant() - Number.parseInt(horodatage, 10);
  if (age < 0 || age > reglages.dureePass) return null;
  return alea;
}

/** Consomme le laissez-passer (usage unique). Renvoie false s'il a déjà servi. */
export function passConsommer(alea: string): Promise<boolean> {
  const reglages = config().captcha;
  const maintenantS = maintenant();
  return etat("captcha-passes", (d) => {
    for (const cle of Object.keys(d)) {
      const utilise = d[cle];
      if (typeof utilise !== "number" || !Number.isInteger(utilise) || utilise < maintenantS - reglages.dureePass - MARGE_OUBLI_PASS) delete d[cle];
    }
    const cle = createHash("sha256").update(alea).digest("hex");
    if (cle in d) return false;
    d[cle] = maintenantS;
    return true;
  });
}
