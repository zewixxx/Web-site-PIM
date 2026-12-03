import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/ressources/guide-clavier-membrane";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Guide : choisir son clavier à membrane | PIM Industrie",
  },
  description: "Six questions pour choisir son clavier à membrane : environnement, sensation, éclairage, options, matériaux et série. Le guide du fabricant PIM Industrie.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
    languages: {
      fr: "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
      "x-default": "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
    },
  },
  openGraph: {
    title: "Guide : choisir son clavier à membrane | PIM Industrie",
    description: "Six questions pour choisir son clavier à membrane : environnement, sensation, éclairage, options, matériaux et série. Le guide du fabricant PIM Industrie.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "Choisir son clavier à membrane – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Guide : choisir son clavier à membrane | PIM Industrie",
    description: "Six questions pour choisir son clavier à membrane : environnement, sensation, éclairage, options, matériaux et série. Le guide du fabricant PIM Industrie.",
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
      "@id": "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane#page",
      url: "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
      name: "Guide : choisir son clavier à membrane | PIM Industrie",
      description: "Six questions pour choisir son clavier à membrane : environnement, sensation, éclairage, options, matériaux et série. Le guide du fabricant PIM Industrie.",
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
          name: "Choisir son clavier à membrane",
          item: "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Choisir son clavier à membrane",
      description: "Six questions pour choisir son clavier à membrane : environnement, sensation, éclairage, options, matériaux et série. Le guide du fabricant PIM Industrie.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane",
      serviceType: "Choisir son clavier à membrane",
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.pim-industrie.com/pages/ressources/guide-clavier-membrane#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Dans quel environnement le clavier va-t-il vivre ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Poussière, projections, nettoyage, extérieur. Tous nos claviers à membrane sont conçus étanches, IP65 en standard : étanches à la poussière et protégés contre les jets d’eau. Voir le clavier étanche IP65.",
          },
        },
        {
          "@type": "Question",
          name: "Quelle sensation sous le doigt ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Une légère pression (clavier plat), un clic net (clavier à coupelles), des touches en relief (clavier gaufré), du silicone (clavier élastomère) ou aucune touche mécanique (clavier capacitif).",
          },
        },
        {
          "@type": "Question",
          name: "Faut-il de la lumière ou un affichage ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "LED de puissance (clavier rétroéclairé), lampe imprimée à lumière uniforme (clavier électroluminescent), ou chiffres et lettres (afficheur 7 segments).",
          },
        },
        {
          "@type": "Question",
          name: "Quelles options intégrer ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "LED, micro-switch, blindage électromagnétique ou électrostatique, guide-doigt, composants CMS, circuit chauffant. Elles s’ajoutent à la plupart des claviers.",
          },
        },
        {
          "@type": "Question",
          name: "Quelle façade, quels matériaux ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Polycarbonate (Lexan®) ou polyester, à partir de 0,5 mm, décor sérigraphié. Pour un clavier capacitif, une façade non conductrice : du verre trempé de 3 mm ou plus est conseillé pour un usage intensif.",
          },
        },
        {
          "@type": "Question",
          name: "Quelle série, quel prototype ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "De la petite à la grande série, avec un prototype avant de lancer. Quantités et délais sont précisés au devis.",
          },
        },
      ],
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Choisir son clavier à membrane</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Guide</T></p>
                <h1><T k="t7">Choisir son clavier à membrane</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Six questions à se poser avant de nous décrire votre besoin. Chaque réponse oriente vers un type de clavier et ses options.</T></p>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="band" style={{ marginTop: "56px" }}>
          <div className="wrap">
            <h2 className="sr"><T k="t9">Les questions à se poser</T></h2>
            <div className="guide">
              <article>
                <div>
                  <h3><T k="t10">Dans quel environnement le clavier va-t-il vivre ?</T></h3>
                  <p><T k="t11">Poussière, projections, nettoyage, extérieur. Tous nos claviers à membrane sont conçus étanches, IP65 en standard : étanches à la poussière et protégés contre les jets d’eau. Voir le</T>{" "}<Lien k="l3" href="/pages/industrie/claviers/clavier-etanche"><T k="t12">clavier étanche IP65</T></Lien>.</p>
                </div>
              </article>
              <article>
                <div>
                  <h3><T k="t14">Quelle sensation sous le doigt ?</T></h3>
                  <p><T k="t15">Une légère pression (</T><Lien k="l4" href="/pages/industrie/claviers/clavier-plat"><T k="t16">clavier plat</T></Lien><T k="t17">), un clic net (</T><Lien k="l5" href="/pages/industrie/claviers/clavier-coupelles"><T k="t18">clavier à coupelles</T></Lien><T k="t19">), des touches en relief (</T><Lien k="l6" href="/pages/industrie/claviers/clavier-gaufre"><T k="t20">clavier gaufré</T></Lien><T k="t21">), du silicone (</T><Lien k="l7" href="/pages/industrie/claviers/clavier-elastomere"><T k="t22">clavier élastomère</T></Lien><T k="t23">) ou aucune touche mécanique (</T><Lien k="l8" href="/pages/industrie/claviers/clavier-capacitif"><T k="t24">clavier capacitif</T></Lien>).</p>
                </div>
              </article>
              <article>
                <div>
                  <h3><T k="t26">Faut-il de la lumière ou un affichage ?</T></h3>
                  <p><T k="t27">LED de puissance (</T><Lien k="l9" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t28">clavier rétroéclairé</T></Lien><T k="t29">), lampe imprimée à lumière uniforme (</T><Lien k="l10" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t30">clavier électroluminescent</T></Lien><T k="t31">), ou chiffres et lettres (</T><Lien k="l11" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t32">afficheur 7 segments</T></Lien>).</p>
                </div>
              </article>
              <article>
                <div>
                  <h3><T k="t34">Quelles options intégrer ?</T></h3>
                  <p><T k="t35">LED, micro-switch, blindage électromagnétique ou électrostatique, guide-doigt, composants CMS, circuit chauffant. Elles s’ajoutent à la plupart des claviers.</T></p>
                </div>
              </article>
              <article>
                <div>
                  <h3><T k="t36">Quelle façade, quels matériaux ?</T></h3>
                  <p><T k="t37">Polycarbonate (Lexan®) ou polyester, à partir de 0,5 mm, décor sérigraphié. Pour un clavier capacitif, une façade non conductrice : du verre trempé de 3 mm ou plus est conseillé pour un usage intensif.</T></p>
                </div>
              </article>
              <article>
                <div>
                  <h3><T k="t38">Quelle série, quel prototype ?</T></h3>
                  <p><T k="t39">De la petite à la grande série, avec un prototype avant de lancer. Quantités et délais sont précisés au devis.</T></p>
                </div>
              </article>
            </div>
            <div className="actions"><Lien k="l12" className="btn" href="/pages/contact/contact"><T k="t40">Nous contacter</T></Lien><Lien k="l13" className="btn line" href="/pages/industrie/claviers/clavier-membrane#comparer"><T k="t41">Comparer les claviers</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t42">Votre projet</T></p>
          <h2><T k="t43">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t44">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l14" className="btn white" href="/pages/contact/contact"><T k="t45">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
