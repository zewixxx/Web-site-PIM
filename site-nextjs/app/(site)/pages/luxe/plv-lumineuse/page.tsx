import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/luxe/plv-lumineuse";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "PLV lumineuse sur mesure | PIM Industrie",
  },
  description: "PLV lumineuse sur mesure : présentoirs et coffrets éclairés par circuit souple lumineux, pour révéler le produit sur le lieu de vente. Fabrication en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
    languages: {
      fr: "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
      "x-default": "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
    },
  },
  openGraph: {
    title: "PLV lumineuse sur mesure | PIM Industrie",
    description: "PLV lumineuse sur mesure : présentoirs et coffrets éclairés par circuit souple lumineux, pour révéler le produit sur le lieu de vente. Fabrication en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/plv_led_bouteille_marie2.jpg",
        width: 1011,
        height: 1600,
        alt: "La PLV lumineuse – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PLV lumineuse sur mesure | PIM Industrie",
    description: "PLV lumineuse sur mesure : présentoirs et coffrets éclairés par circuit souple lumineux, pour révéler le produit sur le lieu de vente. Fabrication en Alsace.",
    images: ["https://www.pim-industrie.com/img/plv_led_bouteille_marie2.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/luxe/plv-lumineuse#page",
      url: "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
      name: "PLV lumineuse sur mesure | PIM Industrie",
      description: "PLV lumineuse sur mesure : présentoirs et coffrets éclairés par circuit souple lumineux, pour révéler le produit sur le lieu de vente. Fabrication en Alsace.",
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
          name: "PLV lumineuse",
          item: "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
        },
      ],
    },
    {
      "@type": "Service",
      name: "La PLV lumineuse",
      description: "PLV lumineuse sur mesure : présentoirs et coffrets éclairés par circuit souple lumineux, pour révéler le produit sur le lieu de vente. Fabrication en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/luxe/plv-lumineuse",
      serviceType: "La PLV lumineuse",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/luxe/luxe"><T k="t3">{"Luxe & PLV"}</T></Lien><span>/</span><T k="t5">PLV lumineuse</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">{"Luxe & PLV · Lieu de vente"}</T></p>
                <h1><T k="t7">La PLV lumineuse</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Quand la lumière s’ajoute à la signalétique, le produit se révèle.</T></p>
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
                <p className="copy"><T k="t11">Un circuit souple lumineux, fabriqué dans notre atelier, est intégré dans un coffret ou un présentoir. Les LED existent en toutes couleurs et en plusieurs intensités ; matières, polices et tailles de lettres sont personnalisables.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t12">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t13">Attirer l’œil, valoriser la marque et habiller le produit : la lumière semble sortir du coffret.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/plv-lumineuse-pour-une-bouteille.webp" srcSet="/img/plv-lumineuse-pour-une-bouteille-800.webp 800w, /img/plv-lumineuse-pour-une-bouteille.webp 1011w" sizes="(max-width: 900px) 100vw, 50vw" alt="PLV lumineuse, réalisation PIM Industrie" width="1011" height="1600" /><Img k="i2" className="photo" src="/img/plv-lumineuse-detail.webp" srcSet="/img/plv-lumineuse-detail-800.webp 800w, /img/plv-lumineuse-detail.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="PLV lumineuse, détail" loading="lazy" style={{ marginTop: "24px" }} width="1600" height="593" /></div>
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
                <tr><th scope="row"><T k="t21">Technologie</T></th><td><T k="t22">Circuit souple lumineux dans un coffret ou un présentoir</T></td></tr>
                <tr><th scope="row"><T k="t23">LED</T></th><td><T k="t24">Toutes couleurs, plusieurs intensités</T></td></tr>
                <tr><th scope="row"><T k="t25">Lettrage</T></th><td><T k="t26">Matières, polices et tailles personnalisables</T></td></tr>
                <tr><th scope="row"><T k="t27">Séries</T></th><td><T k="t28">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t29">Quantité minimale</T></th><td><T k="t30">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t31">Délai</T></th><td><T k="t32">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t33">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l6" href="/pages/luxe/plv"><T k="t34">PLV</T></Lien><Lien k="l7" href="/pages/luxe/presentoir-plexiglas"><T k="t35">Présentoir plexiglas</T></Lien><Lien k="l8" href="/pages/industrie/circuit-souple"><T k="t36">Circuits souples</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t37">Votre projet</T></p>
          <h2><T k="t38">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t39">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l9" className="btn white" href="/pages/contact/contact"><T k="t40">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
