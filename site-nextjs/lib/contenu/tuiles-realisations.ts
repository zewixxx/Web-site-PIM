/* Tuile de chaque réalisation sur la page Réalisations (liste des produits) : clé de son image dans cette page.
   Généré par `npm run domaines` (scripts/produits-domaines.mjs). Sert à régler cette photo depuis la fiche de la réalisation. */
import brut from "./tuiles-realisations.json";

export const ROUTE_LISTE_REALISATIONS = "/pages/entreprise/references";

const tuiles = brut as Record<string, string>;

/** clé (k) de l'image de la tuile de cette réalisation sur la page Réalisations, s'il y en a une */
export function imageDansLaListe(route: string): string | undefined {
  return Object.hasOwn(tuiles, route) ? tuiles[route] : undefined;
}
