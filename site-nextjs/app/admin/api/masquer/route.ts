/* POST /admin/api/masquer
   JSON { routes: string[], masquee: boolean } : retire des pages ou des produits du site (404 pour les visiteurs) ou les réaffiche.
   Effet immédiat, réversible ; rien n’est effacé. L'accueil et les pages du formulaire de contact ne peuvent pas être retirés. */
import { revalidatePath } from "next/cache";
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { PAGES_PROTEGEES, pageExiste } from "@/lib/server/admin-ecrans";
import { definirVisibilite } from "@/lib/server/contenu";
import { estObjet } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request);
  if (!estObjet(corps) || typeof corps.masquee !== "boolean" || !Array.isArray(corps.routes) || corps.routes.length === 0 || corps.routes.length > 60) {
    return reponseJson({ ok: false, message: "Demande invalide." }, 400);
  }
  const routes = [...new Set(corps.routes)];
  if (!routes.every((r): r is string => typeof r === "string" && r.startsWith("/"))) return reponseJson({ ok: false, message: "Page inconnue." }, 400);
  for (const r of routes) {
    if (!(await pageExiste(r))) return reponseJson({ ok: false, message: "Page inconnue." }, 400);
    if (corps.masquee && PAGES_PROTEGEES.has(r)) return reponseJson({ ok: false, message: "L’accueil et les pages du formulaire de contact ne peuvent pas être retirés du site." }, 400);
  }
  await definirVisibilite(routes, corps.masquee);
  revalidatePath("/", "layout");
  await journalAdmin(request.headers, "page", `${corps.masquee ? "retrait du site" : "réaffichage"} : ${routes.join(", ")}`);
  return reponseJson({ ok: true });
}
