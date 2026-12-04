/* Ancienne adresse « Réalisations par domaine » : tout se fait désormais dans « Réalisations ». */
import { redirect } from "next/navigation";
import { DOMAINES } from "@/lib/contenu/domaines";

export default async function PageDomaines({ searchParams }: { searchParams: Promise<{ domaine?: string }> }) {
  const { domaine } = await searchParams;
  redirect("/admin/produits?domaine=" + (DOMAINES.find((d) => d.cle === domaine)?.cle ?? DOMAINES[0].cle));
}
