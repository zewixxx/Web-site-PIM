/* Catalogue de toutes les pages du site (pages codées et pages créées dans l'administration) : alimente les listes
   automatiques de pages, les sélecteurs de lien de l'éditeur, le plan du site et le sitemap. */
import "server-only";
import type { InfoPage } from "@/components/blocs/RenduBloc";
import manifesteBrut from "@/lib/contenu/manifeste.json";
import { cleImage, imageEffective, ROUTE_IMAGES } from "@/lib/contenu/images";
import { imageValide } from "@/lib/contenu/liens";
import { ROUTE_REGLAGES, type Contenu, type Manifeste } from "@/lib/contenu/types";
import { imagesDeDonnees } from "@/lib/contenu/valide";

const manifeste = manifesteBrut as unknown as Manifeste;

const PAGES_ACCUEIL_RUBRIQUE = new Set(["/pages/industrie/industrie", "/pages/luxe/luxe"]);
const GROUPES_PRODUIT = new Set(["Industrie", "Industrie · Claviers", "Luxe & PLV"]);

/** Fiches produit codées (industrie, claviers, luxe), hors pages d'accueil de rubrique. */
export function estProduitCode(route: string): boolean {
  const page = manifeste[route];
  return page !== undefined && !PAGES_ACCUEIL_RUBRIQUE.has(route) && GROUPES_PRODUIT.has(page.groupe);
}

export function catalogue(contenu: Contenu): InfoPage[] {
  const liste: InfoPage[] = [];
  for (const [route, page] of Object.entries(manifeste)) {
    const modif = contenu.pages[route];
    const premiere = page.images[0];
    const media = premiere !== undefined ? imageEffective(modif?.images?.[premiere.k], contenu.pages[ROUTE_IMAGES]?.images?.[cleImage(premiere)]).modif : undefined;
    const image = media?.masquee === true ? null : media?.media !== undefined ? `/media/${media.media}.webp` : (media?.src ?? premiere?.src ?? null);
    liste.push({
      route,
      libelle: page.libelle,
      groupe: page.groupe,
      description: modif?.seo?.description ?? page.seo?.description ?? "",
      image: image !== null && imageValide(image) !== "" ? image : null,
      produit: estProduitCode(route),
      creee: false,
      masquee: modif?.masquee === true,
    });
  }
  for (const [route, page] of Object.entries(contenu.pages)) {
    if (route === ROUTE_REGLAGES || page.creee === undefined) continue;
    const c = page.creee;
    const premiereImage = (page.ajouts ?? []).flatMap((b) => imagesDeDonnees(b.donnees))[0];
    liste.push({
      route,
      libelle: c.titre,
      groupe: c.groupe,
      description: page.seo?.description ?? c.resume ?? "",
      image: c.image ?? premiereImage ?? null,
      produit: c.modele === "produit",
      creee: true,
      masquee: page.masquee === true,
    });
  }
  return liste;
}

/** Catégories existantes (pages codées et créées), pour les menus de choix. */
export function groupesDe(pages: readonly InfoPage[]): string[] {
  return [...new Set(pages.map((p) => p.groupe).filter((g) => g !== ""))].sort((a, b) => a.localeCompare(b, "fr"));
}
