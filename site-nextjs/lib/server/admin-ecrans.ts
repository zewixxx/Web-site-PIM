/* Données communes des écrans de gestion de l'administration (garde d'accès, pages à publier, liste des pages). */
import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { LignePage } from "@/components/admin/ListePages";
import { ROUTE_IMAGES } from "@/lib/contenu/images";
import { ROUTE_REGLAGES, type Contenu } from "@/lib/contenu/types";
import { administrationActive, exigerSession } from "./admin";
import { estProduitCode } from "./catalogue";
import { libelleDe, manifeste, pagesModifiees } from "./contenu";
import { lireBrouillon, lireContenu } from "./contenu-lecture";

export const ORDRE_GROUPES = ["Accueil", "L’entreprise", "Industrie", "Industrie · Claviers", "Industrie · Domaines", "Luxe & PLV", "Savoir-faire", "Ressources", "Contact", "Pages légales", "Tout le site"];

/** Pages qui ne peuvent pas être retirées du site : l'accueil et les pages du formulaire de contact. */
export const PAGES_PROTEGEES = new Set(["/", "/pages/contact/contact", "/pages/contact/contact-merci", "/pages/contact/contact-erreur"]);

/** Fiches produit codées (industrie, claviers, luxe), hors pages d’accueil de rubrique. */
export function estPageProduit(route: string): boolean {
  return estProduitCode(route);
}

/** Vrai si la page existe : page codée, page créée (brouillon ou publié) ou réglages du site. */
export async function pageExiste(route: string): Promise<boolean> {
  if (route === ROUTE_REGLAGES || route === ROUTE_IMAGES || Object.hasOwn(manifeste, route)) return true;
  const [bro, pub] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
  return bro.pages[route]?.creee !== undefined || pub.pages[route]?.creee !== undefined;
}

/** Réservé à l'administrateur connecté : 404 si l'administration est désactivée, redirection vers la connexion sinon. */
export async function ecranProtege() {
  await connection();
  if (!administrationActive()) notFound();
  const session = await exigerSession();
  const [modifiees, publie] = await Promise.all([pagesModifiees(), lireContenu("publie")]);
  return { session, modifiees, publie };
}

export function lignesPages(modifiees: string[], brouillon: Contenu, publie: Contenu): LignePage[] {
  const routes = [...Object.keys(manifeste), ...Object.entries(brouillon.pages).filter(([r, p]) => p.creee !== undefined && !Object.hasOwn(manifeste, r)).map(([r]) => r)];
  /* page créée, supprimée du brouillon mais encore publiée (changement d'adresse en attente) */
  for (const [r, p] of Object.entries(publie.pages)) if (p.creee !== undefined && !routes.includes(r) && !Object.hasOwn(manifeste, r)) routes.push(r);
  return routes.map((route) => {
    const codee = Object.hasOwn(manifeste, route);
    const c = brouillon.pages[route]?.creee ?? publie.pages[route]?.creee;
    return {
      route,
      libelle: libelleDe(route, brouillon.pages, publie.pages),
      groupe: codee ? manifeste[route].groupe : c?.groupe !== undefined && c.groupe !== "" ? c.groupe : c?.modele === "produit" ? "Produits" : "Pages créées",
      modifiee: modifiees.includes(route),
      date: publie.dates?.[route] ?? null,
      creee: !codee,
      produit: codee ? estProduitCode(route) : c?.modele === "produit",
      masquee: brouillon.pages[route]?.masquee === true,
      jamaisPubliee: !codee && publie.pages[route] === undefined,
      protegee: PAGES_PROTEGEES.has(route),
    };
  });
}
