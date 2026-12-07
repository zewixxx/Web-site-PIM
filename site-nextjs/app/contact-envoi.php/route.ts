/* Point d'entrée du formulaire de contact (/contact-envoi.php, adresse conservée de l'ancien site).
   GET  ?jeton=1   : délivre un jeton anti-robot signé (JSON) + cookie lié
   GET  ?captcha=1 : nouvelle image du puzzle anti-robot ; POST ?captcha=1 : vérification de la pièce
   POST            : vérifie (dont le laissez-passer du puzzle) et envoie la demande à CONTACT_TO
   Les contrôles et l'envoi sont dans lib/server/contact.ts ; ce fichier ne fait que lire la requête et répondre. */
import { NextResponse, type NextRequest } from "next/server";
import { config } from "@/lib/server/config";
import { MSG_REFUS_ORIGINE, MSG_TECHNIQUE, traiterContact } from "@/lib/server/contact";
import { journal } from "@/lib/server/journal";
import { controleOrigine, estHttps, ipHash, maintenant, nomCookie, nonce, signer } from "@/lib/server/securite";
import { nouveau, verifier } from "@/lib/server/captcha";
import { envoyer } from "@/lib/server/mail";
import type { Valeur } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* En-têtes de sécurité de la réponse */
const ENTETES_API: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  "Referrer-Policy": "same-origin",
  "Permissions-Policy": "interest-cohort=(), camera=(), microphone=(), geolocation=()",
  "Cache-Control": "no-store, max-age=0",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Robots-Tag": "noindex, nofollow",
};


/** JSON avec < > & échappés (JSON_HEX_TAG | JSON_HEX_AMP) */
function json(corps: Record<string, Valeur>, statut: number, extra?: Record<string, string>): NextResponse {
  const texte = JSON.stringify(corps).replace(/</g, "\\u003C").replace(/>/g, "\\u003E").replace(/&/g, "\\u0026");
  return new NextResponse(texte, {
    status: statut,
    headers: { ...ENTETES_API, "Content-Type": "application/json; charset=utf-8", ...extra },
  });
}

function texte(corps: string, statut: number, extra?: Record<string, string>): NextResponse {
  return new NextResponse(corps, { status: statut, headers: { ...ENTETES_API, "Content-Type": "text/plain; charset=utf-8", ...extra } });
}

/** Réponse finale : JSON pour le JavaScript, redirection 303 (chemin interne fixe) sinon. */
function repondre(request: NextRequest, ok: boolean, message: string, code = 200, champ = ""): NextResponse {
  if (request.headers.get("x-requested-with") === "fetch") return json({ ok, message, champ }, code);
  const cfg = config();
  const page = ok ? cfg.pageMerci : cfg.pageErreur;
  return texte(ok ? "Merci." : "Erreur.", 303, { Location: page });
}

/* ===== GET ===== */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = request.nextUrl.searchParams;
  const h = request.headers;
  try {
    /* ?jeton=1 : délivrance d'un jeton signé */
    if (params.has("jeton")) {
      const cfg = config();
      const n = nonce(18);
      const ts = String(maintenant());
      const jeton = ts + "." + n + "." + (await signer("jeton|" + ts + "|" + n));
      const corps: Record<string, Valeur> = { jeton };
      if (cfg.mode === "fichier") corps.apercu = true;
      const rep = json(corps, 200);
      // Cookie lié au jeton (double vérification type CSRF) : HttpOnly, SameSite=Strict, Secure en HTTPS
      rep.cookies.set(nomCookie(request), await signer("cookie|" + n), {
        expires: new Date((maintenant() + cfg.delaiMax) * 1000),
        path: "/",
        secure: estHttps(request),
        httpOnly: true,
        sameSite: "strict",
      });
      return rep;
    }
    /* ?captcha=1 : nouvelle image du puzzle */
    if (params.has("captcha")) {
      const sfs = h.get("sec-fetch-site") ?? "";
      if (sfs !== "" && sfs !== "same-origin" && sfs !== "none") return json({ ok: false }, 403);
      const r = await nouveau(await ipHash(h));
      if (r.statut === 429) await journal(h, "limite", "captcha : trop d images demandees");
      return json(r.corps, r.statut);
    }
    return texte("Méthode non autorisée.", 405, { Allow: "POST, GET" });
  } catch (e) {
    await journal(h, "erreur", "exception " + (e instanceof Error ? e.name : "inconnue"));
    console.error("[contact]", e);
    return repondre(request, false, MSG_TECHNIQUE, 500);
  }
}

function longueur(request: NextRequest): number {
  const v = Number.parseInt(request.headers.get("content-length") ?? "", 10);
  return Number.isFinite(v) ? v : 0;
}

/** Corps de la requête : champs texte (le dernier l'emporte, comme $_POST) et présence de fichiers */
async function lireCorps(request: NextRequest): Promise<{ champs: Record<string, string>; fichiers: boolean }> {
  const champs: Record<string, string> = {};
  let fichiers = false;
  try {
    const fd = await request.formData();
    for (const [cle, v] of fd.entries()) {
      if (typeof v === "string") champs[cle] = v;
      else fichiers = true;
    }
  } catch {
    /* corps illisible : traité comme vide */
  }
  return { champs, fichiers };
}

/* ===== POST ===== */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const h = request.headers;
  const noter = (niveau: string, msg: string): Promise<void> => journal(h, niveau, msg);
  try {

    /* ?captcha=1 : vérification de la position de la pièce */
    if (request.nextUrl.searchParams.has("captcha")) {
      const lg = longueur(request);
      if (lg <= 0 || lg > 32768) return json({ ok: false }, 413);
      const refus = controleOrigine(request);
      if (refus) {
        await noter("refus", refus);
        return repondre(request, false, MSG_REFUS_ORIGINE, 403);
      }
      const { champs } = await lireCorps(request);
      const r = await verifier(
        { id: champs.id ?? "", x: champs.x ?? "", mode: champs.mode ?? "", trace: champs.trace ?? "" },
        await ipHash(h),
        noter,
      );
      return json(r.corps, r.statut);
    }

    const issue = await traiterContact(
      {
        longueur: longueur(request),
        lireCorps: () => lireCorps(request),
        refusOrigine: () => controleOrigine(request),
        cookie: request.cookies.get(nomCookie(request))?.value ?? "",
        ipHash: () => ipHash(h),
      },
      { envoyer, noter },
    );
    return repondre(request, issue.ok, issue.message, issue.code, issue.champ);
  } catch (e) {
    await noter("erreur", "exception " + (e instanceof Error ? e.name : "inconnue"));
    console.error("[contact]", e);
    return repondre(request, false, MSG_TECHNIQUE, 500);
  }
}

function nonAutorise(): NextResponse {
  return texte("Méthode non autorisée.", 405, { Allow: "POST, GET" });
}

export async function PUT(): Promise<NextResponse> {
  return nonAutorise();
}
export async function PATCH(): Promise<NextResponse> {
  return nonAutorise();
}
export async function DELETE(): Promise<NextResponse> {
  return nonAutorise();
}
