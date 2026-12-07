/* Anciennes adresses du site (403 / 410 / 301) traitées avant toute page.
   Chemin décodé, sans « / » initial, testé règle par règle dans l'ordre de lib/redirections.ts. */
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { FICHIERS_SENSIBLES, REGLES, ROUTES } from "@/lib/redirections";
import { createHash } from "node:crypto";
import { config as configServeur } from "@/lib/server/config";
import { egal, signer } from "@/lib/server/securite";

/* En-têtes de sécurité, posés aussi sur les réponses 301/403/410 produites ici */
const EN_TETES: ReadonlyArray<[string, string]> = [
  ["X-Content-Type-Options", "nosniff"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["Strict-Transport-Security", "max-age=31536000"],
  ["X-Frame-Options", "SAMEORIGIN"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"],
];

function origineSite(): string {
  const brut = process.env.SITE_URL ?? "https://www.pim-industrie.com";
  try {
    return new URL(brut).origin;
  } catch {
    return "https://www.pim-industrie.com";
  }
}

function avecEnTetes(rep: NextResponse): NextResponse {
  for (const [cle, valeur] of EN_TETES) rep.headers.set(cle, valeur);
  return rep;
}

function texte(statut: 403 | 410): NextResponse {
  const corps = statut === 403 ? "Accès interdit." : "Cette page n’existe plus.";
  return avecEnTetes(
    new NextResponse(corps, { status: statut, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }),
  );
}

function rediriger(cible: string, requete: string): NextResponse {
  const [chemin, ancre] = cible.split("#", 2);
  const url = origineSite() + chemin + requete + (ancre !== undefined ? "#" + ancre : "");
  return avecEnTetes(NextResponse.redirect(url, 301));
}

/* Fiches retirées du site depuis l'administration (data/contenu/publie.json), relues quand le fichier change */
let memoire: { mtime: number; routes: Set<string> } | null = null;

async function pagesMasquees(): Promise<Set<string>> {
  /* dossier de données connu seulement à l'exécution : rien à embarquer au build */
  const chemin = path.join(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATA_DIR ?? "data"), "contenu", "publie.json");
  try {
    const { mtimeMs } = await stat(chemin);
    if (memoire?.mtime === mtimeMs) return memoire.routes;
    const brut = JSON.parse(await readFile(chemin, "utf8")) as { pages?: Record<string, { masquee?: boolean }> };
    const routes = new Set(
      Object.entries(brut.pages ?? {})
        .filter(([, p]) => p?.masquee === true)
        .map(([r]) => r),
    );
    memoire = { mtime: mtimeMs, routes };
    return routes;
  } catch {
    return new Set();
  }
}

/* Aperçu d'une fiche retirée : le cookie de Next.js ne suffit pas (n'importe qui peut poser un cookie de ce nom) ;
   il faut aussi le cookie d'administration : signature HMAC vérifiée, et session encore ouverte (lecture seule de
   admin-sessions.json, mêmes durées que lib/server/admin.ts). */
async function apercuAdmin(request: NextRequest): Promise<boolean> {
  if (!request.cookies.has("__prerender_bypass")) return false;
  const valeur = request.cookies.get("__Host-pim_admin")?.value || request.cookies.get("pim_admin")?.value || "";
  const [id = "", signature = ""] = valeur.split(".");
  if (id.length !== 43 || signature === "") return false;
  try {
    if (!egal(signature, await signer("admin|" + id))) return false;
    const cfg = configServeur();
    const sessions = JSON.parse(await readFile(path.join(cfg.dossierDonnees, "admin-sessions.json"), "utf8")) as Record<string, { c?: number; v?: number }>;
    const s = sessions[createHash("sha256").update(id).digest("hex")];
    const maintenant = Math.floor(Date.now() / 1000);
    return s !== undefined && maintenant - Number(s.c) <= cfg.admin.dureeSession && maintenant - Number(s.v) <= cfg.admin.inactivite;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  /* Le site n'utilise que GET, HEAD, POST et OPTIONS : TRACE, PUT, DELETE, PATCH… sont refusés d'emblée */
  if (!["GET", "HEAD", "POST", "OPTIONS"].includes(request.method)) {
    return avecEnTetes(new NextResponse("Méthode non autorisée.", { status: 405, headers: { Allow: "GET, HEAD, POST, OPTIONS", "Cache-Control": "no-store" } }));
  }
  const uri = request.nextUrl.pathname;
  let chemin: string;
  try {
    chemin = decodeURIComponent(uri).replace(/^\//, "");
  } catch {
    return texte(403);
  }
  const requete = request.nextUrl.search;

  for (const regle of REGLES) {
    if (!regle.motif.test(chemin)) continue;
    switch (regle.type) {
      case "interdit":
        if (regle.sauf !== undefined && uri === regle.sauf) continue;
        return texte(403);
      case "disparu":
        return texte(410);
      case "redirection":
        return rediriger(regle.cible, regle.garderRequete ? requete : "");
      case "pages-html": {
        const route = "/" + chemin.replace(/\.html$/, "");
        if (ROUTES.has(route)) return rediriger(route, requete);
        continue;
      }
    }
  }
  if (FICHIERS_SENSIBLES.test(chemin)) return texte(403);
  /* Une seule adresse par page : « /page/ » -> « /page » (301, paramètres conservés) */
  if (uri.length > 1 && uri.endsWith("/")) return rediriger(uri.replace(/\/+$/, "") || "/", requete);
  /* Fiche retirée du site : 404 pour les visiteurs (l'aperçu de l'administration, en mode brouillon, reste possible) */
  if (uri.startsWith("/pages/") && (await pagesMasquees()).has(uri) && !(await apercuAdmin(request))) {
    return avecEnTetes(NextResponse.rewrite(new URL("/page-retiree", request.url), { status: 404 }));
  }
  return NextResponse.next();
}

export const config = {
  /* Tout sauf les fichiers internes de Next.js (/_next/…), qui ne sont pas des adresses du site */
  matcher: ["/((?!_next/).*)"],
};
