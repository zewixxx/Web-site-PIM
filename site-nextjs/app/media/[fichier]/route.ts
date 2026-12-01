/* GET /media/<id>.webp et /media/<id>-800.webp : images envoyées depuis l'administration.
   Servies à tout le monde seulement si le contenu publié les utilise ; sinon (brouillon) à l'administrateur connecté. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { sessionCourante } from "@/lib/server/admin";
import { dossierMedias, mediasPublies } from "@/lib/server/contenu-lecture";

const NOM = /^([a-f0-9]{24})(-800)?\.webp$/;

export async function GET(_request: Request, { params }: { params: Promise<{ fichier: string }> }): Promise<Response> {
  const { fichier } = await params;
  const m = NOM.exec(fichier);
  if (m === null) return new Response("Introuvable.", { status: 404 });

  const publie = (await mediasPublies()).has(m[1]);
  if (!publie && (await sessionCourante()) === null) return new Response("Introuvable.", { status: 404 });

  let octets: Buffer;
  try {
    octets = await readFile(path.join(dossierMedias(), fichier));
  } catch {
    /* une petite image n'a pas de version 800 px : la version principale la remplace (image réutilisée dans un grand emplacement) */
    try {
      if (m[2] === undefined) throw new Error();
      octets = await readFile(path.join(dossierMedias(), m[1] + ".webp"));
    } catch {
      return new Response("Introuvable.", { status: 404 });
    }
  }
  return new Response(new Uint8Array(octets), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": publie ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}
