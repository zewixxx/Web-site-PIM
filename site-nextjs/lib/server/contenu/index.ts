/* Contenu modifiable du site (brouillon, publié, historique) : point d'entrée unique pour les écrans et l'API d'admin.
   Chaque module a une seule responsabilité :
   - stockage.ts          lecture/écriture des fichiers de contenu (seul accès disque, écritures sérialisées)
   - manifeste.ts         description des pages éditables (codées ou créées)
   - images-du-site.ts    catalogue des images d'origine et de leurs emplacements
   - emplacements.ts      aides : poser/recopier le réglage d'un emplacement d'image ou d'un texte
   - images-partagees.ts  photos communes (« _images ») : remplacer partout, synchroniser, état
   - medias-utilises.ts   où une image de la médiathèque est utilisée, la retirer partout
   - normalisation.ts     validation de ce qu'envoie l'administration
   - edition.ts           modifications du brouillon (page, services, réglages, visibilité, abandon)
   - pages-creees.ts      pages créées dans l'administration
   - archives.ts          historique des versions publiées
   - publication.ts       publier, restaurer
   - realisations.ts      Administration › Réalisations (une fonction par action) */
import "server-only";

export { dossierMedias } from "../contenu-lecture";
export { serialiser } from "../ecriture";
export { pagesModifiees } from "./stockage";
export { clesImagesDe, libelleDe, manifeste, manifesteEditeur, pageManifeste } from "./manifeste";
export { imagesDuSite, type ImageDuSite, type UsageImage } from "./images-du-site";
export {
  clesOrphelines,
  enregistrerPartagees,
  imagesNonSynchronisees,
  imposerPartout,
  normaliserPartagees,
  synchroniserImages,
  usagesAvecEtat,
  type UsageEtat,
} from "./images-partagees";
export { emplacementsMedia, retirerMediaPartout } from "./medias-utilises";
export { normaliserPage, normaliserServices } from "./normalisation";
export { annulerBrouillon, definirVisibilite, enregistrerPage, enregistrerReglages, enregistrerServices } from "./edition";
export { creerPage, dupliquerPage, liensVers, renommerPageCreee, supprimerPageCreee, type DemandeCreation } from "./pages-creees";
export { historique } from "./archives";
export { publier, restaurer } from "./publication";
export { modifierRealisation, type ActionRealisation, type LieuPhoto } from "./realisations";
