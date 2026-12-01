/* Pages et produits créés dans l'administration : tout leur contenu est dans leurs blocs (data/contenu).
   L'adresse (« /mon-produit ») est celle choisie à la création ; toute autre adresse inconnue répond 404.
   Les pages codées (app/(site)/pages/…) ont leur propre fichier et passent avant celle-ci. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { apercuActif, contenuCourant } from "@/lib/contenu/courant";
import { imageValide, routeCreeeValide } from "@/lib/contenu/liens";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

async function charger(slug: string[]) {
  const route = routeCreeeValide("/" + slug.join("/"));
  if (route === "") return null;
  const page = (await contenuCourant()).pages[route];
  if (page?.creee === undefined) return null;
  if (page.masquee === true && !(await apercuActif())) return null;
  return { route, page, meta: page.creee };
}

function urlImage(src: string | undefined): string | undefined {
  return src !== undefined && imageValide(src) !== "" ? SITE + src : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const d = await charger((await params).slug);
  if (d === null) return {};
  const titre = d.page.seo?.title ?? `${d.meta.titre} | PIM Industrie`;
  const description = d.page.seo?.description ?? d.meta.resume;
  const url = SITE + d.route;
  const image = urlImage(d.meta.image);
  return {
    title: { absolute: titre },
    description,
    robots: d.meta.noindex === true ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    alternates: { canonical: url, languages: { fr: url, "x-default": url } },
    openGraph: { title: titre, description, type: "website", locale: "fr_FR", url, siteName: "PIM Industrie", images: image !== undefined ? [{ url: image }] : undefined },
    twitter: { card: image !== undefined ? "summary_large_image" : "summary", title: titre, description, images: image !== undefined ? [image] : undefined },
  };
}

export default async function PageCreee({ params }: { params: Promise<{ slug: string[] }> }) {
  const d = await charger((await params).slug);
  if (d === null) notFound();
  const { Blocs } = champs(d.route);
  const url = SITE + d.route;
  const jsonLd: Json = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url + "#page",
        url,
        name: d.page.seo?.title ?? `${d.meta.titre} | PIM Industrie`,
        inLanguage: "fr-FR",
        isPartOf: { "@type": "WebSite", "@id": SITE + "/#site", name: "PIM Industrie", url: SITE + "/" },
        about: { "@id": SITE + "/#organisation" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE + "/" },
          { "@type": "ListItem", position: 2, name: d.meta.titre, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <JsonLd route={d.route} meta={{}} data={jsonLd} />
      <Header route={d.route} />
      <main id="main">
        <Blocs>{[]}</Blocs>
      </main>
    </>
  );
}
