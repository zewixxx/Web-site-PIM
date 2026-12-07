/* Description des pages éditables : pages codées (manifeste généré) et pages créées dans l'administration. */
import "server-only";
import { cleImage, ROUTE_IMAGES } from "@/lib/contenu/images";
import { tuilesDomaines } from "@/lib/contenu/tuiles-domaines";
import manifesteBrut from "@/lib/contenu/manifeste.json";
import { ROUTE_REGLAGES, type Contenu, type Manifeste, type PageManifeste } from "@/lib/contenu/types";

export const manifeste = manifesteBrut as unknown as Manifeste;

/** Les tuiles « produits adaptés » sont dessinées hors du fichier de la page : leurs photos et textes
    doivent quand même être modifiables dans l’éditeur. */
export function manifesteEditeur(route: string): PageManifeste | undefined {
  if (!Object.hasOwn(manifeste, route)) return undefined;
  const page = manifeste[route];
  const tuiles = tuilesDomaines[route];
  if (tuiles === undefined) return page;
  const textes = [...page.textes];
  const images = [...page.images];
  const clesT = new Set(textes.map((t) => t.k));
  const clesI = new Set(images.map((i) => i.k));
  const bloc = page.blocs.some((b) => b.id === "b4") ? "b4" : (page.blocs[0]?.id ?? "_");
  for (const tuile of tuiles) {
    if (!clesI.has(tuile.image.k)) {
      images.push({ k: tuile.image.k, bloc, src: tuile.image.src, alt: tuile.image.alt, width: tuile.image.width, height: tuile.image.height });
      clesI.add(tuile.image.k);
    }
    /* la tuile et la photo principale du produit sont une seule et même image partagée */
    if (tuile.image.cle !== undefined) {
      const i = images.findIndex((im) => im.k === tuile.image.k);
      if (i >= 0) images[i] = { ...images[i], cle: tuile.image.cle };
    }
    for (const champ of [tuile.titre, tuile.texte, tuile.lien]) {
      if (!clesT.has(champ.k)) {
        textes.push({ k: champ.k, bloc, libelle: "Tuile", defaut: champ.defaut });
        clesT.add(champ.k);
      }
    }
  }
  return { ...page, textes, images };
}

/** Description d'une page pour l'éditeur : page codée (manifeste) ou page créée dans l'administration. */
export function pageManifeste(route: string, pages: Contenu["pages"]): PageManifeste | undefined {
  const codee = manifesteEditeur(route);
  if (codee !== undefined) return codee;
  const c = pages[route]?.creee;
  if (c === undefined) return undefined;
  return {
    fichier: "",
    libelle: c.titre,
    groupe: c.groupe !== "" ? c.groupe : c.modele === "produit" ? "Produits" : "Pages",
    seo: { title: `${c.titre} | PIM Industrie`, description: c.resume ?? "", robots: c.noindex === true ? "noindex, nofollow" : "index, follow" },
    blocs: [],
    textes: [],
    images: [],
    liens: [],
  };
}

/** Libellé d'une page pour les écrans de l'administration (aussi pour une page supprimée du brouillon mais encore publiée). */
export function libelleDe(route: string, ...sources: Contenu["pages"][]): string {
  if (route === ROUTE_REGLAGES) return "Réglages du site (menu, pied de page, apparence)";
  if (route === ROUTE_IMAGES) return "Images partagées (toutes les pages)";
  if (Object.hasOwn(manifeste, route)) return manifeste[route].libelle;
  for (const pages of sources) if (pages[route]?.creee !== undefined) return pages[route].creee.titre;
  return route;
}

/** Clés partagées des images d'une page codée. */
export function clesImagesDe(route: string): string[] {
  return [...new Set((manifesteEditeur(route)?.images ?? []).map(cleImage))];
}
