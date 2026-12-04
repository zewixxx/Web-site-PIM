/* /admin/produits « Réalisations » : un seul endroit pour tout.
   - sans paramètre : le catalogue (modifier, ajouter, dupliquer, supprimer, retirer du site) ;
   - ?domaine=<clé> : les réalisations d'un domaine d'activité (photos, texte, ajout, retrait) ;
   - ?page=<route> : une réalisation (photos, domaines, textes, services, publication). */
import "./produits.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import Console from "@/components/admin/Console";
import { FournisseurAdmin } from "@/components/admin/ContexteAdmin";
import FicheRealisation from "@/components/admin/FicheRealisation";
import FiltreDomaine from "@/components/admin/FiltreDomaine";
import ListeProduits, { type CarteProduit } from "@/components/admin/ListeProduits";
import VueDomaine from "@/components/admin/VueDomaine";
import { ecranProtege, estPageProduit, ORDRE_GROUPES } from "@/lib/server/admin-ecrans";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { libelleDe, manifeste } from "@/lib/server/contenu";
import { lireBrouillon } from "@/lib/server/contenu-lecture";
import { domaineFiche, ficheRealisation } from "@/lib/server/realisation";
import { DOMAINES } from "@/lib/contenu/domaines";
import { cleImage, imageEffective, ROUTE_IMAGES, srcAffichee } from "@/lib/contenu/images";
import { libelleProduit, routesProduits } from "@/lib/contenu/produits-domaines";
import { imagesDeDonnees } from "@/lib/contenu/valide";

export default async function PageProduits({ searchParams }: { searchParams: Promise<{ page?: string; domaine?: string }> }) {
  const { session, modifiees, publie } = await ecranProtege();
  const { page: route = "", domaine: cle } = await searchParams;
  const brouillon = await lireBrouillon();
  const pages = catalogue(brouillon);
  const commun = { csrf: session.csrf, pages, groupes: groupesDe(pages) };

  if (route !== "") {
    if (!estPageProduit(route) && brouillon.pages[route]?.creee?.modele !== "produit") notFound();
    const fiche = ficheRealisation(brouillon, publie, route, modifiees);
    return (
      <Console csrf={session.csrf} actif="produits" enAttente={modifiees.length}>
        <p>
          <Link href="/admin/produits">← Toutes les réalisations</Link>
        </p>
        <h1 className="adm-titre-page">{fiche.libelle}</h1>
        <FournisseurAdmin {...commun}>
          <FicheRealisation key={route} initial={fiche} services={brouillon.pages[route]?.services ?? []} />
        </FournisseurAdmin>
      </Console>
    );
  }

  const routes = routesProduits(brouillon.pages);
  const filtre = (
    <FiltreDomaine
      valeur={DOMAINES.some((d) => d.cle === cle) ? (cle as string) : ""}
      options={DOMAINES.map((d) => ({ cle: d.cle, libelle: d.libelle, nombre: routes.filter((r) => domaineFiche(brouillon, publie, r, d).present).length }))}
    />
  );

  const domaine = DOMAINES.find((d) => d.cle === cle);
  if (domaine !== undefined) {
    const lignes = routes.map((r) => ({ route: r, libelle: libelleProduit(brouillon.pages, r), domaine: domaineFiche(brouillon, publie, r, domaine) })).sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"));
    return (
      <Console csrf={session.csrf} actif="produits" enAttente={modifiees.length}>
        <h1 className="adm-titre-page">Réalisations</h1>
        {filtre}
        <FournisseurAdmin {...commun}>
          <VueDomaine key={domaine.cle} cle={domaine.cle} libelle={domaine.libelle} route={domaine.route} lignes={lignes} />
        </FournisseurAdmin>
      </Console>
    );
  }

  /* Les claviers restent des produits Industrie : pas de catégorie « Industrie · Claviers » dans ce catalogue. */
  const groupeProduit = (groupe: string) => (groupe === "Industrie · Claviers" ? "Industrie" : groupe);

  const cartesCodees: CarteProduit[] = Object.entries(manifeste)
    .filter(([r]) => estPageProduit(r))
    .map(([r, page]) => {
      const premiere = page.images[0];
      const modif = premiere !== undefined ? imageEffective(brouillon.pages[r]?.images?.[premiere.k], brouillon.pages[ROUTE_IMAGES]?.images?.[cleImage(premiere)]).modif : undefined;
      return {
        route: r,
        libelle: page.libelle,
        groupe: groupeProduit(page.groupe),
        image: premiere === undefined ? null : srcAffichee(modif, premiere, true),
        services: brouillon.pages[r]?.services?.length ?? 0,
        masque: brouillon.pages[r]?.masquee === true,
        cree: false,
        nonPublie: modifiees.includes(r),
      };
    });
  const cartesCreees: CarteProduit[] = Object.entries(brouillon.pages)
    .filter(([, p]) => p.creee?.modele === "produit")
    .map(([r, p]) => ({
      route: r,
      libelle: libelleDe(r, brouillon.pages),
      groupe: p.creee?.groupe !== undefined && p.creee.groupe !== "" ? groupeProduit(p.creee.groupe) : "Réalisations ajoutées",
      image: p.creee?.image ?? (p.ajouts ?? []).flatMap((b) => imagesDeDonnees(b.donnees))[0] ?? null,
      services: 0,
      masque: p.masquee === true,
      cree: true,
      nonPublie: modifiees.includes(r) || publie.pages[r] === undefined,
    }));
  const cartes = [...cartesCodees, ...cartesCreees].sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"));
  const groupes = [...ORDRE_GROUPES.filter((g) => cartes.some((c) => c.groupe === g)), ...[...new Set(cartes.map((c) => c.groupe))].filter((g) => !ORDRE_GROUPES.includes(g)).sort((a, b) => a.localeCompare(b, "fr"))];

  return (
    <Console csrf={session.csrf} actif="produits" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Réalisations</h1>
      <p className="adm-note">Cliquez sur une réalisation : ses photos, ses domaines, ses textes et ses services se règlent sur une seule page.</p>
      {filtre}
      <ListeProduits produits={cartes} csrf={session.csrf} groupes={groupes} groupesExistants={[...new Set(groupesDe(pages).map(groupeProduit))]} />
    </Console>
  );
}
