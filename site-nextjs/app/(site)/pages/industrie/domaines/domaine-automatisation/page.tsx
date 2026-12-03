import type { Metadata } from "next";
import Header from "@/components/Header";
import GrilleDomaine from "@/components/GrilleDomaine";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/domaines/domaine-automatisation";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Claviers et faces avant pour l’automatisme | PIM Industrie",
  },
  description: "Pupitres et automatismes : claviers à coupelles, rétroéclairage, afficheurs et faces avant sur mesure, lisibles et robustes. Fabrication PIM en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
      "x-default": "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
    },
  },
  openGraph: {
    title: "Claviers et faces avant pour l’automatisme | PIM Industrie",
    description: "Pupitres et automatismes : claviers à coupelles, rétroéclairage, afficheurs et faces avant sur mesure, lisibles et robustes. Fabrication PIM en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/domaine-automatisation-clavier.jpg",
        width: 1280,
        height: 720,
        alt: "Automatisation – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Claviers et faces avant pour l’automatisme | PIM Industrie",
    description: "Pupitres et automatismes : claviers à coupelles, rétroéclairage, afficheurs et faces avant sur mesure, lisibles et robustes. Fabrication PIM en Alsace.",
    images: ["https://www.pim-industrie.com/img/domaine-automatisation-clavier.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation#page",
      url: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
      name: "Claviers et faces avant pour l’automatisme | PIM Industrie",
      description: "Pupitres et automatismes : claviers à coupelles, rétroéclairage, afficheurs et faces avant sur mesure, lisibles et robustes. Fabrication PIM en Alsace.",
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
          name: "Domaines",
          item: "https://www.pim-industrie.com/pages/industrie/industrie#domaines",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Automatisation",
          item: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Automatisation",
      description: "Pupitres et automatismes : claviers à coupelles, rétroéclairage, afficheurs et faces avant sur mesure, lisibles et robustes. Fabrication PIM en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-automatisation",
      serviceType: "Automatisation",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/industrie#domaines"><T k="t5">Domaines</T></Lien><span>/</span><T k="t7">Automatisation</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Domaine</T></p>
                <h1><T k="t9">Automatisation</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Sur un pupitre, l’interface doit être lisible et robuste : clic des coupelles, rétroéclairage, afficheurs et faces avant sur mesure.</T></p>
                <div className="chips"><span><T k="t11">Clic à coupelles</T></span><span><T k="t12">Afficheur 7 segments</T></span><span><T k="t13">Rétroéclairage</T></span></div>
                <div className="actions"><Lien k="l4" className="btn" href="/pages/contact/contact"><T k="t14">Nous contacter</T></Lien><a className="btn line" href="#produits"><T k="t15">Voir les produits adaptés</T></a></div>
              </div>
            </div>
            <Img k="i1" className="photo hero-img" src="/img/claviers-a-membrane-usage-automatisation.webp" srcSet="/img/claviers-a-membrane-usage-automatisation-800.webp 800w, /img/claviers-a-membrane-usage-automatisation.webp 1280w" sizes="(max-width: 1168px) calc(100vw - 48px), 1120px" alt="Interface PIM dans le domaine Automatisation, visuel d’illustration" width="1280" height="720" />
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain">
          <div className="wrap">
            <h2 className="sr"><T k="t16">Vos questions sur ce secteur</T></h2>
            <div className="qa">
              <article>
                <h3><T k="t17">Est-ce possible ?</T></h3>
                <p><T k="t18">Oui. Le clavier et la face avant sont conçus autour du geste de l’opérateur.</T></p>
              </article>
              <article>
                <h3><T k="t19">En combien de temps ?</T></h3>
                <p><T k="t20">Prototype, puis industrialisation. Le délai dépend de la pièce : il est précisé au devis.</T></p>
              </article>
              <article>
                <h3><T k="t21">Avec quelles garanties ?</T></h3>
                <p><T k="t22">Un système qualité certifié ISO 9001, la traçabilité de chaque série et le contrôle de toutes les pièces avant expédition.</T></p>
              </article>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band" id="produits">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t23">Produits adaptés</T></p>
                <h2><T k="t24">Ce que nous fabriquons pour ce secteur.</T></h2>
              </div>
              <p className="copy"><T k="t25">Chaque fiche détaille les options et, quand c’est utile, l’usage propre à votre domaine.</T></p>
            </div>
            <GrilleDomaine route={ROUTE} />
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t41">Votre projet</T></p>
          <h2><T k="t42">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t43">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l5" className="btn white" href="/pages/contact/contact"><T k="t44">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
