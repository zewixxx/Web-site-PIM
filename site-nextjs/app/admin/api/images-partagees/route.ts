/* POST /admin/api/images-partagees : images du site remplacées sur toutes les pages qui les affichent (brouillon).
   { action: "remplacer", changements: { <clé>: { media | src, alt? } | null } } : remplace (ou rétablit, avec null) ;
   { action: "synchroniser" } : regroupe les photos remplacées sur une seule page en remplacements partagés. */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { enregistrerPartagees, normaliserPartagees, synchroniserImages } from "@/lib/server/contenu";
import { estObjet } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 100_000);
  if (!estObjet(corps)) return reponseJson({ ok: false, message: "Requête invalide." }, 400);

  if (corps.action === "synchroniser") {
    const { synchronisees, conflits } = await synchroniserImages();
    await journalAdmin(request.headers, "brouillon", `images synchronisées sur toutes les pages : ${synchronisees} (${conflits.length} en conflit)`);
    return reponseJson({ ok: true, synchronisees, conflits });
  }
  if (corps.action === "remplacer") {
    const changements = await normaliserPartagees(corps.changements);
    if (Object.keys(changements).length === 0) return reponseJson({ ok: false, message: "Image inconnue ou illisible." }, 400);
    await enregistrerPartagees(changements);
    await journalAdmin(request.headers, "brouillon", `image(s) partagée(s) modifiée(s) : ${Object.keys(changements).join(", ")}`);
    return reponseJson({ ok: true, changements });
  }
  return reponseJson({ ok: false, message: "Action inconnue." }, 400);
}
