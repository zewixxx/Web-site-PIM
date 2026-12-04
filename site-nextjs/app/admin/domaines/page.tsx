/* /admin/domaines : produits par domaine d'activité. Pour chaque domaine, les produits que verra un visiteur de ce domaine
   (page domaine, Réalisations filtrées), avec leur photo et le texte du volet de leur fiche ; tout se règle ici. */
import "../produits/produits.css";
import Console from "@/components/admin/Console";
import { FournisseurAdmin } from "@/components/admin/ContexteAdmin";
import GestionDomaines, { type LigneDomaine } from "@/components/admin/GestionDomaines";
import { DOMAINES } from "@/lib/contenu/domaines";
import { libelleProduit, produitDansDomaine, routesProduits } from "@/lib/contenu/produits-domaines";
import { ecranProtege } from "@/lib/server/admin-ecrans";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { lireBrouillon } from "@/lib/server/contenu-lecture";

export default async function PageDomaines({ searchParams }: { searchParams: Promise<{ domaine?: string }> }) {
  const { session, modifiees } = await ecranProtege();
  const brouillon = await lireBrouillon();
  const { domaine } = await searchParams;
  const routes = routesProduits(brouillon.pages);
  const lignes: LigneDomaine[] = routes.map((route) => ({
    route,
    libelle: libelleProduit(brouillon.pages, route),
    domaines: Object.fromEntries(DOMAINES.map((d) => [d.cle, produitDansDomaine(brouillon.pages, route, d)])),
  }));
  const pages = catalogue(brouillon);

  return (
    <Console csrf={session.csrf} actif="domaines" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Réalisations par domaine</h1>
      <p className="adm-note gdm-intro">
        Choisissez un domaine : voici les réalisations que verra un visiteur de ce secteur, sur la page du domaine et dans les Réalisations filtrées. Donnez à chaque réalisation une photo adaptée au domaine et
        le texte de son volet : en cliquant sur la réalisation, le visiteur arrive sur la fiche avec ce volet déjà ouvert. Sans photo propre au domaine, la réalisation garde sa photo habituelle.
      </p>
      <FournisseurAdmin csrf={session.csrf} pages={pages} groupes={groupesDe(pages)}>
        <GestionDomaines csrf={session.csrf} lignes={lignes} domaineInitial={DOMAINES.some((d) => d.cle === domaine) ? (domaine as string) : DOMAINES[0].cle} />
      </FournisseurAdmin>
    </Console>
  );
}
