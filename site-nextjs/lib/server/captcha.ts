/* Captcha « puzzle » auto-hébergé : aucune dépendance externe, aucun cookie supplémentaire.
   Le serveur choisit une photo de l'atelier (private/captcha-images), y découpe une pièce à une position aléatoire (sharp),
   et n'envoie au navigateur que la photo trouée et la pièce. La position horizontale reste sur le serveur. Le visiteur fait
   glisser la pièce ; le serveur vérifie la position (± tolérance), le nombre d'essais et le geste (durée, trajectoire),
   puis délivre un « laissez-passer » signé, à usage unique, exigé pour l'envoi. */
import "server-only";
import { randomInt, createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { config } from "./config";
import { etat, horodatages, type Etat, type Valeur } from "./store";
import { egal, maintenant, nonce, signer } from "./securite";

const W = 640; // largeur logique du puzzle (coordonnées échangées avec le navigateur)
const H = 300; // hauteur logique
const K = 2; // résolution des images : 2 pixels par unité logique (netteté sur écrans haute densité)
const S = 92; // côté du carré de la pièce, en pixels image
const R = 17; // rayon des tenons / mortaises, en pixels image
const P = 6; // marge autour de la pièce (contour, anticrénelage), en pixels image

/** Dimensions de la pièce (pixels image) : boîte englobante, marge comprise. */
export function taillePiece(): { pw: number; ph: number; ext: number } {
  const ext = Math.ceil(R * 1.45);
  let w = S + ext + 2 * P;
  w += w % 2; // pair : taille logique entière
  return { pw: w, ph: w, ext };
}

/** Distance signée au contour de la pièce (négative à l'intérieur). Repère : coin haut-gauche du carré. */
export function distance(x: number, y: number): number {
  const s = S;
  const r = R;
  const o = r * 0.45;
  const arrondi = 6.0;
  const qx = Math.abs(x - s / 2) - (s / 2 - arrondi);
  const qy = Math.abs(y - s / 2) - (s / 2 - arrondi);
  const boite = Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2) + Math.min(Math.max(qx, qy), 0) - arrondi;
  const cercle = (cx: number, cy: number): number => Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) - r;
  let d = Math.min(boite, cercle(s / 2, -o), cercle(s + o, s / 2)); // tenons en haut et à droite
  d = Math.max(d, -cercle(s / 2, s + o), -cercle(-o, s / 2)); // mortaises en bas et à gauche
  return d;
}

const borne255 = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Applique la luminosité puis le contraste (même formules que la bibliothèque GD) sur des pixels RGB. */
function luminositeContraste(px: Buffer, luminosite: number, contraste: number): void {
  let c = (100 - contraste) / 100;
  c *= c;
  for (let i = 0; i < px.length; i++) {
    const v = borne255(px[i] + luminosite);
    px[i] = Math.trunc(borne255(((v / 255 - 0.5) * c + 0.5) * 255));
  }
}

/** Fabrique la photo trouée et la pièce. Renvoie [jpeg fond, png pièce]. */
async function dessiner(photo: string, bx: number, by: number, leurreX: number, leurreY: number): Promise<[Buffer, Buffer]> {
  const largeur = W * K;
  const hauteur = H * K;
  let image = sharp(photo).resize(largeur, hauteur, { fit: "fill" }).removeAlpha();
  // Variations aléatoires : miroir, luminosité, contraste (une même photo ne donne jamais deux fois la même image)
  if (randomInt(0, 2) === 1) image = image.flop();
  const fond = await image.raw().toBuffer();
  luminositeContraste(fond, randomInt(-10, 11), randomInt(-6, 7));

  const { pw, ph, ext } = taillePiece();
  const piece = Buffer.alloc(pw * ph * 4); // transparent
  const ox = P;
  const oy = P + ext; // origine du carré dans la boîte de la pièce
  for (let j = 0; j < ph; j++) {
    for (let i = 0; i < pw; i++) {
      const d = distance(i - ox + 0.5, j - oy + 0.5);
      const a = Math.max(0, Math.min(1, 0.5 - d));
      if (d > 2.5) continue;
      const k = ((by + j) * largeur + (bx + i)) * 3;
      const r = fond[k];
      const g = fond[k + 1];
      const b = fond[k + 2];
      // Pièce : pixels de la photo + liseré clair à l'intérieur du bord
      if (a > 0) {
        const l = d > -2.4 ? 0.7 * (1 - Math.max(0, -d) / 2.4) : 0;
        const q = (j * pw + i) * 4;
        piece[q] = Math.round(r + (255 - r) * l);
        piece[q + 1] = Math.round(g + (255 - g) * l);
        piece[q + 2] = Math.round(b + (255 - b) * l);
        piece[q + 3] = Math.round((Math.round(127 * a) * 255) / 127); // opacité arrondie sur 127 niveaux, ramenée à 0–255
      }
    }
  }
  // Trou : zone assombrie + liseré clair (dessiné après la copie de la pièce)
  const trou = (x0: number, y0: number, sombre: number, lisere: number): void => {
    for (let j = 0; j < ph; j++) {
      for (let i = 0; i < pw; i++) {
        const d = distance(i - ox + 0.5, j - oy + 0.5);
        if (d > 1.8) continue;
        const a = Math.max(0, Math.min(1, 0.5 - d));
        const k = ((y0 + j) * largeur + (x0 + i)) * 3;
        const f = 1 - sombre * a;
        const l = Math.abs(d) < 1.8 ? lisere * (1 - Math.abs(d) / 1.8) : 0;
        for (let c = 0; c < 3; c++) {
          let v = fond[k + c] * f;
          v += (255 - v) * l;
          fond[k + c] = Math.round(v);
        }
      }
    }
  };
  trou(bx, by, 0.58, 0.55);
  trou(leurreX, leurreY, 0.16, 0.12); // leurre discret (gêne la détection automatique du trou)

  const jpg = await sharp(fond, { raw: { width: largeur, height: hauteur, channels: 3 } }).jpeg({ quality: 82 }).toBuffer();
  const png = await sharp(piece, { raw: { width: pw, height: ph, channels: 4 } }).png({ compressionLevel: 6 }).toBuffer();
  return [jpg, png];
}

export type ReponseCaptcha = { statut: number; corps: Record<string, Valeur> };

const MSG_TROP = "Trop de tentatives. Patientez quelques minutes, ou écrivez-nous à info@pim-industrie.fr.";

/** GET ?captcha=1 : nouvelle image. */
export async function nouveau(ipKey: string): Promise<ReponseCaptcha> {
  const cfg = config();
  const reg = cfg.captcha;
  const t = maintenant();
  const trop = await etat("limites", (d) => {
    const cle = "cap:" + ipKey;
    const liste = horodatages(d[cle]).filter((x) => x > t - 600);
    if (liste.length >= reg.limite10min) {
      d[cle] = liste;
      return true;
    }
    liste.push(t);
    d[cle] = liste;
    return false;
  });
  if (trop) return { statut: 429, corps: { ok: false, message: MSG_TROP } };

  const photos = (await readdir(cfg.dossierImages)).filter((f) => f.toLowerCase().endsWith(".jpg")).sort();
  if (!photos.length) throw new Error("aucune photo captcha");
  const photo = path.join(cfg.dossierImages, photos[randomInt(0, photos.length)]);

  const { pw, ph } = taillePiece();
  const pwL = Math.trunc(pw / K);
  const phL = Math.trunc(ph / K);
  const x = randomInt(pwL + 40, W - pwL - 12 + 1); // jamais près du départ du curseur
  const y = randomInt(10, H - phL - 10 + 1);
  let lx: number;
  let ly: number;
  do {
    // leurre : ailleurs, sans chevaucher la vraie place
    lx = randomInt(10, W - pwL - 10 + 1);
    ly = randomInt(10, H - phL - 10 + 1);
  } while (Math.abs(lx - x) < pwL + 10);

  const id = nonce(16);
  await etat("captchas", (d) => {
    for (const k of Object.keys(d)) {
      const v = d[k];
      const tv = typeof v === "object" && v !== null && !Array.isArray(v) ? v.t : null;
      if (typeof tv !== "number" || tv < t - reg.dureeDefi) delete d[k];
    }
    const cles = Object.keys(d);
    if (cles.length > 3000) cles.slice(0, cles.length - 2000).forEach((k) => delete d[k]);
    d[id] = { x, y, t, m: Date.now(), e: 0, ip: ipKey };
  });

  const [jpg, png] = await dessiner(photo, x * K, y * K, lx * K, ly * K);
  return {
    statut: 200,
    corps: {
      ok: true,
      id,
      w: W,
      h: H,
      pw: pwL,
      ph: phL,
      y,
      essais: reg.essais,
      tolerance: reg.tolerance,
      mode: "serveur",
      fond: "data:image/jpeg;base64," + jpg.toString("base64"),
      piece: "data:image/png;base64," + png.toString("base64"),
    },
  };
}

const estNumerique = (v: unknown): boolean =>
  (typeof v === "number" && Number.isFinite(v)) || (typeof v === "string" && /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?\s*$/.test(v));

const arrondi1 = (v: number): string => String(Math.sign(v) * Math.round(Math.abs(v) * 10) / 10 + 0);

/** Analyse du geste. Renvoie '' si plausible, sinon la raison (journalisée, jamais montrée au visiteur). */
export function geste(trace: unknown[], mode: "clavier" | "pointeur", x: number): string {
  const n = trace.length;
  if (n < 2 || n > 600) return "trace " + n + " points";
  const t: number[] = [];
  const xs: number[] = [];
  for (const p of trace) {
    if (!Array.isArray(p) || p.length !== 2 || !estNumerique(p[0]) || !estNumerique(p[1])) return "trace illisible";
    t.push(Number(p[0]));
    xs.push(Number(p[1]));
  }
  for (let i = 1; i < n; i++) if (t[i] < t[i - 1]) return "temps non croissant";
  const duree = t[n - 1] - t[0];
  if (Math.abs(xs[n - 1] - x) > 1.5) return "position finale incoherente";
  if (mode === "clavier") return duree >= 250 ? "" : "clavier trop rapide";
  if (n < 5) return "trop peu de points";
  if (duree < 220) return "geste trop rapide " + Math.trunc(duree) + "ms";
  if (new Set(xs.map(arrondi1)).size < 4) return "trajectoire figee";
  // Intervalles de temps parfaitement réguliers ou vitesse parfaitement constante : geste synthétique
  const dt: number[] = [];
  const v: number[] = [];
  for (let i = 1; i < n; i++) {
    dt.push(t[i] - t[i - 1]);
    if (t[i] > t[i - 1]) v.push((xs[i] - xs[i - 1]) / (t[i] - t[i - 1]));
  }
  const ecart = (a: number[]): number => {
    const m = a.reduce((s, e) => s + e, 0) / Math.max(1, a.length);
    const s = a.reduce((acc, e) => acc + (e - m) ** 2, 0);
    return Math.sqrt(s / Math.max(1, a.length));
  };
  if (dt.length >= 6 && ecart(dt) < 0.35) return "cadence parfaitement reguliere";
  if (v.length >= 6 && ecart(v) < 0.0008) return "vitesse parfaitement constante";
  return "";
}

type EtatVerif = { etat: "expire" } | { etat: "ok" } | { etat: "epuise"; geste: string } | { etat: "rate"; restant: number; geste: string };

/** POST ?captcha=1 : vérification de la position (après contrôles de taille et d'origine faits par la route). */
export async function verifier(
  champs: { id: string; x: string; mode: string; trace: string },
  ipKey: string,
  noter: (niveau: string, msg: string) => Promise<void>,
): Promise<ReponseCaptcha> {
  const reg = config().captcha;
  const mode = champs.mode === "clavier" ? "clavier" : "pointeur";
  let trace: unknown = null;
  try {
    trace = JSON.parse(champs.trace);
  } catch {
    trace = null;
  }
  const liste: unknown[] | null = Array.isArray(trace)
    ? trace
    : typeof trace === "object" && trace !== null
      ? Object.values(trace)
      : null;
  if (!/^[A-Za-z0-9_-]{22}$/.test(champs.id) || !estNumerique(champs.x) || liste === null || champs.trace.length > 20000) {
    await noter("refus", "captcha : requete invalide");
    return { statut: 400, corps: { ok: false, nouveau: true, message: "La vérification a expiré. Une nouvelle image est chargée." } };
  }
  const x = Number(champs.x);
  const t = maintenant();
  const msNow = Date.now();
  // Limite de vérifications par IP (40 sur 10 minutes) : empêche d'essayer toutes les positions
  const trop = await etat("limites", (d) => {
    const cle = "capv:" + ipKey;
    const l = horodatages(d[cle]).filter((v) => v > t - 600);
    l.push(t);
    d[cle] = l;
    return l.length > 40;
  });
  if (trop) {
    await noter("limite", "captcha : trop de verifications");
    return { statut: 429, corps: { ok: false, nouveau: true, message: MSG_TROP } };
  }
  const g0 = geste(liste, mode, x);
  const res = await etat("captchas", (d: Etat): EtatVerif => {
    const c = d[champs.id];
    if (typeof c !== "object" || c === null || Array.isArray(c) || typeof c.t !== "number" || c.t < t - reg.dureeDefi) {
      delete d[champs.id];
      return { etat: "expire" };
    }
    const cx = typeof c.x === "number" ? c.x : Number.NaN;
    const m = typeof c.m === "number" ? c.m : 0;
    const g = msNow - m < 600 ? g0 || "resolu trop vite" : g0;
    const bon = g === "" && Math.abs(x - cx) <= reg.tolerance;
    if (bon) {
      delete d[champs.id];
      return { etat: "ok" };
    }
    const e = (typeof c.e === "number" ? c.e : 0) + 1;
    if (e >= reg.essais) {
      delete d[champs.id];
      return { etat: "epuise", geste: g };
    }
    d[champs.id] = { ...c, e };
    return { etat: "rate", restant: reg.essais - e, geste: g };
  });
  if (res.etat === "ok") {
    const ts = String(t);
    const n = nonce(18);
    const pass = ts + "." + n + "." + (await signer("captcha-pass|" + ts + "|" + n));
    return { statut: 200, corps: { ok: true, pass, message: "Vérification réussie." } };
  }
  if (res.etat !== "expire" && res.geste) await noter("spam", "captcha : geste suspect (" + res.geste + ")");
  if (res.etat === "expire") return { statut: 200, corps: { ok: false, nouveau: true, message: "L’image a expiré. Une nouvelle image est chargée." } };
  if (res.etat === "epuise") {
    await noter("refus", "captcha : essais epuises");
    return { statut: 200, corps: { ok: false, nouveau: true, message: "Ce n’est pas tout à fait ça. Voici une nouvelle image." } };
  }
  const r = res.restant;
  return {
    statut: 200,
    corps: { ok: false, restant: r, message: "Pas tout à fait : ajustez la pièce. " + r + (r > 1 ? " essais restants." : " essai restant.") },
  };
}

/** Laissez-passer reçu avec le formulaire : forme et signature valides, non expiré. Renvoie son nonce ou null. */
export async function passValide(pass: string | undefined): Promise<string | null> {
  const reg = config().captcha;
  if (typeof pass !== "string" || pass.length > 200) return null;
  const p = pass.split(".");
  if (p.length !== 3 || !/^[0-9]+$/.test(p[0]) || !/^[A-Za-z0-9_-]{24}$/.test(p[1])) return null;
  if (!egal(await signer("captcha-pass|" + p[0] + "|" + p[1]), p[2])) return null;
  const age = maintenant() - Number.parseInt(p[0], 10);
  if (age < 0 || age > reg.dureePass) return null;
  return p[1];
}

/** Consomme le laissez-passer (usage unique). Renvoie false s'il a déjà servi. */
export function passConsommer(n: string): Promise<boolean> {
  const reg = config().captcha;
  const t = maintenant();
  return etat("captcha-passes", (d) => {
    for (const k of Object.keys(d)) {
      const v = d[k];
      if (typeof v !== "number" || !Number.isInteger(v) || v < t - reg.dureePass - 60) delete d[k];
    }
    const k = createHash("sha256").update(n).digest("hex");
    if (k in d) return false;
    d[k] = t;
    return true;
  });
}
