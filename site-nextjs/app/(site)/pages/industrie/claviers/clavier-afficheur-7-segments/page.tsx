import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-afficheur-7-segments";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier avec afficheur 7 segments sur mesure | PIM Industrie",
  },
  description: "Clavier à membrane avec afficheur 7 segments intégré : chiffres et lettres affichés dans le clavier, en moins de 2 mm d’épaisseur. Fabrication en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
    },
  },
  openGraph: {
    title: "Clavier avec afficheur 7 segments sur mesure | PIM Industrie",
    description: "Clavier à membrane avec afficheur 7 segments intégré : chiffres et lettres affichés dans le clavier, en moins de 2 mm d’épaisseur. Fabrication en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/7s.jpg",
        width: 900,
        height: 900,
        alt: "Le clavier à afficheur 7 segments – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier avec afficheur 7 segments sur mesure | PIM Industrie",
    description: "Clavier à membrane avec afficheur 7 segments intégré : chiffres et lettres affichés dans le clavier, en moins de 2 mm d’épaisseur. Fabrication en Alsace.",
    images: ["https://www.pim-industrie.com/img/7s.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
      name: "Clavier avec afficheur 7 segments sur mesure | PIM Industrie",
      description: "Clavier à membrane avec afficheur 7 segments intégré : chiffres et lettres affichés dans le clavier, en moins de 2 mm d’épaisseur. Fabrication en Alsace.",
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
          name: "Industrie",
          item: "https://www.pim-industrie.com/pages/industrie/industrie",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Claviers à membrane",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Afficheur 7 segments",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier à afficheur 7 segments",
      description: "Clavier à membrane avec afficheur 7 segments intégré : chiffres et lettres affichés dans le clavier, en moins de 2 mm d’épaisseur. Fabrication en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
      serviceType: "Le clavier à afficheur 7 segments",
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="industrie" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Afficheur 7 segments</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier à afficheur 7 segments</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Des chiffres et des lettres affichés directement dans le clavier, en moins de 2 mm d’épaisseur.</T></p>
                <div className="actions"><Lien k="l4" className="btn" href="/pages/contact/contact"><T k="t11">Nous contacter</T></Lien></div>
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
                <p className="k"><T k="t12">Ce que c’est</T></p>
                <p className="copy"><T k="t13">Un afficheur 7 segments, c’est sept segments lumineux, chacun relié à une LED. On les allume ou on les éteint pour former des chiffres, des lettres et des caractères simples, comme sur un réveil ou un four.</T></p>
                <p className="copy"><T k="t14">Nous l’intégrons dans le clavier à membrane, au plus près des touches.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">L’utilisateur lit une valeur là où il agit, sans écran séparé.</T></p>
                <p className="copy"><T k="t17">Taille, forme et couleur s’adaptent à votre façade.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/afficheur-7-segments-realisation-pim-industrie.webp" alt="Afficheur 7 segments, réalisation PIM Industrie" width="900" height="900" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t18">Spécifications</T></p>
              <h2><T k="t19">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t20">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t21">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l5" className="link" href="/pages/ressources/glossaire"><T k="t22">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l6" className="btn" href="/pages/contact/contact"><T k="t24">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t25">Affichage</T></th><td><T k="t26">7 segments, une LED par segment</T></td></tr>
                <tr><th scope="row"><T k="t27">Épaisseur</T></th><td><T k="t28">Moins de 2 mm</T></td></tr>
                <tr><th scope="row"><T k="t29">Personnalisation</T></th><td><T k="t30">Taille, forme et couleur</T></td></tr>
                <tr><th scope="row"><T k="t31">Étanchéité</T></th><td><T k="t32">IP65 en standard</T></td></tr>
                <tr><th scope="row"><T k="t33">Séries</T></th><td><T k="t34">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t35">Quantité minimale</T></th><td><T k="t36">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t37">Délai de prototype</T></th><td><T k="t38">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight" id="usages">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t39">Selon votre domaine</T></p>
                <h2><T k="t40">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t41">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-automatisation">
                <summary><T k="t42">Automatisation</T></summary>
                <div className="in">
                  <Img k="i2" src="/img/afficheur-7-segments-realisation-pim-industrie.webp" alt="Afficheur 7 segments, usage Automatisation" loading="lazy" width="900" height="900" />
                  <p><T k="t43">L’afficheur donne une valeur lue directement sur le clavier, en moins de 2 mm.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-automatisation"><T k="t44">Le domaine automatisation</T></Lien></p>
                </div>
              </details>
              <VoletsDomaines route={ROUTE} />
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t45">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l8" href="/pages/industrie/claviers/clavier-membrane"><T k="t46">Claviers à membrane</T></Lien><Lien k="l9" href="/pages/industrie/claviers/clavier-plat"><T k="t47">Clavier plat</T></Lien><Lien k="l10" href="/pages/industrie/claviers/clavier-coupelles"><T k="t48">Clavier à coupelles</T></Lien><Lien k="l11" href="/pages/industrie/claviers/clavier-gaufre"><T k="t49">Clavier gaufré</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t50">Clavier rétroéclairé</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t51">Clavier électroluminescent</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-capacitif"><T k="t52">Clavier capacitif</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-elastomere"><T k="t53">Clavier élastomère</T></Lien><Lien k="l16" href="/pages/industrie/claviers/clavier-etanche"><T k="t54">Clavier étanche IP65</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t55">Votre projet</T></p>
          <h2><T k="t56">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t57">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l17" className="btn white" href="/pages/contact/contact"><T k="t58">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
