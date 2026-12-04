/* POST /api/vue : compte une visite (corps { p: chemin, r: site d'origine }). Ignore l'administrateur connecté, les robots
   et les visiteurs qui ont demandé de ne pas être suivis ; n'accepte que les pages existantes du site. */
import { sessionCourante } from "@/lib/server/admin";
import { manifeste } from "@/lib/server/contenu";
import { estObjet, lireContenu } from "@/lib/server/contenu-lecture";
import { enregistrerVue } from "@/lib/server/stats";

const ROBOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|node-fetch/i;

export async function POST(request: Request): Promise<Response> {
  const fin = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  const lg = Number(request.headers.get("content-length") ?? "");
  if (!Number.isFinite(lg) || lg <= 0 || lg > 1000) return fin;
  if (request.headers.get("dnt") === "1" || ROBOTS.test(request.headers.get("user-agent") ?? "")) return fin;
  let corps: unknown;
  try {
    corps = JSON.parse(await request.text());
  } catch {
    return fin;
  }
  if (!estObjet(corps) || typeof corps.p !== "string") return fin;
  /* pages codées, ou pages créées dans l'administration et publiées */
  if (!Object.hasOwn(manifeste, corps.p) && (await lireContenu("publie")).pages[corps.p]?.creee === undefined) return fin;
  if ((await sessionCourante()) !== null) return fin;
  const origine = typeof corps.r === "string" && /^[a-z0-9.-]{1,80}$/i.test(corps.r) ? corps.r.toLowerCase() : "";
  await enregistrerVue(request.headers, corps.p, origine);
  return fin;
}
