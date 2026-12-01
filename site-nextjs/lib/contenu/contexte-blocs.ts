/* Données dont les blocs ont besoin pour s'afficher : catalogue des pages (listes automatiques) et réglages du site.
   Chargé à la demande (import dynamique) : une page sans bloc ajouté n'embarque pas le catalogue. */
import "server-only";
import { cache } from "react";
import type { ContexteBloc } from "@/components/blocs/RenduBloc";
import { catalogue } from "@/lib/server/catalogue";
import { contenuCourant, modeEdition, reglagesCourants } from "./courant";

export const contexteBlocs = cache(async (route: string): Promise<ContexteBloc> => {
  const [contenu, reglages, edition] = await Promise.all([contenuCourant(), reglagesCourants(), modeEdition()]);
  return { catalogue: catalogue(contenu), reglages, route, apercu: edition };
});
