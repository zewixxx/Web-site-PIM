/* /admin/editer?page=<route> : édition d'une page en plein écran, directement sur son aperçu (textes, images, liens, blocs, référencement).
   Fonctionne pour les pages codées et pour les pages et produits créés dans l'administration.
   Le paramètre facultatif `element` (ex. i3) sélectionne un champ à l'ouverture. */
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Editeur, { type AutrePage } from "@/components/admin/Editeur";
import { cleImage, ROUTE_IMAGES } from "@/lib/contenu/images";
import { reglagesEffectifs } from "@/lib/contenu/reglages";
import { ROUTE_REGLAGES, type ImageModifiee } from "@/lib/contenu/types";
import { administrationActive, exigerSession } from "@/lib/server/admin";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { imagesDuSite, pageManifeste, pagesModifiees } from "@/lib/server/contenu";
import { lireBrouillon, lireContenu } from "@/lib/server/contenu-lecture";

export default async function PageEditer({ searchParams }: { searchParams: Promise<{ page?: string; element?: string }> }) {
  await connection();
  if (!administrationActive()) notFound();
  const session = await exigerSession();
  const { page: route = "", element } = await searchParams;

  const [brouillon, publie, modifiees] = await Promise.all([lireBrouillon(), lireContenu("publie"), pagesModifiees()]);
  const page = pageManifeste(route, brouillon.pages);
  if (page === undefined) notFound();

  /* Images de la page affichées aussi ailleurs : leur remplacement partagé et les autres pages qui les montrent. */
  const site = imagesDuSite();
  const partagees: Record<string, ImageModifiee> = {};
  const usages: Record<string, AutrePage[]> = {};
  for (const champ of page.images) {
    const cle = cleImage(champ);
    const remplacement = brouillon.pages[ROUTE_IMAGES]?.images?.[cle];
    if (remplacement !== undefined) partagees[cle] = remplacement;
    const autres = (site.get(cle)?.usages ?? []).filter((u) => u.route !== route);
    usages[cle] = [...new Map(autres.map((u) => [u.route, { route: u.route, libelle: u.libelle }])).values()];
  }

  const pages = catalogue(brouillon);
  return (
    <Editeur
      key={route}
      route={route}
      page={page}
      initial={brouillon.pages[route] ?? {}}
      partagees={partagees}
      usages={usages}
      csrf={session.csrf}
      nonPublie={modifiees.includes(route) || (modifiees.includes(ROUTE_IMAGES) && Object.keys(partagees).length > 0)}
      jamaisPubliee={page.fichier === "" && publie.pages[route] === undefined}
      elementInitial={element}
      catalogue={pages}
      groupes={groupesDe(pages)}
      reglages={reglagesEffectifs(brouillon.pages[ROUTE_REGLAGES]?.reglages)}
    />
  );
}
