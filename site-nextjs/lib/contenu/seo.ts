/* Titre et description modifiables : appliqués aux balises de la page (title, description, Open Graph, Twitter)
   et aux données structurées (JSON-LD), partout où la valeur d'origine apparaît. */
import "server-only";
import type { Metadata } from "next";
import { contenuCourant } from "./courant";
import { remplacerChaines } from "./types";

function titreDe(meta: Metadata): string | undefined {
  const t = meta.title;
  if (typeof t === "string") return t;
  if (t !== null && t !== undefined && "absolute" in t) return t.absolute;
  return undefined;
}

async function table(route: string, meta: Metadata): Promise<ReadonlyMap<string, string>> {
  const modif = (await contenuCourant()).pages[route]?.seo;
  const t = new Map<string, string>();
  if (modif === undefined) return t;
  const titre = titreDe(meta);
  if (titre !== undefined && modif.title !== undefined) t.set(titre, modif.title);
  if (typeof meta.description === "string" && modif.description !== undefined) t.set(meta.description, modif.description);
  return t;
}

export async function seo(route: string, meta: Metadata): Promise<Metadata> {
  return remplacerChaines(meta, await table(route, meta));
}

export async function seoJsonLd<T>(route: string, meta: Metadata, data: T): Promise<T> {
  return remplacerChaines(data, await table(route, meta));
}
