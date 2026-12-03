import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-electroluminescent";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier électroluminescent sur mesure | PIM Industrie",
  },
  description: "Clavier à membrane électroluminescent : une lampe imprimée, développée et fabriquée chez PIM, pour une lumière douce et uniforme derrière le décor.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
    },
  },
  openGraph: {
    title: "Clavier électroluminescent sur mesure | PIM Industrie",
    description: "Clavier à membrane électroluminescent : une lampe imprimée, développée et fabriquée chez PIM, pour une lumière douce et uniforme derrière le décor.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/mg_48542.jpg",
        width: 1600,
        height: 1192,
        alt: "Le clavier électroluminescent – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier électroluminescent sur mesure | PIM Industrie",
    description: "Clavier à membrane électroluminescent : une lampe imprimée, développée et fabriquée chez PIM, pour une lumière douce et uniforme derrière le décor.",
    images: ["https://www.pim-industrie.com/img/mg_48542.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
      name: "Clavier électroluminescent sur mesure | PIM Industrie",
      description: "Clavier à membrane électroluminescent : une lampe imprimée, développée et fabriquée chez PIM, pour une lumière douce et uniforme derrière le décor.",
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
          name: "Clavier électroluminescent",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier électroluminescent",
      description: "Clavier à membrane électroluminescent : une lampe imprimée, développée et fabriquée chez PIM, pour une lumière douce et uniforme derrière le décor.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
      serviceType: "Le clavier électroluminescent",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Clavier électroluminescent</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier électroluminescent</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Une lampe imprimée, développée et fabriquée chez nous, pour une lumière douce et uniforme derrière le décor.</T></p>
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
                <p className="copy"><T k="t13">La lampe est imprimée en sérigraphie sur un film souple : une couche de phosphore prise entre deux couches conductrices. Un faible courant suffit à produire une lumière froide et régulière.</T></p>
                <p className="copy"><T k="t14">Elle fonctionne aussi bien sur une surface plane que courbe, puis elle est intégrée au clavier à membrane.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">L’éclairage consomme peu, reste très fin et ne limite ni la forme ni la couleur.</T></p>
                <p className="copy"><T k="t17">C’est une solution élégante quand toute une zone doit s’allumer de façon homogène.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/clavier-electroluminescent-realisation-pim-industrie.webp" srcSet="/img/clavier-electroluminescent-realisation-pim-industrie-800.webp 800w, /img/clavier-electroluminescent-realisation-pim-industrie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Clavier électroluminescent, réalisation PIM Industrie" width="1600" height="1192" /></div>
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
                <tr><th scope="row"><T k="t25">Technologie</T></th><td><T k="t26">Lampe électroluminescente sérigraphiée sur film souple</T></td></tr>
                <tr><th scope="row"><T k="t27">Fabrication</T></th><td><T k="t28">Lampe développée et fabriquée par PIM</T></td></tr>
                <tr><th scope="row"><T k="t29">Lumière</T></th><td><T k="t30">Froide et uniforme, sur surface plane ou courbe</T></td></tr>
                <tr><th scope="row"><T k="t31">Consommation</T></th><td><T k="t32">Faible</T></td></tr>
                <tr><th scope="row"><T k="t33">Étanchéité</T></th><td><T k="t34">IP65 en standard</T></td></tr>
                <tr><th scope="row"><T k="t35">Séries</T></th><td><T k="t36">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t37">Quantité minimale</T></th><td><T k="t38">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t39">Délai de prototype</T></th><td><T k="t40">Sur devis</T></td></tr>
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
                <p className="k"><T k="t41">Selon votre domaine</T></p>
                <h2><T k="t42">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t43">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-aeronautique">
                <summary><T k="t44">Aéronautique et défense</T></summary>
                <div className="in">
                  <Img k="i2" src="/img/clavier-electroluminescent-realisation-pim-industrie.webp" srcSet="/img/clavier-electroluminescent-realisation-pim-industrie-800.webp 800w, /img/clavier-electroluminescent-realisation-pim-industrie.webp 1600w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier électroluminescent, usage Aéronautique et défense" loading="lazy" width="1600" height="1192" />
                  <p><T k="t45">La lampe imprimée éclaire la façade de façon uniforme, plane ou courbe.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-aeronautique"><T k="t46">Le domaine aéronautique et défense</T></Lien></p>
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
            <p className="k"><T k="t47">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l8" href="/pages/industrie/claviers/clavier-membrane"><T k="t48">Claviers à membrane</T></Lien><Lien k="l9" href="/pages/industrie/claviers/clavier-plat"><T k="t49">Clavier plat</T></Lien><Lien k="l10" href="/pages/industrie/claviers/clavier-coupelles"><T k="t50">Clavier à coupelles</T></Lien><Lien k="l11" href="/pages/industrie/claviers/clavier-gaufre"><T k="t51">Clavier gaufré</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t52">Clavier rétroéclairé</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t53">Afficheur 7 segments</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-capacitif"><T k="t54">Clavier capacitif</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-elastomere"><T k="t55">Clavier élastomère</T></Lien><Lien k="l16" href="/pages/industrie/claviers/clavier-etanche"><T k="t56">Clavier étanche IP65</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t57">Votre projet</T></p>
          <h2><T k="t58">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t59">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l17" className="btn white" href="/pages/contact/contact"><T k="t60">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
