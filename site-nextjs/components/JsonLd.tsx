/* Données structurées schema.org. Le titre et la description saisis dans l'administration y remplacent ceux d'origine. */
import type { Metadata } from "next";
import { seoJsonLd } from "@/lib/contenu/seo";

export type Json = string | number | boolean | null | readonly Json[] | { readonly [cle: string]: Json };

export default async function JsonLd({ data, route, meta }: { data: Json; route: string; meta: Metadata }) {
  const donnees = await seoJsonLd(route, meta, data);
  /* « < » échappé : le JSON ne peut pas refermer la balise script */
  const html = JSON.stringify(donnees).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: html }} />;
}
