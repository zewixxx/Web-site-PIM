/* Adresses, liens et images : règles de validation partagées entre l'administration (navigateur) et le serveur.
   Un lien ou une image qui ne respecte pas ces règles est refusé : rien d'autre qu'une adresse du site, une adresse
   http(s), mailto: ou tel: ne peut se retrouver dans un href. */

const CONTROLE = /[\u0000-\u001F\u007F\s]/;

/** Adresse de lien acceptée : page du site (/…), ancre (#…), http(s)://, mailto:, tel:. Renvoie "" sinon. */
/** longueur maximale d'une adresse de lien (caractères) */
const LIEN_LONGUEUR_MAX = 500;

export function lienValide(valeur: unknown): string {
  if (typeof valeur !== "string") return "";
  const href = valeur.trim();
  if (href === "" || href.length > LIEN_LONGUEUR_MAX || CONTROLE.test(href)) return "";
  if (href.startsWith("/")) return href.startsWith("//") || href.includes("\\") ? "" : href;
  if (href.startsWith("#")) return /^#[A-Za-z0-9_\-:.]*$/.test(href) ? href : "";
  if (/^https?:\/\/[^/?#\s]+/i.test(href)) {
    try {
      const adresse = new URL(href);
      return adresse.protocol === "http:" || adresse.protocol === "https:" ? href : "";
    } catch {
      return "";
    }
  }
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(href)) return href;
  if (/^tel:\+?[0-9 .()-]{3,25}$/i.test(href)) return href;
  return "";
}

export const estLienExterne = (href: string): boolean => /^https?:\/\//i.test(href);

const IMAGE_MEDIA = /^\/media\/[a-f0-9]{24}\.webp$/;
/* un sous-dossier d'images du site est accepté (creations, logos) */
const IMAGE_SITE = /^\/img\/(?:creations\/|logos\/)?[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.(webp|jpe?g|png|svg|gif)$/i;

/** Source d'image acceptée : image envoyée (/media/<id>.webp) ou image du site (/img/…). Renvoie "" sinon. */
export function imageValide(valeur: unknown): string {
  if (typeof valeur !== "string") return "";
  const src = valeur.trim();
  return IMAGE_MEDIA.test(src) || (IMAGE_SITE.test(src) && !src.includes("..")) ? src : "";
}

/** Identifiant d'une image envoyée, ou null pour une image du site. */
export function idMedia(src: string): string | null {
  const m = /^\/media\/([a-f0-9]{24})\.webp$/.exec(src);
  return m === null ? null : m[1];
}

/** Version 800 px d'une image envoyée (les images du site ont leurs propres versions). */
export function srcSet800(src: string): string | undefined {
  const id = idMedia(src);
  return id === null ? undefined : `/media/${id}-800.webp 800w, /media/${id}.webp 2560w`;
}

/* ---------- adresses des pages créées ---------- */

const PREMIERS_SEGMENTS_RESERVES = new Set(["admin", "api", "media", "img", "_next", "contact-envoi.php", "sitemap.xml", "robots.txt", "favicon.ico", "page-retiree"]);

/** « Clavier à coupelles » -> « clavier-a-coupelles » */
export function slugDe(titre: string): string {
  return titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** Adresse d'une page créée : « /mon-produit » ou « /rubrique/mon-produit », sans espace ni majuscule. Renvoie "" si refusée. */
export function routeCreeeValide(valeur: unknown): string {
  if (typeof valeur !== "string") return "";
  const route = valeur.trim().replace(/\/+$/, "");
  if (!/^\/[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*){0,3}$/.test(route) || route.length > 120) return "";
  const premier = route.split("/")[1];
  return PREMIERS_SEGMENTS_RESERVES.has(premier) ? "" : route;
}

/** Remplace une adresse de page (et ses ancres) partout dans une structure JSON. */
export function renommerRoute<T>(valeur: T, ancienne: string, nouvelle: string): T {
  if (typeof valeur === "string") {
    if (valeur === ancienne) return nouvelle as T;
    if (valeur.startsWith(ancienne + "#") || valeur.startsWith(ancienne + "?")) return (nouvelle + valeur.slice(ancienne.length)) as T;
    return valeur;
  }
  if (Array.isArray(valeur)) return valeur.map((v) => renommerRoute(v, ancienne, nouvelle)) as T;
  if (valeur !== null && typeof valeur === "object") {
    const sortie: Record<string, unknown> = {};
    for (const [cle, v] of Object.entries(valeur)) sortie[cle] = renommerRoute(v, ancienne, nouvelle);
    return sortie as T;
  }
  return valeur;
}

/** Nombre de fois où une adresse de page apparaît comme lien dans une structure JSON. */
export function compterLiens(valeur: unknown, route: string): number {
  if (typeof valeur === "string") return valeur === route || valeur.startsWith(route + "#") || valeur.startsWith(route + "?") ? 1 : 0;
  if (Array.isArray(valeur)) return valeur.reduce<number>((n, v) => n + compterLiens(v, route), 0);
  if (valeur !== null && typeof valeur === "object") return Object.values(valeur).reduce<number>((n, v) => n + compterLiens(v, route), 0);
  return 0;
}

/** Adresse d'intégration d'une vidéo YouTube ou Vimeo, ou "" (aucun autre site n'est accepté). */
export function videoIntegrable(valeur: unknown): string {
  if (typeof valeur !== "string") return "";
  let adresse: URL;
  try {
    adresse = new URL(valeur.trim());
  } catch {
    return "";
  }
  if (adresse.protocol !== "https:") return "";
  const hote = adresse.hostname.replace(/^www\./, "");
  /** identifiant YouTube de la vidéo (6 à 20 caractères) */
  let id = "";
  if (hote === "youtu.be") id = adresse.pathname.slice(1).split("/")[0];
  else if (hote === "youtube.com" || hote === "m.youtube.com" || hote === "youtube-nocookie.com") {
    id = adresse.pathname === "/watch" ? (adresse.searchParams.get("v") ?? "") : (/^\/(embed|shorts|live)\/([\w-]{6,20})/.exec(adresse.pathname)?.[2] ?? "");
    if (/^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    return "";
  }
  if (id !== "") return /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : "";
  if (hote === "vimeo.com" || hote === "player.vimeo.com") {
    const vimeo = /\/(?:video\/)?(\d{5,12})(?:$|\/)/.exec(adresse.pathname);
    if (vimeo !== null) return `https://player.vimeo.com/video/${vimeo[1]}?dnt=1`;
  }
  return "";
}
