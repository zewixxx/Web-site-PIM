/* /admin/medias : médiathèque. « Mes images » : envoi, suppression des images ajoutées ; « Images du site » : une image se remplace
   une seule fois et le remplacement s'affiche sur toutes les pages qui l'utilisent (images partagées). */
import "../produits/produits.css";
import Link from "next/link";
import Console from "@/components/admin/Console";
import { FournisseurAdmin } from "@/components/admin/ContexteAdmin";
import Mediatheque, { type ImageSite } from "@/components/admin/Mediatheque";
import MesImages from "@/components/admin/MesImages";
import { ecranProtege } from "@/lib/server/admin-ecrans";
import { ROUTE_IMAGES } from "@/lib/contenu/images";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { imagesDuSite, imagesNonSynchronisees } from "@/lib/server/contenu";
import { lireBrouillon } from "@/lib/server/contenu-lecture";

export default async function PageMedias({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  const { session, modifiees } = await ecranProtege();
  const site = (await searchParams).onglet === "site";
  const brouillon = site ? await lireBrouillon() : null;
  const liste: ImageSite[] =
    brouillon === null
      ? []
      : [...imagesDuSite().values()]
          .map((im) => ({
            ...im,
            partagee: brouillon.pages[ROUTE_IMAGES]?.images?.[im.cle],
            locales: im.usages.filter((u) => {
              const img = brouillon.pages[u.route]?.images?.[u.k];
              return img !== undefined && img.masquee !== true && (img.media !== undefined || img.src !== undefined);
            }).length,
          }))
          .sort((a, b) => b.usages.length - a.usages.length || a.src.localeCompare(b.src));
  const pages = brouillon === null ? [] : catalogue(brouillon);

  return (
    <Console csrf={session.csrf} actif="medias" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Médias</h1>
      <nav className="prd-onglets mim-onglets" aria-label="Médiathèque">
        <Link href="/admin/medias" className={site ? undefined : "actif"} aria-current={site ? undefined : "page"}>
          Mes images
        </Link>
        <Link href="/admin/medias?onglet=site" className={site ? "actif" : undefined} aria-current={site ? "page" : undefined}>
          Images des pages du site
        </Link>
      </nav>
      {site && brouillon !== null ? (
        <>
          <p className="adm-note">
            Chaque image du site n’existe qu’une fois : la remplacer ici (ou dans l’éditeur) la change sur toutes les pages qui l’affichent. Chaque emplacement garde son cadrage. Le changement reste en
            brouillon jusqu’à la publication (tableau de bord, puis « Publier le site »).
          </p>
          <FournisseurAdmin csrf={session.csrf} pages={pages} groupes={groupesDe(pages)}>
            <Mediatheque images={liste} csrf={session.csrf} aSynchroniser={imagesNonSynchronisees(brouillon)} />
          </FournisseurAdmin>
        </>
      ) : (
        <>
          <p className="adm-note">
            Les images ajoutées ici se choisissent ensuite dans l’éditeur (blocs, produits, logo…). Elles sont réduites à 1600 px et converties en WebP pour que le site reste rapide.
          </p>
          <MesImages csrf={session.csrf} />
        </>
      )}
    </Console>
  );
}
