/* POST /admin/api/reglages : enregistre dans le brouillon les réglages du site (menu, pied de page, couleur, logo).
   Corps : { reglages }. Publication avec /admin/api/publier { route: "_reglages" }. */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { enregistrerReglages } from "@/lib/server/contenu";
import { estObjet } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";
import { existeImage } from "@/lib/server/medias";
import { normaliserReglages } from "@/lib/contenu/valide";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request);
  if (!estObjet(corps)) return reponseJson({ ok: false, message: "Demande invalide." }, 400);
  const reglages = normaliserReglages(corps.reglages);
  for (const zone of [reglages.entete, reglages.pied]) {
    if (zone?.logo !== undefined && !(await existeImage(zone.logo))) delete zone.logo;
  }
  await enregistrerReglages(reglages);
  await journalAdmin(request.headers, "brouillon", "réglages du site enregistrés (menu, pied de page, apparence)");
  return reponseJson({ ok: true, reglages });
}
