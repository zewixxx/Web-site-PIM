/* POST /admin/api/publier : rend le brouillon public (l'ancienne version est archivée) et régénère les pages.
   Corps { route } : publie cette seule page (ou les réglages du site avec « _reglages ») ; corps {} : publie tout ce qui est modifié. */
import { revalidatePath } from "next/cache";
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { pageExiste } from "@/lib/server/admin-ecrans";
import { publier } from "@/lib/server/contenu";
import { estObjet } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 10_000);
  const route = estObjet(corps) && typeof corps.route === "string" ? corps.route : undefined;
  if (route !== undefined && !(await pageExiste(route))) return reponseJson({ ok: false, message: "Page inconnue." }, 400);

  const { pages } = await publier(route === undefined ? undefined : [route]);
  if (pages.length > 0) revalidatePath("/", "layout");
  await journalAdmin(request.headers, "publication", pages.length === 0 ? "aucune modification à publier" : `publication : ${pages.join(", ")}`);
  return reponseJson({ ok: true, pages });
}
