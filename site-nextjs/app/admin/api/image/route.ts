/* POST /admin/api/image : envoi d'une image pour un emplacement d'une page (multipart : fichier, route, k, recadrer).
   L'image est vérifiée et ré-encodée ; elle n'est publique qu'une fois la page publiée. */
import { gardeEcriture, reponseJson } from "@/lib/server/admin";
import { estPageProduit } from "@/lib/server/admin-ecrans";
import { manifesteEditeur } from "@/lib/server/contenu";
import { lireBrouillon } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";
import { imageValide } from "@/lib/contenu/liens";
import { ErreurImage, enregistrerImage, lireCadrage, lireRatio } from "@/lib/server/images";
import { lireOctetsImage } from "@/lib/server/medias";
import { config } from "@/lib/server/config";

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
  const route = String(form.get("route") ?? "");
  const cle = String(form.get("k") ?? "");
  const fichier = form.get("fichier");
  const source = imageValide(String(form.get("source") ?? ""));
  const pageChamps = manifesteEditeur(route);
  const champ = pageChamps !== undefined ? pageChamps.images.find((i) => i.k === cle) : undefined;
  /* photo d'un domaine (volet sans emplacement, vignette) : format donné par l'écran, borné */
  const photoDomaine = cle === "domaine" && (estPageProduit(route) || (await lireBrouillon()).pages[route]?.creee !== undefined);
  const cote = (nom: string, defaut: number) => Math.min(2560, Math.max(200, Math.round(Number(form.get(nom)) || defaut)));
  if (champ === undefined && !photoDomaine) return reponseJson({ ok: false, message: "Emplacement d’image inconnu." }, 400);

  let octets: Buffer | null = null;
  let nom: string | undefined;
  if (fichier instanceof File) {
    octets = Buffer.from(await fichier.arrayBuffer());
    nom = fichier.name;
  } else if (source !== "") {
    octets = await lireOctetsImage(source);
    nom = source.split("/").pop();
  }
  if (octets === null) return reponseJson({ ok: false, message: "Image manquante." }, 400);

  try {
    /* Toujours recadré au format de l'emplacement : la mise en page ne bouge pas.
       Si un cadrage est fourni, c'est la zone choisie dans l'éditeur qui est gardée. */
    const media = await enregistrerImage(octets, photoDomaine ? cote("largeur", 1600) : champ!.width, photoDomaine ? cote("hauteur", 1200) : champ!.height, true, { nom, cadrage: lireCadrage(form.get("cadrage")), ratio: lireRatio(form.get("ratio")) });
    await journalAdmin(request.headers, "image", `image ${media} envoyée pour ${route} (${cle})`);
    return reponseJson({ ok: true, media });
  } catch (e) {
    if (e instanceof ErreurImage) return reponseJson({ ok: false, message: e.message }, 422);
    await journalAdmin(request.headers, "erreur", "traitement d'image impossible");
    return reponseJson({ ok: false, message: "Traitement de l’image impossible." }, 500);
  }
}
