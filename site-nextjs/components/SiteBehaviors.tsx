"use client";
/* Comportements du site (menu, onglets, filtres, formulaire…), branchés après le rendu, côté navigateur uniquement.
   Rebranchés à chaque changement de page ; tout est défait au démontage (écouteurs, minuteurs, requêtes). */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { creerPortee } from "@/lib/client/portee";
import { initMenu } from "@/lib/client/menu";
import { initContact } from "@/lib/client/contact";
import { initFiltres } from "@/lib/client/filtres";
import { initOnglets } from "@/lib/client/onglets";
import { initModes } from "@/lib/client/modes";
import { initParc } from "@/lib/client/parc";
import { initUsages } from "@/lib/client/usages";

export default function SiteBehaviors() {
  const chemin = usePathname();
  useEffect(() => {
    const { portee, fermer } = creerPortee();
    initMenu(portee);
    initContact(portee);
    initFiltres(portee);
    initOnglets(portee);
    initModes(portee);
    initParc(portee);
    initUsages(portee);
    return fermer;
  }, [chemin]);
  return null;
}
