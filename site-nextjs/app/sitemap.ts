/* /sitemap.xml : les pages indexables (celles dont la balise robots commence par « index »), avec leur date de dernière
   publication depuis l'administration. Les pages légales et les pages de confirmation du formulaire n'y figurent pas.
   Les pages et produits créés dans l'administration y figurent dès leur publication (sauf s'ils sont réglés sur « noindex »). */
import type { MetadataRoute } from "next";
import manifesteBrut from "@/lib/contenu/manifeste.json";
import type { Manifeste } from "@/lib/contenu/types";
import { SITE } from "@/lib/site";
import { lireContenu } from "@/lib/server/contenu-lecture";

export const dynamic = "force-dynamic";

const manifeste = manifesteBrut as unknown as Manifeste;

/** Date de la version d'origine du site, utilisée tant qu'une page n'a pas été republiée. */
const DATE_ORIGINE = "2026-11-23";

const PRIORITES: Record<string, number> = {
  "/": 1,
  "/pages/industrie/industrie": 0.9,
  "/pages/luxe/luxe": 0.9,
  "/pages/industrie/claviers/clavier-membrane": 0.9,
  "/pages/contact/contact": 0.9,
  "/pages/legal/plan-du-site": 0.2,
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publie = await lireContenu("publie");
  const dates = publie.dates ?? {};
  const piedDePage = dates._reglages ?? DATE_ORIGINE;
  const codees = Object.entries(manifeste)
    .filter(([route, page]) => page.seo?.robots.startsWith("index") === true && publie.pages[route]?.masquee !== true)
    .map(([route]) => {
      const publication = dates[route] ?? DATE_ORIGINE;
      return {
        url: route === "/" ? SITE + "/" : SITE + route,
        lastModified: new Date(publication > piedDePage ? publication : piedDePage),
        priority: PRIORITES[route] ?? 0.7,
      };
    });
  const creees = Object.entries(publie.pages)
    .filter(([route, page]) => page.creee !== undefined && page.creee.noindex !== true && page.masquee !== true && !Object.hasOwn(manifeste, route))
    .map(([route, page]) => ({
      url: SITE + route,
      lastModified: new Date(dates[route] ?? page.creee?.cree ?? DATE_ORIGINE),
      priority: page.creee?.modele === "produit" ? 0.7 : 0.6,
    }));
  return [...codees, ...creees];
}
