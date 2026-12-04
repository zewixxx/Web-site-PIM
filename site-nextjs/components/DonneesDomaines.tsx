/* Données « produits × domaines » pour la page Réalisations : quand un visiteur choisit un domaine, chaque produit
   montre sa vignette pour ce domaine et mène à sa fiche avec le volet de ce domaine ouvert (voir lib/client/filtres.ts). */
import { contenuCourant } from "@/lib/contenu/courant";
import { domainesDuProduit, routesProduits } from "@/lib/contenu/produits-domaines";

export interface DonneesProduitDomaines {
  domaines: string[];
  photos: Record<string, { src: string; srcSet?: string; alt: string }>;
  liens: Record<string, string>;
}

export default async function DonneesDomaines() {
  const pages = (await contenuCourant()).pages;
  const donnees: Record<string, DonneesProduitDomaines> = {};
  for (const route of routesProduits(pages)) {
    const presents = domainesDuProduit(pages, route).filter((d) => d.present);
    donnees[route] = {
      domaines: presents.map((d) => d.domaine.cle),
      photos: Object.fromEntries(presents.flatMap((d) => (d.vignette !== null ? [[d.domaine.cle, { src: d.vignette.src, srcSet: d.vignette.srcSet, alt: d.vignette.alt }]] : []))),
      liens: Object.fromEntries(presents.map((d) => [d.domaine.cle, d.href])),
    };
  }
  /* JSON dans une balise script de type données : jamais exécuté ; « < » échappé pour ne pas pouvoir fermer la balise */
  return <script type="application/json" id="pim-domaines" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }} />;
}
