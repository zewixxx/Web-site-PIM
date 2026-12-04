/* POST /admin/api/services
   JSON { route, services } : enregistre la liste des services d’une page produit dans le brouillon.
   multipart (fichier) : envoie l’image d’un service et renvoie son identifiant. */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { estPageProduit } from "@/lib/server/admin-ecrans";
import { enregistrerServices, normaliserServices } from "@/lib/server/contenu";
import { estObjet } from "@/lib/server/contenu-lecture";
import { config } from "@/lib/server/config";
import { journalAdmin } from "@/lib/server/journal";
import { ErreurImage, enregistrerImage } from "@/lib/server/images";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const type = request.headers.get("content-type") ?? "";
  if (type.includes("multipart/form-data")) return envoyerImage(request);

  const corps = await lireJson(request);
  if (!estObjet(corps) || typeof corps.route !== "string" || !estPageProduit(corps.route)) {
    return reponseJson({ ok: false, message: "Fiche réalisation inconnue." }, 400);
  }
  const services = await normaliserServices(corps.services);
  if (services === null) return reponseJson({ ok: false, message: "Un service doit avoir un nom et une description." }, 400);

  await enregistrerServices(corps.route, services);
  await journalAdmin(request.headers, "brouillon", `services de ${corps.route} : ${services.length}`);
  return reponseJson({ ok: true, services });
}

async function envoyerImage(request: Request): Promise<Response> {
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
    const media = await enregistrerImage(Buffer.from(await fichier.arrayBuffer()), 1280, 720, true);
    await journalAdmin(request.headers, "image", `image ${media} envoyée pour un service`);
    return reponseJson({ ok: true, media });
  } catch (e) {
    if (e instanceof ErreurImage) return reponseJson({ ok: false, message: e.message }, 422);
    return reponseJson({ ok: false, message: "Traitement de l’image impossible." }, 500);
  }
}
