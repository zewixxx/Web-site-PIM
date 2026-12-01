import type { Metadata } from "next";
import Header from "@/components/Header";
import PagesAjoutees from "@/components/PagesAjoutees";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/legal/plan-du-site";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Plan du site : toutes nos pages | PIM Industrie",
  },
  description: "Toutes les pages du site PIM Industrie : industrie, luxe et PLV, prestations, réalisations, contact et informations légales.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/legal/plan-du-site",
    languages: {
      fr: "https://www.pim-industrie.com/pages/legal/plan-du-site",
      "x-default": "https://www.pim-industrie.com/pages/legal/plan-du-site",
    },
  },
  openGraph: {
    title: "Plan du site : toutes nos pages | PIM Industrie",
    description: "Toutes les pages du site PIM Industrie : industrie, luxe et PLV, prestations, réalisations, contact et informations légales.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/legal/plan-du-site",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "Plan du site – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Plan du site : toutes nos pages | PIM Industrie",
    description: "Toutes les pages du site PIM Industrie : industrie, luxe et PLV, prestations, réalisations, contact et informations légales.",
    images: ["https://www.pim-industrie.com/img/facade-pim-accueil.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/legal/plan-du-site#page",
      url: "https://www.pim-industrie.com/pages/legal/plan-du-site",
      name: "Plan du site : toutes nos pages | PIM Industrie",
      description: "Toutes les pages du site PIM Industrie : industrie, luxe et PLV, prestations, réalisations, contact et informations légales.",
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
          name: "Plan du site",
          item: "https://www.pim-industrie.com/pages/legal/plan-du-site",
        },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header />
      <main id="main">
        <Blocs>
        <Bloc id="b1" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Plan du site</T></p>
            <h1><T k="t4">Plan du site</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap plan">
            <div>
              <h2><T k="t5">Le site</T></h2>
              <ul>
                <li><Lien k="l2" href="/"><T k="t6">Accueil</T></Lien></li>
                <li><Lien k="l3" href="/pages/entreprise/a-propos"><T k="t7">À propos</T></Lien></li>
                <li><Lien k="l4" href="/pages/entreprise/prestations"><T k="t8">Nos prestations</T></Lien></li>
                <li><Lien k="l5" href="/pages/industrie/industrie"><T k="t9">Industrie</T></Lien></li>
                <li><Lien k="l6" href="/pages/luxe/luxe"><T k="t10">{"Luxe & PLV"}</T></Lien></li>
                <li><Lien k="l7" href="/pages/entreprise/references"><T k="t11">Réalisations</T></Lien></li>
                <li><Lien k="l8" href="/pages/contact/contact"><T k="t12">Nous contacter</T></Lien></li>
              </ul>
            </div>
            <div>
              <h2><T k="t13">Nos prestations</T></h2>
              <ul>
                <li><Lien k="l9" href="/pages/savoir-faire/impression-numerique"><T k="t14">Impression numérique</T></Lien></li>
                <li><Lien k="l10" href="/pages/savoir-faire/gravure-aluminium"><T k="t15">Gravure sur aluminium</T></Lien></li>
              </ul>
            </div>
            <div>
              <h2><T k="t16">Industrie</T></h2>
              <ul>
                <li><Lien k="l11" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t17">Afficheur 7 segments</T></Lien></li>
                <li><Lien k="l12" href="/pages/industrie/circuit-souple"><T k="t18">Circuits souples</T></Lien></li>
                <li><Lien k="l13" href="/pages/industrie/claviers/clavier-capacitif"><T k="t19">Clavier capacitif</T></Lien></li>
                <li><Lien k="l14" href="/pages/industrie/claviers/clavier-gaufre"><T k="t20">Clavier gaufré</T></Lien></li>
                <li><Lien k="l15" href="/pages/industrie/claviers/clavier-plat"><T k="t21">Clavier plat</T></Lien></li>
                <li><Lien k="l16" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t22">Clavier rétroéclairé</T></Lien></li>
                <li><Lien k="l17" href="/pages/industrie/claviers/clavier-coupelles"><T k="t23">Clavier à coupelles</T></Lien></li>
                <li><Lien k="l18" href="/pages/industrie/claviers/clavier-elastomere"><T k="t24">Clavier élastomère</T></Lien></li>
                <li><Lien k="l19" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t25">Clavier électroluminescent</T></Lien></li>
                <li><Lien k="l20" href="/pages/industrie/claviers/clavier-etanche"><T k="t26">Clavier étanche IP65</T></Lien></li>
                <li><Lien k="l21" href="/pages/industrie/claviers/clavier-membrane"><T k="t27">Claviers à membrane</T></Lien></li>
                <li><Lien k="l22" href="/pages/industrie/face-avant-plastique"><T k="t28">Faces avant plastique</T></Lien></li>
                <li><Lien k="l23" href="/pages/industrie/facade-metal"><T k="t29">Façades et plaques métal</T></Lien></li>
                <li><Lien k="l24" href="/pages/industrie/plaque-constructeur"><T k="t30">Plaque constructeur</T></Lien></li>
                <li><Lien k="l25" href="/pages/industrie/lexan"><T k="t31">Le Lexan® (polycarbonate)</T></Lien></li>
                <li><Lien k="l26" href="/pages/industrie/electronique-imprimee"><T k="t32">Électronique imprimée</T></Lien></li>
              </ul>
            </div>
            <div>
              <h2><T k="t33">Domaines</T></h2>
              <ul>
                <li><Lien k="l27" href="/pages/industrie/domaines/domaine-automatisation"><T k="t34">Automatisation</T></Lien></li>
                <li><Lien k="l28" href="/pages/industrie/domaines/domaine-automobile"><T k="t35">Automobile</T></Lien></li>
                <li><Lien k="l29" href="/pages/industrie/domaines/domaine-aeronautique"><T k="t36">Aéronautique et défense</T></Lien></li>
                <li><Lien k="l30" href="/pages/industrie/domaines/domaine-machines-outils"><T k="t37">Machines-outils</T></Lien></li>
                <li><Lien k="l31" href="/pages/industrie/domaines/domaine-medical"><T k="t38">Médical</T></Lien></li>
                <li><Lien k="l32" href="/pages/industrie/domaines/domaine-nautique"><T k="t39">Nautique</T></Lien></li>
                <li><Lien k="l33" href="/pages/industrie/domaines/domaine-transports"><T k="t40">Transports</T></Lien></li>
                <li><Lien k="l34" href="/pages/industrie/domaines/domaine-electronique"><T k="t41">Électronique</T></Lien></li>
              </ul>
            </div>
            <div>
              <h2><T k="t42">{"Luxe & PLV"}</T></h2>
              <ul>
                <li><Lien k="l35" href="/pages/luxe/domage-resine"><T k="t43">Dômage résine</T></Lien></li>
                <li><Lien k="l36" href="/pages/luxe/plv"><T k="t44">PLV</T></Lien></li>
                <li><Lien k="l37" href="/pages/luxe/plv-lumineuse"><T k="t45">PLV lumineuse</T></Lien></li>
                <li><Lien k="l38" href="/pages/luxe/insert-parfum-cosmetique"><T k="t46">Parfums et cosmétiques</T></Lien></li>
                <li><Lien k="l39" href="/pages/luxe/presentoir-plexiglas"><T k="t47">Présentoir plexiglas</T></Lien></li>
                <li><Lien k="l40" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t48">Vins et spiritueux</T></Lien></li>
                <li><Lien k="l41" href="/pages/luxe/etiquette-plastique"><T k="t49">Étiquette plastique</T></Lien></li>
              </ul>
            </div>
            <div>
              <h2><T k="t50">Ressources</T></h2>
              <ul>
                <li><Lien k="l42" href="/pages/ressources/glossaire"><T k="t51">Glossaire</T></Lien></li>
                <li><Lien k="l43" href="/pages/ressources/guide-clavier-membrane"><T k="t52">Guide : choisir son clavier</T></Lien></li>
              </ul>
            </div>
            <div>
              <h2><T k="t53">Informations légales</T></h2>
              <ul>
                <li><Lien k="l44" href="/pages/legal/cga"><T k="t54">CGA</T></Lien></li>
                <li><Lien k="l45" href="/pages/legal/cgv"><T k="t55">CGV</T></Lien></li>
                <li><Lien k="l46" href="/pages/legal/mentions-legales"><T k="t56">Mentions légales</T></Lien></li>
                <li><Lien k="l47" href="/pages/legal/confidentialite"><T k="t57">Protection des données</T></Lien></li>
              </ul>
            </div>
          </div>
        </section>
        </Bloc>
      </Blocs>
        <PagesAjoutees />
      </main>
    </>
  );
}
