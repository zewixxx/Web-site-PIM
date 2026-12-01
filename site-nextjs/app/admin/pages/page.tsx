/* /admin/pages : liste de toutes les pages (codées et créées), comme l'écran « Pages » de WordPress. */
import Console from "@/components/admin/Console";
import ListePages from "@/components/admin/ListePages";
import { ecranProtege, lignesPages, ORDRE_GROUPES } from "@/lib/server/admin-ecrans";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { lireBrouillon } from "@/lib/server/contenu-lecture";

export default async function PagePages({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const { session, modifiees, publie } = await ecranProtege();
  const brouillon = await lireBrouillon();
  const filtre = (await searchParams).filtre === "brouillons" ? "brouillons" : "tous";
  return (
    <Console csrf={session.csrf} actif="pages" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Pages</h1>
      <ListePages key={filtre} pages={lignesPages(modifiees, brouillon, publie)} csrf={session.csrf} filtreInitial={filtre} ordreGroupes={ORDRE_GROUPES} groupes={groupesDe(catalogue(brouillon))} />
    </Console>
  );
}
