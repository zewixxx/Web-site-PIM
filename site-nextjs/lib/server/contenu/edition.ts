/* Modifications du brouillon depuis l'administration : page, services, réglages, visibilité, abandon. */
import "server-only";
import { ROUTE_IMAGES } from "@/lib/contenu/images";
import { elaguer, figerPhotos, routesProduits } from "@/lib/contenu/produits-domaines";
import { tuilesDomaines } from "@/lib/contenu/tuiles-domaines";
import type { Reglages } from "@/lib/contenu/reglages";
import { ROUTE_REGLAGES, type Contenu, type ContenuPage, type ImageModifiee, type ServiceProduit } from "@/lib/contenu/types";
import { clesPartageesChangees, poserTexte, recopierEmplacements, recopierTuiles } from "./emplacements";
import { appliquerPartagees } from "./images-partagees";
import { clesImagesDe, manifeste } from "./manifeste";
import { ecrireContenu, lireBrouillon, lireContenu, pageVide, serialiser } from "./stockage";

/** Remplace les services d’une page produit dans le brouillon, sans toucher au reste de la page. */
export function enregistrerServices(route: string, services: ServiceProduit[]): Promise<void> {
  return serialiser(async () => {
    const brouillon = await lireBrouillon();
    const page: ContenuPage = { ...(brouillon.pages[route] ?? {}) };
    if (services.length === 0) delete page.services;
    else page.services = services;
    if (pageVide(page)) delete brouillon.pages[route];
    else brouillon.pages[route] = page;
    await ecrireContenu("brouillon", brouillon);
  });
}

/** Une fiche produit est répétée en tuile sur plusieurs pages domaines : un titre ou un texte de tuile modifié est recopié
    sur les tuiles du même produit des autres domaines. (Les photos n'ont plus besoin d'être recopiées : la tuile et la photo
    principale du produit partagent la même clé, voir lib/contenu/images.ts.) */
function propagerFiche(brouillon: Contenu, route: string, avant: ContenuPage | undefined, apres: ContenuPage): void {
  const ranger = (cible: string, page: ContenuPage) => {
    if (pageVide(page)) delete brouillon.pages[cible];
    else brouillon.pages[cible] = page;
  };
  const tuilesDu = (produit: string) =>
    Object.entries(tuilesDomaines).flatMap(([domaine, liste]) => liste.filter((t) => t.produit === produit).map((t) => ({ domaine, tuile: t })));

  for (const tuile of tuilesDomaines[route] ?? []) {
    const titreAvant = avant?.textes?.[tuile.titre.k];
    const titreApres = apres.textes?.[tuile.titre.k];
    const texteAvant = avant?.textes?.[tuile.texte.k];
    const texteApres = apres.textes?.[tuile.texte.k];
    if (titreAvant === titreApres && texteAvant === texteApres) continue;
    for (const { domaine, tuile: autre } of tuilesDu(tuile.produit)) {
      if (domaine === route) continue;
      let page = brouillon.pages[domaine] ?? {};
      if (titreAvant !== titreApres) page = poserTexte(page, autre.titre.k, titreApres, autre.titre.defaut);
      if (texteAvant !== texteApres) page = poserTexte(page, autre.texte.k, texteApres, autre.texte.defaut);
      ranger(domaine, page);
    }
  }
}

/** Enregistre une page dans le brouillon, et en même temps (une seule écriture) les images remplacées « partout » depuis cette page. */
export function enregistrerPage(route: string, page: ContenuPage, partagees: Record<string, ImageModifiee | null> = {}): Promise<void> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    const complete: ContenuPage = { ...page };
    /* l’éditeur ne touche ni aux services ni à la visibilité de la page */
    const actuelle = brouillon.pages[route];
    if (actuelle?.services !== undefined && complete.services === undefined) complete.services = actuelle.services;
    if (actuelle?.masquee === true) complete.masquee = true;
    if (actuelle?.creee !== undefined && complete.creee === undefined) complete.creee = actuelle.creee;
    const avant = structuredClone(brouillon.pages);
    if (pageVide(complete)) delete brouillon.pages[route];
    else brouillon.pages[route] = complete;
    /* changer une photo de la fiche ne change aucune autre photo (volets et vignettes qui la reprenaient) */
    if (routesProduits(avant).includes(route)) {
      figerPhotos(avant, brouillon.pages, route);
      elaguer(brouillon.pages, route);
    }
    propagerFiche(brouillon, route, actuelle, complete);
    appliquerPartagees(brouillon, partagees, { sauf: route });
    await ecrireContenu("brouillon", brouillon);
  });
}

/** Réglages du site (menu, pied de page, apparence) : enregistrés dans le brouillon, publiés avec « Publier ». */
export function enregistrerReglages(reglages: Reglages): Promise<void> {
  return serialiser(async () => {
    const brouillon = await lireBrouillon();
    if (Object.keys(reglages).length === 0) delete brouillon.pages[ROUTE_REGLAGES];
    else brouillon.pages[ROUTE_REGLAGES] = { reglages };
    await ecrireContenu("brouillon", brouillon);
  });
}

/** Retire des pages du site (ou les réaffiche) immédiatement, dans le publié comme dans le brouillon,
 *  sans publier leurs autres modifications en attente. */
export function definirVisibilite(routes: string[], masquee: boolean): Promise<void> {
  return serialiser(async () => {
    for (const nom of ["publie", "brouillon"] as const) {
      const contenu = nom === "publie" ? await lireContenu("publie") : await lireBrouillon();
      const copie: Contenu = structuredClone(contenu);
      for (const route of routes) {
        /* une page créée qui n'a jamais été publiée n'existe pas encore côté public */
        if (nom === "publie" && !Object.hasOwn(manifeste, route) && copie.pages[route] === undefined) continue;
        const page: ContenuPage = { ...(copie.pages[route] ?? {}) };
        if (masquee) page.masquee = true;
        else delete page.masquee;
        if (pageVide(page)) delete copie.pages[route];
        else copie.pages[route] = page;
      }
      await ecrireContenu(nom, copie);
    }
  });
}

/** Abandonne les modifications non publiées d'une page (ou de tout le site si `route` est omis). */
export function annulerBrouillon(route?: string): Promise<void> {
  return serialiser(async () => {
    const publie = await lireContenu("publie");
    if (route === undefined) {
      await ecrireContenu("brouillon", publie);
      return;
    }
    const brouillon = structuredClone(await lireBrouillon());
    /* avant de remettre la page : quelles images partagées diffèrent de la version publiée */
    const changees = new Set(clesPartageesChangees(publie, brouillon));
    if (publie.pages[route] === undefined) delete brouillon.pages[route];
    else brouillon.pages[route] = structuredClone(publie.pages[route]);
    /* les images partagées remplacées depuis cette page reviennent aussi à leur version publiée */
    if (route !== ROUTE_REGLAGES) {
      const cles = (route === ROUTE_IMAGES ? [...changees] : clesImagesDe(route)).filter((c) => changees.has(c));
      const retour: Record<string, ImageModifiee | null> = {};
      for (const cle of cles) retour[cle] = publie.pages[ROUTE_IMAGES]?.images?.[cle] ?? null;
      appliquerPartagees(brouillon, retour, { retirerLocales: false });
      recopierEmplacements(publie.pages, brouillon.pages, cles);
      recopierTuiles(publie.pages, brouillon.pages, [route]);
    }
    await ecrireContenu("brouillon", brouillon);
  });
}
