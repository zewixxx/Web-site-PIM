/* Publication du brouillon (tout ou partie) et restauration d'une ancienne version. */
import "server-only";
import { ROUTE_IMAGES } from "@/lib/contenu/images";
import type { Contenu, ContenuPage } from "@/lib/contenu/types";
import { archiver, lireArchive } from "./archives";
import { clesPartageesChangees, recopierEmplacements, recopierTuiles } from "./emplacements";
import { clesImagesDe } from "./manifeste";
import { canonique, ecrireContenu, lireBrouillon, lireContenu, serialiser } from "./stockage";

/** Rend le brouillon public (toutes les pages modifiées, ou seulement `routes`) : l'ancienne version est archivée,
 *  les pages concernées sont régénérées. */
export function publier(demande?: string[]): Promise<{ pages: string[] }> {
  const routes = demande;
  /* Une page publiée seule n'emporte que les images partagées qu'elle affiche elle-même : les remplacements d'images
     qui concernent d'autres pages restent dans le brouillon (avant, tout « _images » partait avec n'importe quelle page). */
  const clesPartagees = demande === undefined || demande.includes(ROUTE_IMAGES) ? null : new Set(demande.filter((r) => !r.startsWith("_")).flatMap(clesImagesDe));
  return serialiser(async () => {
    const [ancien, brouillon] = await Promise.all([lireContenu("publie"), lireBrouillon()]);
    const concernees = [
      ...new Set(
        [...Object.keys(ancien.pages), ...Object.keys(brouillon.pages)].filter(
          (r) => (routes === undefined || routes.includes(r)) && canonique(ancien.pages[r] ?? {}) !== canonique(brouillon.pages[r] ?? {}),
        ),
      ),
    ].sort();

    /* images partagées affichées sur la (les) page(s) publiée(s) seule(s) : publication clé par clé */
    let imagesPartielles: NonNullable<ContenuPage["images"]> | null = null;
    if (clesPartagees !== null && clesPartagees.size > 0) {
      const avant = ancien.pages[ROUTE_IMAGES]?.images ?? {};
      const apres = brouillon.pages[ROUTE_IMAGES]?.images ?? {};
      const fusion = { ...avant };
      let change = false;
      for (const cle of clesPartagees) {
        if (canonique(avant[cle] ?? null) === canonique(apres[cle] ?? null)) continue;
        change = true;
        if (apres[cle] === undefined) delete fusion[cle];
        else fusion[cle] = structuredClone(apres[cle]);
      }
      if (change) imagesPartielles = fusion;
    }
    const vignettes = routes !== undefined && recopierTuiles(brouillon.pages, structuredClone(ancien.pages), routes.filter((r) => !r.startsWith("_"))).length > 0;
    if (concernees.length === 0 && imagesPartielles === null && !vignettes) return { pages: [] };

    await archiver(ancien);

    const dates = { ...ancien.dates };
    for (const route of concernees) dates[route] = new Date().toISOString();
    const publie: Contenu = { ...ancien, pages: { ...ancien.pages }, dates };
    for (const route of concernees) {
      if (brouillon.pages[route] === undefined) {
        delete publie.pages[route];
        delete dates[route];
      } else publie.pages[route] = structuredClone(brouillon.pages[route]);
    }
    if (imagesPartielles !== null) {
      if (Object.keys(imagesPartielles).length === 0) delete publie.pages[ROUTE_IMAGES];
      else publie.pages[ROUTE_IMAGES] = { ...(publie.pages[ROUTE_IMAGES] ?? {}), images: imagesPartielles };
      dates[ROUTE_IMAGES] = new Date().toISOString();
    }
    /* Une photo commune (ou un retrait partout) publiée emporte le réglage de chaque emplacement qui affiche cette image,
       sur toutes les pages : sinon une ancienne photo propre à une autre page resterait en ligne. */
    const emportees = routes === undefined ? [] : recopierEmplacements(brouillon.pages, publie.pages, clesPartageesChangees(ancien, publie), concernees);
    if (routes !== undefined) emportees.push(...recopierTuiles(brouillon.pages, publie.pages, routes.filter((r) => !r.startsWith("_"))));
    for (const r of emportees) dates[r] = new Date().toISOString();
    await ecrireContenu("publie", publie);
    await ecrireContenu("brouillon", { ...brouillon, dates });
    return { pages: [...new Set([...concernees, ...(imagesPartielles !== null ? [ROUTE_IMAGES] : []), ...emportees])] };
  });
}

/** Recharge une ancienne version publiée dans le brouillon (elle n'est publique qu'après « Publier »). */
export function restaurer(nom: string): Promise<boolean> {
  return serialiser(async () => {
    const ancien = await lireArchive(nom);
    if (ancien === null) return false;
    await ecrireContenu("brouillon", ancien);
    return true;
  });
}
