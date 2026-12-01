/* POST /admin/api/deconnexion : révoque la session côté serveur et efface le cookie. */
import { NextResponse, type NextRequest } from "next/server";
import { administrationActive, fermerSession, sessionCourante } from "@/lib/server/admin";
import { config } from "@/lib/server/config";
import { journalAdmin } from "@/lib/server/journal";
import { controleOrigine, egal, estHttps, nomCookieAdmin } from "@/lib/server/securite";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!administrationActive()) return new NextResponse("Introuvable.", { status: 404 });
  if (controleOrigine(request, config().admin.hotes) !== "") return new NextResponse("Requête refusée.", { status: 403 });

  const session = await sessionCourante();
  if (session !== null) {
    const form = await request.formData().catch(() => null);
    if (!egal(String(form?.get("csrf") ?? ""), session.csrf)) return new NextResponse("Jeton de sécurité invalide.", { status: 403 });
    await fermerSession(session.cle);
    await journalAdmin(request.headers, "deconnexion", "déconnexion");
  }

  const reponse = new NextResponse(null, { status: 303, headers: { Location: "/admin", "Cache-Control": "no-store" } });
  reponse.cookies.set(nomCookieAdmin(request), "", { httpOnly: true, secure: estHttps(request), sameSite: "strict", path: "/", maxAge: 0 });
  return reponse;
}

export function GET(): NextResponse {
  return new NextResponse("Méthode non autorisée.", { status: 405, headers: { Allow: "POST" } });
}
