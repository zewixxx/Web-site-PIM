/* POST /admin/api/page : enregistre dans le brouillon les modifications d'une page (codée ou créée).
   Corps : { route, contenu, partagees? }. `partagees` : images remplacées sur toutes les pages qui les affichent ({ clé: image | null }). Seuls les champs réels de la page et les blocs valides sont retenus (voir normaliserPage). */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { enregistrerPage, normaliserPage, normaliserPartagees, pageManifeste } from "@/lib/server/contenu";
import { estObjet, lireBrouillon } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request);
  if (!estObjet(corps) || typeof corps.route !== "string") return reponseJson({ ok: false, message: "Page inconnue." }, 400);
  const brouillon = await lireBrouillon();
  const page = pageManifeste(corps.route, brouillon.pages);
  if (page === undefined) return reponseJson({ ok: false, message: "Page inconnue." }, 400);

  const contenu = await normaliserPage(corps.contenu, page, brouillon.pages[corps.route]);
  const partagees = await normaliserPartagees(corps.partagees);
  await enregistrerPage(corps.route, contenu, partagees);
  await journalAdmin(
    request.headers,
    "brouillon",
    `page ${corps.route} enregistrée (${Object.keys(contenu.textes ?? {}).length} texte(s), ${Object.keys(contenu.images ?? {}).length} image(s), ${(contenu.ajouts ?? []).length} bloc(s) ajouté(s)${Object.keys(partagees).length > 0 ? `, ${Object.keys(partagees).length} image(s) partagée(s)` : ""})`,
  );
  return reponseJson({ ok: true, contenu });
}
