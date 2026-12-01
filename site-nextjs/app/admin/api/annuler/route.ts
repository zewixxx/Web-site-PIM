/* POST /admin/api/annuler : abandonne les modifications non publiées d'une page (corps { route }) ou de tout le site (corps {}). */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { pageExiste } from "@/lib/server/admin-ecrans";
import { annulerBrouillon, manifeste } from "@/lib/server/contenu";
import { estObjet, lireContenu } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 10_000);
  const route = estObjet(corps) && typeof corps.route === "string" ? corps.route : undefined;
  if (route !== undefined && !(await pageExiste(route))) return reponseJson({ ok: false, message: "Page inconnue." }, 400);
  /* une page créée et jamais publiée n'a pas de version précédente : « abandonner » la ferait disparaître */
  if (route !== undefined && !Object.hasOwn(manifeste, route) && (await lireContenu("publie")).pages[route] === undefined && route !== "_reglages" && route !== "_images") {
    return reponseJson({ ok: false, message: "Cette page n’a jamais été publiée : supprimez-la plutôt." }, 400);
  }

  await annulerBrouillon(route);
  await journalAdmin(request.headers, "brouillon", route === undefined ? "brouillon abandonné (tout le site)" : `brouillon abandonné (${route})`);
  return reponseJson({ ok: true });
}
