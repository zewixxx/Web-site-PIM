/* Pages créées dans l'administration : création, copie, changement d'adresse, suppression. */
import "server-only";
import { nouvelIdBloc } from "@/lib/contenu/blocs";
import { blocsDuGabarit, blocsFicheProduit } from "@/lib/contenu/gabarits";
import { compterLiens, idMedia, renommerRoute, routeCreeeValide } from "@/lib/contenu/liens";
import type { Contenu, ContenuPage, ModelePage } from "@/lib/contenu/types";
import { normaliserCreee } from "@/lib/contenu/valide";
import { existeImage } from "../medias";
import { archiver } from "./archives";
import { manifeste } from "./manifeste";
import { ecrireContenu, lireBrouillon, lireContenu, serialiser } from "./stockage";

export interface DemandeCreation {
  route: string;
  titre: string;
  modele: ModelePage;
  groupe: string;
  resume?: string;
  image?: string;
  gabarit: string;
  /** texte « ce que c’est », caractéristiques et pages domaine : uniquement pour un produit */
  description?: string;
  lignes?: { cle: string; valeur: string }[];
  domaines?: string[];
}

const DOMAINES_PRODUIT = new Set([
  "/pages/industrie/domaines/domaine-aeronautique",
  "/pages/industrie/domaines/domaine-automatisation",
  "/pages/industrie/domaines/domaine-automobile",
  "/pages/industrie/domaines/domaine-electronique",
  "/pages/industrie/domaines/domaine-machines-outils",
  "/pages/industrie/domaines/domaine-medical",
  "/pages/industrie/domaines/domaine-nautique",
  "/pages/industrie/domaines/domaine-transports",
]);

/** Crée une page ou un produit dans le brouillon (rien n'est public avant la publication). Renvoie un message si refusé. */
export function creerPage(d: DemandeCreation): Promise<string | null> {
  return serialiser(async () => {
    const route = routeCreeeValide(d.route);
    if (route === "") return "Adresse invalide : lettres minuscules, chiffres et tirets seulement (par exemple /mon-produit).";
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    if (Object.hasOwn(manifeste, route) || brouillon.pages[route] !== undefined || publie.pages[route] !== undefined) return "Cette adresse est déjà utilisée par une autre page.";
    const meta = normaliserCreee({ titre: d.titre, modele: d.modele, groupe: d.groupe, resume: d.resume, image: d.image });
    if (meta === null) return "Le titre est obligatoire.";
    if (meta.image !== undefined && !(await existeImage(meta.image))) delete meta.image;
    const ajouts =
      d.modele === "produit"
        ? blocsFicheProduit({
            titre: meta.titre,
            famille: meta.groupe,
            accroche: meta.resume ?? "",
            description: (d.description ?? "").trim(),
            image: meta.image,
            lignes: d.lignes ?? [],
          })
        : blocsDuGabarit(d.gabarit, { titre: meta.titre, groupe: meta.groupe, resume: meta.resume, image: meta.image });
    const page: ContenuPage = { creee: meta, ajouts };
    if (d.modele === "produit" && d.domaines !== undefined && d.domaines.length > 0) {
      const photo = meta.image !== undefined ? idMedia(meta.image) : null;
      const domaines: NonNullable<ContenuPage["domaines"]> = {};
      for (const routeDomaine of d.domaines) {
        if (!DOMAINES_PRODUIT.has(routeDomaine)) continue;
        domaines[routeDomaine] = photo !== null ? { media: photo } : {};
      }
      if (Object.keys(domaines).length > 0) page.domaines = domaines;
    }
    brouillon.pages[route] = page;
    await ecrireContenu("brouillon", brouillon);
    return null;
  });
}

/** Copie une page créée sous une nouvelle adresse (les blocs reçoivent de nouveaux identifiants). */
export function dupliquerPage(source: string, route: string, titre: string): Promise<string | null> {
  return serialiser(async () => {
    const cible = routeCreeeValide(route);
    if (cible === "") return "Adresse invalide.";
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    const origine = brouillon.pages[source];
    if (origine?.creee === undefined) return "Seules les pages créées dans l'administration peuvent être dupliquées.";
    if (Object.hasOwn(manifeste, cible) || brouillon.pages[cible] !== undefined || publie.pages[cible] !== undefined) return "Cette adresse est déjà utilisée par une autre page.";
    const copie = structuredClone(origine);
    delete copie.masquee;
    copie.creee = { ...origine.creee, titre, cree: new Date().toISOString() };
    const correspondance = new Map<string, string>();
    copie.ajouts = (copie.ajouts ?? []).map((b) => {
      const id = nouvelIdBloc();
      correspondance.set(b.id, id);
      return { ...b, id };
    });
    if (copie.blocs !== undefined) {
      copie.blocs = {
        ordre: copie.blocs.ordre?.map((id) => correspondance.get(id) ?? id),
        masques: copie.blocs.masques?.map((id) => correspondance.get(id) ?? id),
      };
    }
    brouillon.pages[cible] = copie;
    await ecrireContenu("brouillon", brouillon);
    return null;
  });
}

/** Change l'adresse d'une page créée ; les liens qui y mènent (blocs, menus, pied de page) suivent dans le brouillon. */
export function renommerPageCreee(ancienne: string, nouvelle: string): Promise<string | null> {
  return serialiser(async () => {
    const cible = routeCreeeValide(nouvelle);
    if (cible === "") return "Adresse invalide : lettres minuscules, chiffres et tirets seulement.";
    if (cible === ancienne) return null;
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    if (brouillon.pages[ancienne]?.creee === undefined) return "Page introuvable.";
    if (Object.hasOwn(manifeste, cible) || brouillon.pages[cible] !== undefined || publie.pages[cible] !== undefined) return "Cette adresse est déjà utilisée par une autre page.";
    const pages: Contenu["pages"] = {};
    for (const [r, p] of Object.entries(brouillon.pages)) {
      if (r === ancienne) continue;
      pages[r] = renommerRoute(p, ancienne, cible);
    }
    pages[cible] = renommerRoute(brouillon.pages[ancienne], ancienne, cible);
    await ecrireContenu("brouillon", { ...brouillon, pages });
    return null;
  });
}

/** Nombre de liens (blocs, menus, pied de page, liens modifiés) qui mènent à une page, dans le brouillon et le publié. */
export async function liensVers(route: string): Promise<number> {
  const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
  const hors = (c: Contenu) => Object.entries(c.pages).filter(([r]) => r !== route);
  return Math.max(compterLiens(hors(brouillon), route), compterLiens(hors(publie), route));
}

/** Supprime une page créée du brouillon ET du site publié, tout de suite. La version publiée est archivée (« Versions »). */
export function supprimerPageCreee(route: string): Promise<boolean> {
  return serialiser(async () => {
    const [brouillon, publie] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
    const existe = brouillon.pages[route]?.creee !== undefined || publie.pages[route]?.creee !== undefined;
    if (!existe) return false;
    if (publie.pages[route] !== undefined) {
      await archiver(publie);
      const copie: Contenu = { ...publie, pages: { ...publie.pages } };
      delete copie.pages[route];
      if (copie.dates !== undefined) {
        copie.dates = { ...copie.dates };
        delete copie.dates[route];
      }
      await ecrireContenu("publie", copie);
    }
    delete brouillon.pages[route];
    await ecrireContenu("brouillon", brouillon);
    return true;
  });
}
