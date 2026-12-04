/* /admin/produits : catalogue des produits (fiches codées et produits ajoutés : image, modifier, ajouter, supprimer, retirer du site) ;
   ?page=<route> : images, textes et services d’une fiche codée. */
import "./produits.css";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Console from "@/components/admin/Console";
import EditionProduit from "@/components/admin/EditionProduit";
import ListeProduits, { type CarteProduit } from "@/components/admin/ListeProduits";
import { ecranProtege, estPageProduit, ORDRE_GROUPES } from "@/lib/server/admin-ecrans";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { libelleDe, manifeste } from "@/lib/server/contenu";
import { lireBrouillon } from "@/lib/server/contenu-lecture";
import { cleImage, imageEffective, ROUTE_IMAGES, srcAffichee } from "@/lib/contenu/images";
import { tuileProduit } from "@/lib/contenu/tuiles-domaines";
import { imagesDeDonnees } from "@/lib/contenu/valide";

const DOMAINES: [string, string][] = [
  ["/pages/industrie/domaines/domaine-aeronautique", "Aéronautique"],
  ["/pages/industrie/domaines/domaine-automatisation", "Automatisation"],
  ["/pages/industrie/domaines/domaine-automobile", "Automobile"],
  ["/pages/industrie/domaines/domaine-electronique", "Électronique"],
  ["/pages/industrie/domaines/domaine-machines-outils", "Machines-outils"],
  ["/pages/industrie/domaines/domaine-medical", "Médical"],
  ["/pages/industrie/domaines/domaine-nautique", "Nautique"],
  ["/pages/industrie/domaines/domaine-transports", "Transports"],
];

export default async function PageProduits({ searchParams }: { searchParams: Promise<{ page?: string; onglet?: string }> }) {
  const { session, modifiees, publie } = await ecranProtege();
  const { page: route = "", onglet } = await searchParams;
  const brouillon = await lireBrouillon();

  if (route !== "") {
    if (brouillon.pages[route]?.creee !== undefined) redirect("/admin/editer?page=" + encodeURIComponent(route));
    if (!estPageProduit(route)) notFound();
    const page = manifeste[route];
    return (
      <Console csrf={session.csrf} actif="produits" enAttente={modifiees.length}>
        <p>
          <Link href="/admin/produits">← Toutes les réalisations</Link>
        </p>
        <h1 className="adm-titre-page">{page.libelle}</h1>
        <p>
          <Link className="adm-btn primaire" href={"/admin/editer?page=" + encodeURIComponent(route)}>
            Modifier la page dans l’éditeur visuel
          </Link>
        </p>
        <EditionProduit
          key={route}
          route={route}
          csrf={session.csrf}
          champs={{ textes: page.textes, images: page.images, blocs: page.blocs }}
          initial={brouillon.pages[route] ?? {}}
          partagees={Object.fromEntries(page.images.flatMap((im) => {
            const remplacement = brouillon.pages[ROUTE_IMAGES]?.images?.[im.src];
            return remplacement !== undefined ? [[im.src, remplacement]] : [];
          }))}
          services={brouillon.pages[route]?.services ?? []}
          domaines={DOMAINES.filter(([r]) => manifeste[r] !== undefined).map(([r, libelle]) => {
            const tuile = tuileProduit(route, r);
            return { route: r, libelle, present: tuile !== undefined, image: tuile?.image.src ?? null };
          })}
          nonPublie={modifiees.includes(route)}
          onglet={onglet === "textes" || onglet === "services" || onglet === "domaines" ? onglet : "images"}
        />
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
      <p className="adm-note">
        {cartes.length} réalisations. « Ajouter une réalisation » crée une nouvelle fiche (photo, description, caractéristiques) que vous composez ensuite dans l’éditeur ; « Modifier » ouvre la réalisation dans l’éditeur visuel.
      </p>
      <ListeProduits produits={cartes} csrf={session.csrf} groupes={groupes} groupesExistants={[...new Set(groupesDe(catalogue(brouillon)).map(groupeProduit))]} />
    </Console>
  );
}
