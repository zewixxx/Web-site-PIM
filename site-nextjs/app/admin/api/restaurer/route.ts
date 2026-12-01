/* POST /admin/api/restaurer : recharge une ancienne version publiée dans le brouillon (corps { nom }). */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { restaurer } from "@/lib/server/contenu";
import { estObjet } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 10_000);
  const nom = estObjet(corps) && typeof corps.nom === "string" ? corps.nom : "";
  if (!(await restaurer(nom))) return reponseJson({ ok: false, message: "Version introuvable." }, 404);
  await journalAdmin(request.headers, "brouillon", `version ${nom} rechargée dans le brouillon`);
  return reponseJson({ ok: true });
}
