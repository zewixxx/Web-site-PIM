import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/luxe/plv";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "PLV luxe : présentoirs et chevalets | PIM Industrie",
  },
  description: "PLV sur mesure pour le luxe : présentoirs, chevalets et fourreaux en métal, plexiglas ou plastique, pour mettre le produit en scène. Fabrication en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/luxe/plv",
    languages: {
      fr: "https://www.pim-industrie.com/pages/luxe/plv",
      "x-default": "https://www.pim-industrie.com/pages/luxe/plv",
    },
  },
  openGraph: {
    title: "PLV luxe : présentoirs et chevalets | PIM Industrie",
    description: "PLV sur mesure pour le luxe : présentoirs, chevalets et fourreaux en métal, plexiglas ou plastique, pour mettre le produit en scène. Fabrication en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/luxe/plv",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/plv_presentoir_goldkenn1.jpg",
        width: 1600,
        height: 900,
        alt: "La publicité sur le lieu de vente – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PLV luxe : présentoirs et chevalets | PIM Industrie",
    description: "PLV sur mesure pour le luxe : présentoirs, chevalets et fourreaux en métal, plexiglas ou plastique, pour mettre le produit en scène. Fabrication en Alsace.",
    images: ["https://www.pim-industrie.com/img/plv_presentoir_goldkenn1.jpg"],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return seo(ROUTE, metadata);
}

const jsonLd: Json = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "Manufacturer"],
      "@id": "https://www.pim-industrie.com/#organisation",
      name: "PIM Industrie",
      url: "https://www.pim-industrie.com/",
      logo: "https://www.pim-industrie.com/img/logo_pim_industrie_aplat.png",
      image: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
      email: "info@pim-industrie.fr",
      telephone: "+33388586200",
      foundingDate: "1961",
      vatID: "FR64800998437",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Impasse Kohlgaerten",
        postalCode: "67390",
        addressLocality: "Marckolsheim",
        addressRegion: "Grand Est",
        addressCountry: "FR",
      },
      sameAs: ["https://www.linkedin.com/company/pim-industrie.com/"],
      description: "Concepteur et fabricant à Marckolsheim (Alsace) depuis 1961 : claviers à membrane, circuits souples, électronique imprimée, faces avant, plaques métal, étiquettes métal, dômage résine et PLV.",
      taxID: "80099843700019",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:00",
          closes: "12:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "13:00",
          closes: "16:00",
        },
      ],
      areaServed: ["FR", "DE", "EU"],
      knowsAbout: [
        "Clavier à membrane",
        "Clavier souple",
        "Clavier Lexan",
        "Clavier silicone",
        "Clavier étanche IP65",
        "Face avant plastique",
        "Plaque constructeur",
        "Circuit souple",
        "Électronique imprimée",
        "Sérigraphie industrielle",
        "Gravure laser",
        "Étiquette métal",
        "Dômage résine",
        "PLV lumineuse",
      ],
    },
    {
      "@type": "WebPage",
      "@id": "https://www.pim-industrie.com/pages/luxe/plv#page",
      url: "https://www.pim-industrie.com/pages/luxe/plv",
      name: "PLV luxe : présentoirs et chevalets | PIM Industrie",
      description: "PLV sur mesure pour le luxe : présentoirs, chevalets et fourreaux en métal, plexiglas ou plastique, pour mettre le produit en scène. Fabrication en Alsace.",
      inLanguage: "fr-FR",
      isPartOf: {
        "@type": "WebSite",
        "@id": "https://www.pim-industrie.com/#site",
        name: "PIM Industrie",
        url: "https://www.pim-industrie.com/",
      },
      about: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Accueil",
          item: "https://www.pim-industrie.com/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Luxe & PLV",
          item: "https://www.pim-industrie.com/pages/luxe/luxe",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "PLV",
          item: "https://www.pim-industrie.com/pages/luxe/plv",
        },
      ],
    },
    {
      "@type": "Service",
      name: "La publicité sur le lieu de vente",
      description: "PLV sur mesure pour le luxe : présentoirs, chevalets et fourreaux en métal, plexiglas ou plastique, pour mettre le produit en scène. Fabrication en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/luxe/plv",
      serviceType: "La publicité sur le lieu de vente",
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="luxe" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/luxe/luxe"><T k="t3">{"Luxe & PLV"}</T></Lien><span>/</span><T k="t5">PLV</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">{"Luxe & PLV · Lieu de vente"}</T></p>
                <h1><T k="t7">La publicité sur le lieu de vente</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Présentoirs, chevalets, fourreaux : la PLV met le produit en scène et crée l’écrin qui le révèle.</T></p>
                <div className="actions"><Lien k="l3" className="btn" href="/pages/contact/contact"><T k="t9">Nous contacter</T></Lien></div>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain" style={{ paddingTop: "56px" }}>
          <div className="wrap split start">
            <div>
              <div>
                <p className="k"><T k="t10">Ce que c’est</T></p>
                <p className="copy"><T k="t11">Présentoirs, chevalets, fourreaux, éléments de packaging ou de communication. Marquage par gravure (chimique ou laser) et par sérigraphie, sur aluminium, plexiglas ou plastique, en encres classiques, mates ou miroir.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t12">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t13">Donner du prestige à la marque, en s’adaptant au produit comme au lieu où il est présenté.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1661-presentoir-a-champagne-pim.webp" srcSet="/img/creations/IMG_1661-presentoir-a-champagne-pim-800.webp 800w, /img/creations/IMG_1661-presentoir-a-champagne-pim.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Présentoir à champagne, PIM Industrie" width="1086" height="1448" /><Img k="i2" className="photo" src="/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp" srcSet="/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges-800.webp 800w, /img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Présentoir de parfumerie à rideaux rouges, PIM Industrie" loading="lazy" width="1448" height="1086" /><Img k="i3" className="photo" src="/img/creations/IMG_1667-presentoir-de-pinceaux-dior.webp" srcSet="/img/creations/IMG_1667-presentoir-de-pinceaux-dior-800.webp 800w, /img/creations/IMG_1667-presentoir-de-pinceaux-dior.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Présentoir de pinceaux Dior, PIM Industrie" loading="lazy" width="1448" height="1086" /><Img k="i4" className="photo" src="/img/creations/IMG_1668-presentoir-de-crayons-dior.webp" srcSet="/img/creations/IMG_1668-presentoir-de-crayons-dior-800.webp 800w, /img/creations/IMG_1668-presentoir-de-crayons-dior.webp 1536w" sizes="(max-width: 900px) 100vw, 50vw" alt="Présentoir de crayons Dior, PIM Industrie" loading="lazy" width="1536" height="1024" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t14">Finitions</T></p>
              <h2><T k="t15">Ce que nous pouvons faire</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t16">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t17">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l4" className="link" href="/pages/ressources/glossaire"><T k="t18">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l5" className="btn" href="/pages/contact/contact"><T k="t20">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t21">Marquage</T></th><td><T k="t22">Gravure chimique ou laser, sérigraphie</T></td></tr>
                <tr><th scope="row"><T k="t23">Supports</T></th><td><T k="t24">Aluminium, plexiglas, plastique</T></td></tr>
                <tr><th scope="row"><T k="t25">Encres</T></th><td><T k="t26">Classiques, mates ou miroir</T></td></tr>
                <tr><th scope="row"><T k="t27">Formes</T></th><td><T k="t28">Présentoirs, chevalets, fourreaux, packaging</T></td></tr>
                <tr><th scope="row"><T k="t29">Séries</T></th><td><T k="t30">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t31">Quantité minimale</T></th><td><T k="t32">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t33">Délai</T></th><td><T k="t34">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t35">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l6" href="/pages/luxe/plv-lumineuse"><T k="t36">PLV lumineuse</T></Lien><Lien k="l7" href="/pages/luxe/presentoir-plexiglas"><T k="t37">Présentoir plexiglas</T></Lien><Lien k="l8" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t38">Vins et spiritueux</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t39">Votre projet</T></p>
          <h2><T k="t40">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t41">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l9" className="btn white" href="/pages/contact/contact"><T k="t42">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
