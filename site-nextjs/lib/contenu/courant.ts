/* Contenu à afficher pour la requête en cours : le brouillon pour l'administrateur en mode aperçu
   (cookie de contournement posé par /admin/api/apercu), le contenu publié pour tout le monde.
   Une seule lecture par requête (React cache). */
import "server-only";
import { cache } from "react";
import { draftMode, headers } from "next/headers";
import { lireBrouillon, lireContenu } from "@/lib/server/contenu-lecture";
import { reglagesEffectifs, type ReglagesEffectifs } from "./reglages";
import { ROUTE_REGLAGES, type Contenu } from "./types";

export const apercuActif = cache(async (): Promise<boolean> => {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
});

/** Aperçu du brouillon chargé dans le cadre de l'éditeur : les champs y reçoivent des repères pour être modifiés d'un clic. */
export const modeEdition = cache(async (): Promise<boolean> => {
  if (!(await apercuActif())) return false;
  return (await headers()).get("sec-fetch-dest") === "iframe";
});

export const contenuCourant = cache(async (): Promise<Contenu> => ((await apercuActif()) ? lireBrouillon() : lireContenu("publie")));

/** Menu, pied de page, logo et couleur du site (valeurs d'origine complétées par ce qui a été modifié). */
export const reglagesCourants = cache(async (): Promise<ReglagesEffectifs> => reglagesEffectifs((await contenuCourant()).pages[ROUTE_REGLAGES]?.reglages));
