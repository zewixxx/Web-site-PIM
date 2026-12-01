/* Point d'entrée du formulaire de contact (/contact-envoi.php, adresse conservée de l'ancien site).
   GET  ?jeton=1   : délivre un jeton anti-robot signé (JSON) + cookie lié
   GET  ?captcha=1 : nouvelle image du puzzle anti-robot ; POST ?captcha=1 : vérification de la pièce
   POST            : vérifie (dont le laissez-passer du puzzle) et envoie la demande à CONTACT_TO */
import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { config } from "@/lib/server/config";
import { journal } from "@/lib/server/journal";
import { controleOrigine, egal, estHttps, ipHash, maintenant, nomCookie, nonce, signer } from "@/lib/server/securite";
import { etat, horodatages } from "@/lib/server/store";
import { nouveau, passConsommer, passValide, verifier } from "@/lib/server/captcha";
import { CHAMPS_AUTORISES, valider } from "@/lib/server/validation";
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

const MSG_TECHNIQUE =
  "Le message n’a pas pu être envoyé pour une raison technique. Appelez-nous au 03 88 58 62 00 ou écrivez à info@pim-industrie.fr.";
const MSG_MERCI = "Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées.";
const MSG_REFUS_ORIGINE = "Envoi refusé. Merci d’utiliser le formulaire du site.";
const MSG_EXPIRE = "La page a expiré. Rechargez-la (touche F5) puis renvoyez votre message.";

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
    const cfg = config();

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

    /* Contrôles de taille (texte seul : aucune pièce jointe acceptée) */
    const lg = longueur(request);
    if (lg <= 0 || lg > cfg.tailleMaxOctets) {
      await noter("refus", "taille requete " + lg);
      return repondre(request, false, "Votre envoi est trop volumineux ou incomplet. Raccourcissez votre message et réessayez.", 413);
    }
    const { champs, fichiers } = await lireCorps(request);
    if (Object.keys(champs).length === 0) {
      await noter("refus", "taille requete " + lg);
      return repondre(request, false, "Votre envoi est trop volumineux ou incomplet. Raccourcissez votre message et réessayez.", 413);
    }

    /* Contrôle d'origine */
    const refus = controleOrigine(request);
    if (refus) {
      await noter("refus", refus);
      return repondre(request, false, MSG_REFUS_ORIGINE, 403);
    }

    /* Champs attendus uniquement */
    const autorises: readonly string[] = CHAMPS_AUTORISES;
    if (Object.keys(champs).some((k) => !autorises.includes(k))) {
      await noter("refus", "champ inattendu");
      return repondre(request, false, "Le formulaire envoyé n’est pas valide. Rechargez la page et réessayez.", 400);
    }
    /* Aucune pièce jointe acceptée : toute requête contenant un fichier est refusée (le fichier n'est jamais écrit) */
    if (fichiers) {
      await noter("refus", "fichier joint refuse");
      return repondre(
        request,
        false,
        "Les pièces jointes ne sont pas acceptées par ce formulaire. Envoyez vos fichiers par e-mail à info@pim-industrie.fr.",
        400,
      );
    }

    /* Pot de miel : un humain ne voit pas ce champ */
    if ((champs.website ?? "") !== "") {
      await noter("spam", "pot de miel rempli");
      return repondre(request, true, MSG_MERCI); // faux succès
    }

    /* Jeton signé : délai minimum, expiration, cookie lié, usage unique */
    const parts = (champs.jeton ?? "").split(".");
    const cookie = request.cookies.get(nomCookie(request))?.value ?? "";
    if (
      parts.length !== 3 ||
      !/^[0-9]+$/.test(parts[0]) ||
      !/^[A-Za-z0-9_-]{24}$/.test(parts[1]) ||
      !egal(await signer("jeton|" + parts[0] + "|" + parts[1]), parts[2]) ||
      !egal(await signer("cookie|" + parts[1]), cookie)
    ) {
      await noter("refus", "jeton invalide ou cookie absent");
      return repondre(request, false, MSG_EXPIRE, 400);
    }
    const age = maintenant() - Number.parseInt(parts[0], 10);
    if (age < cfg.delaiMin) {
      await noter("spam", "envoi trop rapide " + age + "s");
      return repondre(request, false, "Envoi trop rapide. Patientez quelques secondes puis réessayez.", 429);
    }
    if (age > cfg.delaiMax) {
      await noter("refus", "jeton expire");
      return repondre(request, false, MSG_EXPIRE, 400);
    }

    /* Limitation de débit (par IP + globale) */
    const ipKey = await ipHash(h);
    const t = maintenant();
    const limite = await etat("limites", (d) => {
      for (const k of Object.keys(d)) {
        const l = horodatages(d[k]).filter((x) => x > t - 86400);
        if (l.length) d[k] = l;
        else delete d[k];
      }
      // Toutes les tentatives (même refusées) sont comptées : 20 max par IP sur 10 minutes
      const essais = horodatages(d["essai:" + ipKey]).filter((x) => x > t - 600);
      essais.push(t);
      d["essai:" + ipKey] = essais;
      if (essais.length > 20) return "essais";
      const ipListe = horodatages(d[ipKey]);
      const glob = horodatages(d._global);
      const dix = ipListe.filter((x) => x > t - 600).length;
      if (dix >= cfg.limiteIp10min || ipListe.length >= cfg.limiteIpJour) return "ip";
      if (glob.length >= cfg.limiteGlobaleJour) return "global";
      return "";
    });
    if (limite !== "") {
      await noter("limite", "depassement " + limite);
      return repondre(request, false, "Trop d’envois en peu de temps. Réessayez plus tard, ou écrivez directement à info@pim-industrie.fr.", 429);
    }

    /* Captcha puzzle : laissez-passer signé, non expiré (consommé plus bas, après la validation des champs) */
    const passNonce = await passValide(champs.captcha);
    if (passNonce === null) {
      await noter("refus", "captcha : laissez-passer absent, invalide ou expire");
      return repondre(request, false, "Faites glisser la pièce du puzzle à sa place, puis renvoyez votre message.", 400, "captcha");
    }

    /* Validation des champs (zod) */
    const v = valider(champs, cfg.maxLiens);
    if (!v.ok) {
      if (v.spam) await noter("spam", v.spam);
      return repondre(request, false, v.message, 422, v.champ);
    }

    /* Captcha : le laissez-passer ne sert qu'une fois */
    if (!(await passConsommer(passNonce))) {
      await noter("refus", "captcha : laissez-passer deja utilise");
      return repondre(request, false, "La vérification a déjà servi. Refaites le puzzle, puis renvoyez votre message.", 400, "captcha");
    }

    /* Usage unique du jeton (anti-rejeu) */
    const dejaUtilise = await etat("jetons-utilises", (d) => {
      for (const k of Object.keys(d)) {
        const x = d[k];
        if (typeof x !== "number" || !Number.isInteger(x) || x < t - cfg.delaiMax) delete d[k];
      }
      const id = createHash("sha256").update(parts[1]).digest("hex");
      if (id in d) return true;
      d[id] = t;
      return false;
    });
    if (dejaUtilise) {
      await noter("refus", "jeton deja utilise");
      return repondre(request, false, "Ce formulaire a déjà été envoyé. Rechargez la page pour envoyer un nouveau message.", 400);
    }

    /* Envoi (ou enregistrement en mode fichier) */
    try {
      await envoyer(v.demande);
    } catch (e) {
      await noter("erreur", "echec de l envoi (" + (e instanceof Error ? e.message : "inconnu") + ")");
      console.error("[contact] envoi", e);
      return repondre(request, false, MSG_TECHNIQUE, 500);
    }

    await etat("limites", (d) => {
      d[ipKey] = [...horodatages(d[ipKey]), t];
      d._global = [...horodatages(d._global), t];
    });
    if (cfg.mode === "fichier") {
      await noter("ok", "mode fichier : message de test enregistre (aucun e-mail envoye)");
      return repondre(request, true, "Aperçu : le formulaire fonctionne. Message de test enregistré dans data/boite-test (aucun e-mail envoyé).");
    }
    await noter("ok", "message envoye");
    return repondre(request, true, MSG_MERCI);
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
