/* POST /admin/api/apercu : active ou quitte l'aperçu du brouillon sur le site public (cookie de contournement de Next.js).
   Activer demande une session administrateur ; quitter est libre (il ne fait que retirer le cookie). */
import { draftMode } from "next/headers";
import { administrationActive, gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { config } from "@/lib/server/config";
import { estObjet } from "@/lib/server/contenu-lecture";
import { controleOrigine } from "@/lib/server/securite";

export async function POST(request: Request): Promise<Response> {
  const corps = await lireJson(request, 1000);
  const action = estObjet(corps) ? corps.action : undefined;

  if (action === "quitter") {
    if (!administrationActive() || controleOrigine(request, config().admin.hotes) !== "") return reponseJson({ ok: false }, 403);
    (await draftMode()).disable();
    return reponseJson({ ok: true });
  }
  if (action === "activer") {
    const garde = await gardeEcriture(request);
    if ("erreur" in garde) return garde.erreur;
    (await draftMode()).enable();
    return reponseJson({ ok: true });
  }
  return reponseJson({ ok: false, message: "Action inconnue." }, 400);
}
