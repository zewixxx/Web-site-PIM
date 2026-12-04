/* POST /admin/api/realisation : modifie UN emplacement d'une réalisation (brouillon) et renvoie la fiche à jour.
   { route, action: { type: "photo", lieu, photo: { media | src } | null }
                 | { type: "retirer", k, retirer } | { type: "cote", k, media? , enlever? }
                 | { type: "domaine", domaine, present } | { type: "texte-domaine", domaine, valeur }
                 | { type: "textes", textes: { <clé>: texte } } }
   lieu : { type: "image", k } | { type: "volet" | "vignette", domaine } */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { modifierRealisation, pagesModifiees, type ActionRealisation, type LieuPhoto } from "@/lib/server/contenu";
import { estObjet, lireBrouillon, lireContenu } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";
import { ficheRealisation } from "@/lib/server/realisation";

const chaine = (v: unknown): v is string => typeof v === "string" && v.length <= 300;

function lireLieu(v: unknown): LieuPhoto | null {
  if (!estObjet(v)) return null;
  if (v.type === "image" && chaine(v.k)) return { type: "image", k: v.k };
  if (v.type === "liste") return { type: "liste" };
  if ((v.type === "volet" || v.type === "vignette") && chaine(v.domaine)) return { type: v.type, domaine: v.domaine };
  return null;
}

function lireAction(v: unknown): ActionRealisation | null {
  if (!estObjet(v)) return null;
  if (v.type === "photo") {
    const lieu = lireLieu(v.lieu);
    if (lieu === null) return null;
    if (v.photo === null) return { type: "photo", lieu, photo: null };
    if (!estObjet(v.photo)) return null;
    return { type: "photo", lieu, photo: { media: chaine(v.photo.media) ? v.photo.media : undefined, src: chaine(v.photo.src) ? v.photo.src : undefined } };
  }
  if (v.type === "retirer" && chaine(v.k)) return { type: "retirer", k: v.k, retirer: v.retirer === true };
  if (v.type === "cote" && chaine(v.k)) return { type: "cote", k: v.k, media: chaine(v.media) ? v.media : undefined, enlever: Number.isInteger(v.enlever) && (v.enlever as number) >= 0 ? (v.enlever as number) : undefined };
  if (v.type === "domaine" && chaine(v.domaine)) return { type: "domaine", domaine: v.domaine, present: v.present === true };
  if (v.type === "texte-domaine" && chaine(v.domaine) && typeof v.valeur === "string") return { type: "texte-domaine", domaine: v.domaine, valeur: v.valeur };
  if (v.type === "textes" && estObjet(v.textes)) return { type: "textes", textes: v.textes };
  return null;
}

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 400_000);
  const action = estObjet(corps) ? lireAction(corps.action) : null;
  if (!estObjet(corps) || !chaine(corps.route) || action === null) return reponseJson({ ok: false, message: "Requête invalide." }, 400);

  const refus = await modifierRealisation(corps.route, action);
  if (refus !== null) return reponseJson({ ok: false, message: refus }, 400);
  await journalAdmin(request.headers, "brouillon", `réalisation ${corps.route} : ${action.type}`);
  const [brouillon, publie, modifiees] = await Promise.all([lireBrouillon(), lireContenu("publie"), pagesModifiees()]);
  return reponseJson({ ok: true, fiche: ficheRealisation(brouillon, publie, corps.route, modifiees) });
}
