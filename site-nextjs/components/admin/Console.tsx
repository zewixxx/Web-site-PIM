/* Cadre commun des écrans de gestion : barre latérale (rubriques, publication en attente, accès au site),
   barre du haut (fil d'Ariane, recherche rapide Ctrl+K vers n'importe quelle page ou rubrique). */
import type { ReactNode } from "react";
import { catalogue } from "@/lib/server/catalogue";
import { lireBrouillon } from "@/lib/server/contenu-lecture";
import NavigationAdmin, { type Rubrique } from "./NavigationAdmin";

export type { Rubrique };

export default async function Console({ csrf, actif, enAttente, children }: { csrf: string; actif: Rubrique; enAttente: number; children: ReactNode }) {
  const pages = catalogue(await lireBrouillon()).map((p) => ({ route: p.route, libelle: p.libelle, groupe: p.groupe, masquee: p.masquee }));
  return (
    <NavigationAdmin csrf={csrf} actif={actif} enAttente={enAttente} pages={pages}>
      {children}
    </NavigationAdmin>
  );
}
