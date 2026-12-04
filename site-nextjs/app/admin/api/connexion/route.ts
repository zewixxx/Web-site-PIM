/* POST /admin/api/connexion : formulaire de la page /admin. Origine contrôlée, tentatives limitées, journal.
   Réponse : redirection 303 vers /admin (avec un code d'erreur en cas d'échec). */
import { NextResponse, type NextRequest } from "next/server";
import { administrationActive, connexionBloquee, effacerEchecs, identifiantsValides, noterEchec, ouvrirSession } from "@/lib/server/admin";
import { config } from "@/lib/server/config";
import { journalAdmin } from "@/lib/server/journal";
import { controleOrigine, estHttps, ipHash, nomCookieAdmin } from "@/lib/server/securite";

function vers(chemin: string): NextResponse {
  return new NextResponse(null, { status: 303, headers: { Location: chemin, "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!administrationActive()) return new NextResponse("Introuvable.", { status: 404 });
  const cfg = config().admin;

  const refus = controleOrigine(request, cfg.hotes);
  if (refus !== "") {
    await journalAdmin(request.headers, "refus", "connexion : " + refus);
    return new NextResponse("Requête refusée.", { status: 403 });
  }
  const lg = Number(request.headers.get("content-length") ?? "");
  if (!Number.isFinite(lg) || lg <= 0 || lg > 4096) return new NextResponse("Requête trop volumineuse.", { status: 413 });

  const ip = await ipHash(request.headers);
  if (await connexionBloquee(ip)) {
    await journalAdmin(request.headers, "bloque", "trop d'échecs de connexion : demande ignorée");
    return vers("/admin?e=bloque");
  }

  let utilisateur = "";
  let motDePasse = "";
  try {
    const form = await request.formData();
    utilisateur = String(form.get("identifiant") ?? "").slice(0, 100);
    motDePasse = String(form.get("mot_de_passe") ?? "").slice(0, 256);
  } catch {
    return vers("/admin?e=identifiants");
  }

  if (!(await identifiantsValides(utilisateur, motDePasse))) {
    await noterEchec(ip);
    await journalAdmin(request.headers, "echec", "identifiants incorrects");
    await new Promise((fin) => setTimeout(fin, 700));
    return vers("/admin?e=identifiants");
  }

  await effacerEchecs(ip);
  const valeur = await ouvrirSession();
  await journalAdmin(request.headers, "connexion", "connexion réussie");
  const reponse = vers("/admin");
  reponse.cookies.set(nomCookieAdmin(request), valeur, {
    httpOnly: true,
    secure: estHttps(request),
    sameSite: "strict",
    path: "/",
    maxAge: cfg.dureeSession,
  });
  return reponse;
}

export function GET(): NextResponse {
  return new NextResponse("Méthode non autorisée.", { status: 405, headers: { Allow: "POST" } });
}
