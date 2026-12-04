/* /admin/api/medias
   GET  : médiathèque (images envoyées avec leur nombre d'utilisations, et photos déjà présentes sur le site).
   POST { action: "supprimer", id } : supprime une image envoyée si aucun contenu (brouillon, publié, versions archivées) ne l'utilise.
   POST { action: "retirer", id }   : retire l'image de tout le brouillon (chaque emplacement revient à sa photo d'origine),
                                      puis efface le fichier s'il ne sert plus nulle part (sinon : effacé plus tard par « purger »).
   POST { action: "purger" }        : supprime toutes les images envoyées qui ne servent nulle part. */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { administrationActive, gardeEcriture, lireJson, reponseJson, sessionCourante } from "@/lib/server/admin";
import { dossierHistorique, estObjet, identifiantsMedias, lireBrouillon, lireContenu, normaliserContenu } from "@/lib/server/contenu-lecture";
import { emplacementsMedia, retirerMediaPartout } from "@/lib/server/contenu";
import { journalAdmin } from "@/lib/server/journal";
import { imagesDuSite, listerMedias, supprimerMedia } from "@/lib/server/medias";
import { ID_MEDIA } from "@/lib/contenu/types";

/** Nombre d'utilisations de chaque image envoyée : brouillon et publié (comptés), versions archivées (protègent l'image). */
async function usages(): Promise<{ brouillon: Map<string, number>; protegees: Set<string> }> {
  const [pub, bro] = await Promise.all([lireContenu("publie"), lireBrouillon()]);
  const compte = new Map<string, number>();
  for (const id of [...identifiantsMedias(bro), ...identifiantsMedias(pub)]) compte.set(id, (compte.get(id) ?? 0) + 1);
  const protegees = new Set(compte.keys());
  try {
    for (const nom of await readdir(dossierHistorique())) {
      try {
        identifiantsMedias(normaliserContenu(JSON.parse(await readFile(path.join(dossierHistorique(), nom), "utf8")))).forEach((id) => protegees.add(id));
      } catch {
        /* version illisible : ignorée */
      }
    }
  } catch {
    /* pas encore d'historique */
  }
  return { brouillon: compte, protegees };
}

export async function GET(): Promise<Response> {
  if (!administrationActive() || (await sessionCourante()) === null) return reponseJson({ ok: false, message: "Session expirée : reconnectez-vous." }, 401);
  const [medias, site, u, brouillon] = await Promise.all([listerMedias(), imagesDuSite(), usages(), lireBrouillon()]);
  return reponseJson({
    ok: true,
    medias: medias.map((m) => ({ ...m, src: `/media/${m.id}.webp`, utilisations: u.brouillon.get(m.id) ?? 0, protegee: u.protegees.has(m.id), emplacements: emplacementsMedia(brouillon, m.id) })),
    site,
  });
}

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;
  const corps = await lireJson(request, 10_000);
  if (!estObjet(corps)) return reponseJson({ ok: false, message: "Demande invalide." }, 400);
  const u = await usages();

  if (corps.action === "supprimer") {
    const id = typeof corps.id === "string" ? corps.id : "";
    if (!ID_MEDIA.test(id)) return reponseJson({ ok: false, message: "Image inconnue." }, 400);
    if (u.protegees.has(id)) return reponseJson({ ok: false, message: "Cette image est utilisée par du contenu (ou par une version archivée) : retirez-la d'abord des pages." }, 409);
    await supprimerMedia(id);
    await journalAdmin(request.headers, "image", `image ${id} supprimée`);
    return reponseJson({ ok: true });
  }
  if (corps.action === "retirer") {
    const id = typeof corps.id === "string" ? corps.id : "";
    if (!ID_MEDIA.test(id)) return reponseJson({ ok: false, message: "Image inconnue." }, 400);
    const retirees = await retirerMediaPartout(id);
    const apres = await usages();
    const supprimee = !apres.protegees.has(id);
    if (supprimee) await supprimerMedia(id);
    await journalAdmin(request.headers, "image", `image ${id} retirée de ${retirees} emplacement(s) du brouillon${supprimee ? ", fichier supprimé" : ""}`);
    return reponseJson({ ok: true, retirees, supprimee });
  }
  if (corps.action === "purger") {
    /* une image envoyée depuis moins d'une heure peut être en cours de pose (pas encore enregistrée) : on la garde */
    const recente = Date.now() - 3_600_000;
    const inutiles = (await listerMedias()).filter((m) => !u.protegees.has(m.id) && Date.parse(m.ajoute) < recente);
    for (const m of inutiles) await supprimerMedia(m.id);
    await journalAdmin(request.headers, "image", `${inutiles.length} image(s) inutilisée(s) supprimée(s)`);
    return reponseJson({ ok: true, supprimees: inutiles.length });
  }
  return reponseJson({ ok: false, message: "Action inconnue." }, 400);
}
