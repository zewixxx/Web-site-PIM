/* Tuiles « produits adaptés » telles qu’elles sont écrites dans les pages domaines. Sert à l’admin (cases déjà cochées, photo réelle) et au rendu. */
import brut from "./tuiles-domaines.json";

export interface TuileDomaine {
  produit: string;
  href: string;
  /** `cle` : photo principale du produit quand la tuile montre une autre photo (les deux restent la même image partagée) */
  image: { k: string; src: string; alt: string; width: number; height: number; srcSet?: string; sizes?: string; cle?: string };
  titre: { k: string; defaut: string };
  texte: { k: string; defaut: string };
  lien: { k: string; defaut: string };
}

export const tuilesDomaines = brut as Record<string, TuileDomaine[]>;

export function tuileProduit(produit: string, domaine: string): TuileDomaine | undefined {
  return tuilesDomaines[domaine]?.find((t) => t.produit === produit);
}
