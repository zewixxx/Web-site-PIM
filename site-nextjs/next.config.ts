import type { NextConfig } from "next";

/* En-têtes de sécurité du site public. */
const enTetesSite = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com; upgrade-insecure-requests" }]
    : []),
];

const nextConfig: NextConfig = {
  output: "standalone",
  /* NEXT_DIST_DIR : dossier de build alternatif (essais en parallèle d'un serveur déjà lancé) ; par défaut « .next » */
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  reactStrictMode: true,
  /* Les adresses terminées par « / » sont traitées dans proxy.ts (une seule 301 vers l'adresse sans « / »),
     au lieu de la redirection 308 automatique de Next.js qui ajouterait une étape. */
  skipTrailingSlashRedirect: true,
  /* Les photos du captcha sont lues sur le disque par la route du formulaire : on les embarque dans le build autonome. */
  outputFileTracingIncludes: {
    /* + sharp (découpe de la pièce du puzzle) : même précaution que pour l'administration ci-dessous. */
    "/contact-envoi.php": ["./private/captcha-images/**/*", "./node_modules/@img/**/*"],
    /* sharp (images de l'administration) : le build autonome ne copie pas toujours les bibliothèques natives libvips. */
    "/admin/api/image": ["./node_modules/@img/**/*"],
    "/admin/api/media": ["./node_modules/@img/**/*"],
    "/admin/api/services": ["./node_modules/@img/**/*"],
  },
  async headers() {
    return [
      /* Toutes les pages sauf l'API du formulaire, qui pose ses propres en-têtes (plus stricts), comme contact-envoi.php */
      { source: "/((?!contact-envoi\\.php).*)", headers: enTetesSite },
      /* Administration : jamais en cache, jamais indexée */
      {
        source: "/admin/:chemin*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      /* Cache navigateur (mod_expires) : images 6 mois, favicon 1 an, autres fichiers 1 semaine */
      { source: "/img/:chemin*", headers: [{ key: "Cache-Control", value: "public, max-age=15552000" }] },
      { source: "/favicon.ico", headers: [{ key: "Cache-Control", value: "public, max-age=31536000" }] },
      { source: "/robots.txt", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/sitemap.xml", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
    ];
  },
};

export default nextConfig;
