/* POST /admin/api/produits-domaines : un produit dans un domaine d'activité (brouillon).
   { produit, domaine (clé : medical…), action: "presence", present } | { …, action: "photo", media? | src? (rien : photo par défaut) }
   | { …, action: "texte", valeur } */
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { modifierProduitDomaine, type ChangementDomaine } from "@/lib/server/contenu";
import { estObjet, lireBrouillon } from "@/lib/server/contenu-lecture";
import { DOMAINE_PAR_CLE } from "@/lib/contenu/domaines";
import { produitDansDomaine } from "@/lib/contenu/produits-domaines";
import { journalAdmin } from "@/lib/server/journal";

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 20_000);
  if (!estObjet(corps) || typeof corps.produit !== "string" || typeof corps.domaine !== "string") return reponseJson({ ok: false, message: "Requête invalide." }, 400);
  let changement: ChangementDomaine;
  if (corps.action === "presence") changement = { action: "presence", present: corps.present === true };
  else if (corps.action === "photo") changement = { action: "photo", media: typeof corps.media === "string" ? corps.media : undefined, src: typeof corps.src === "string" ? corps.src : undefined };
  else if (corps.action === "texte" && typeof corps.valeur === "string") changement = { action: "texte", valeur: corps.valeur };
  else return reponseJson({ ok: false, message: "Action inconnue." }, 400);

  const refus = await modifierProduitDomaine(corps.produit, corps.domaine, changement);
  if (refus !== null) return reponseJson({ ok: false, message: refus }, 400);
  await journalAdmin(request.headers, "brouillon", `produit ${corps.produit}, domaine ${corps.domaine} : ${changement.action}`);
  /* état à jour, pour que l'écran affiche exactement ce que verront les visiteurs */
  const infos = produitDansDomaine((await lireBrouillon()).pages, corps.produit, DOMAINE_PAR_CLE.get(corps.domaine)!);
  return reponseJson({ ok: true, infos });
}
