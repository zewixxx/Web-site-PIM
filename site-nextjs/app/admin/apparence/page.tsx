/* /admin/apparence : menu de l'en-tête, pied de page, couleur principale et logo du site. */
import "../produits/produits.css";
import Console from "@/components/admin/Console";
import EditeurReglages from "@/components/admin/EditeurReglages";
import { reglagesEffectifs } from "@/lib/contenu/reglages";
import { ROUTE_REGLAGES } from "@/lib/contenu/types";
import { ecranProtege } from "@/lib/server/admin-ecrans";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { lireBrouillon } from "@/lib/server/contenu-lecture";

export default async function PageApparence({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  const { session, modifiees } = await ecranProtege();
  const { onglet } = await searchParams;
  const brouillon = await lireBrouillon();
  const pages = catalogue(brouillon);
  return (
    <Console csrf={session.csrf} actif="apparence" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Apparence du site</h1>
      <EditeurReglages
        csrf={session.csrf}
        initial={reglagesEffectifs(brouillon.pages[ROUTE_REGLAGES]?.reglages)}
        catalogue={pages}
        groupes={groupesDe(pages)}
        nonPublie={modifiees.includes(ROUTE_REGLAGES)}
        ongletInitial={onglet === "pied" || onglet === "theme" ? onglet : "menu"}
      />
    </Console>
  );
}
