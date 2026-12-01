/* POST /admin/api/pages : gestion des pages et produits créés dans l'administration.
   { action: "creer", titre, modele, groupe, resume?, image?, gabarit, route? }  -> { route }
   { action: "dupliquer", route, titre, nouvelle? }                              -> { route }
   { action: "renommer", route, nouvelle }                                       -> { route }
   { action: "compter", route }                                                  -> { liens } (liens qui mènent à cette page)
   { action: "supprimer", route }                                                suppression immédiate (version publiée archivée) */
import { revalidatePath } from "next/cache";
import { GABARITS } from "@/lib/contenu/gabarits";
import { routeCreeeValide, slugDe } from "@/lib/contenu/liens";
import { gardeEcriture, lireJson, reponseJson } from "@/lib/server/admin";
import { creerPage, dupliquerPage, liensVers, manifeste, renommerPageCreee, supprimerPageCreee } from "@/lib/server/contenu";
import { estObjet, lireBrouillon, lireContenu } from "@/lib/server/contenu-lecture";
import { journalAdmin } from "@/lib/server/journal";

const texte = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Première adresse libre construite à partir d'un titre : /mon-produit, /mon-produit-2… */
async function routeLibre(base: string): Promise<string> {
  const [bro, pub] = await Promise.all([lireBrouillon(), lireContenu("publie")]);
  for (let i = 1; i < 100; i++) {
    const route = routeCreeeValide(base + (i === 1 ? "" : "-" + i));
    if (route !== "" && !Object.hasOwn(manifeste, route) && bro.pages[route] === undefined && pub.pages[route] === undefined) return route;
  }
  return "";
}

export async function POST(request: Request): Promise<Response> {
  const garde = await gardeEcriture(request);
  if ("erreur" in garde) return garde.erreur;

  const corps = await lireJson(request, 20_000);
  if (!estObjet(corps) || typeof corps.action !== "string") return reponseJson({ ok: false, message: "Demande invalide." }, 400);
  const route = typeof corps.route === "string" ? corps.route : "";

  switch (corps.action) {
    case "creer": {
      const titre = texte(corps.titre, 120);
      if (titre === "") return reponseJson({ ok: false, message: "Donnez un titre à la page." }, 400);
      const modele = corps.modele === "produit" ? "produit" : "page";
      const gabarit = GABARITS.some((g) => g.id === corps.gabarit) ? String(corps.gabarit) : modele === "produit" ? "produit" : "texte";
      const slug = slugDe(titre);
      const demandee = typeof corps.route === "string" && corps.route.trim() !== "" ? routeCreeeValide(corps.route) : "";
      if (typeof corps.route === "string" && corps.route.trim() !== "" && demandee === "") return reponseJson({ ok: false, message: "Adresse invalide : lettres minuscules, chiffres et tirets seulement." }, 400);
      const cible = demandee !== "" ? demandee : await routeLibre(modele === "produit" && slug !== "" ? "/" + slug : "/" + (slug || "nouvelle-page"));
      if (cible === "") return reponseJson({ ok: false, message: "Impossible de trouver une adresse libre." }, 400);
      const lignes = Array.isArray(corps.lignes)
        ? corps.lignes.slice(0, 20).flatMap((l) => (estObjet(l) ? [{ cle: texte(l.cle, 80), valeur: texte(l.valeur, 300) }] : []))
        : [];
      const domaines = Array.isArray(corps.domaines) ? corps.domaines.filter((d): d is string => typeof d === "string").slice(0, 8) : [];
      const refus = await creerPage({
        route: cible,
        titre,
        modele,
        groupe: texte(corps.groupe, 60),
        resume: texte(corps.resume, 300),
        image: texte(corps.image, 200) || undefined,
        gabarit,
        description: texte(corps.description, 4000),
        lignes,
        domaines,
      });
      if (refus !== null) return reponseJson({ ok: false, message: refus }, 400);
      await journalAdmin(request.headers, "page", `${modele === "produit" ? "produit" : "page"} créé(e) : ${cible}`);
      return reponseJson({ ok: true, route: cible });
    }
    case "dupliquer": {
      const titre = texte(corps.titre, 120);
      if (titre === "") return reponseJson({ ok: false, message: "Donnez un titre à la copie." }, 400);
      const cible = typeof corps.nouvelle === "string" && corps.nouvelle.trim() !== "" ? routeCreeeValide(corps.nouvelle) : await routeLibre("/" + (slugDe(titre) || "copie"));
      if (cible === "") return reponseJson({ ok: false, message: "Adresse invalide." }, 400);
      const refus = await dupliquerPage(route, cible, titre);
      if (refus !== null) return reponseJson({ ok: false, message: refus }, 400);
      await journalAdmin(request.headers, "page", `page dupliquée : ${route} -> ${cible}`);
      return reponseJson({ ok: true, route: cible });
    }
    case "renommer": {
      const cible = routeCreeeValide(corps.nouvelle);
      if (cible === "") return reponseJson({ ok: false, message: "Adresse invalide : lettres minuscules, chiffres et tirets seulement." }, 400);
      const refus = await renommerPageCreee(route, cible);
      if (refus !== null) return reponseJson({ ok: false, message: refus }, 400);
      await journalAdmin(request.headers, "page", `adresse changée : ${route} -> ${cible}`);
      return reponseJson({ ok: true, route: cible });
    }
    case "compter":
      return reponseJson({ ok: true, liens: await liensVers(route) });
    case "supprimer": {
      if (!(await supprimerPageCreee(route))) return reponseJson({ ok: false, message: "Page introuvable (seules les pages créées dans l'administration peuvent être supprimées ; les autres se retirent du site)." }, 400);
      revalidatePath("/", "layout");
      await journalAdmin(request.headers, "page", `page supprimée : ${route}`);
      return reponseJson({ ok: true });
    }
    default:
      return reponseJson({ ok: false, message: "Action inconnue." }, 400);
  }
}
