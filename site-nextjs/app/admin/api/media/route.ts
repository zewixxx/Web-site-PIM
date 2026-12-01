/* POST /admin/api/media : envoi d'une image dans la médiathèque (multipart : fichier). L'image est vérifiée, ré-encodée en WebP,
   réduite à 2560 px au plus ; elle n'est publique qu'une fois utilisée par du contenu publié. Réponse : { media, src }. */
import { gardeEcriture, reponseJson } from "@/lib/server/admin";
import { config } from "@/lib/server/config";
import { journalAdmin } from "@/lib/server/journal";
import { ErreurImage, enregistrerImage } from "@/lib/server/images";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  if (Number(request.headers.get("content-length") ?? "0") > config().admin.tailleImageMax + 65536) {
    return reponseJson({ ok: false, message: "Image trop lourde (8 Mo au maximum)." }, 413);
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reponseJson({ ok: false, message: "Envoi invalide." }, 400);
  }
  const fichier = form.get("fichier");
  if (!(fichier instanceof File)) return reponseJson({ ok: false, message: "Image manquante." }, 400);
  try {
    const media = await enregistrerImage(Buffer.from(await fichier.arrayBuffer()), 1600, 0, false, { nom: fichier.name, minimum: 48 });
    await journalAdmin(request.headers, "image", `image ${media} envoyée dans la médiathèque`);
    return reponseJson({ ok: true, media, src: `/media/${media}.webp` });
  } catch (e) {
    if (e instanceof ErreurImage) return reponseJson({ ok: false, message: e.message }, 422);
    await journalAdmin(request.headers, "erreur", "traitement d'image impossible");
    return reponseJson({ ok: false, message: "Traitement de l’image impossible." }, 500);
  }
}
