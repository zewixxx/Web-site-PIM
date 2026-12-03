import type { Metadata } from "next";
import Header from "@/components/Header";
import GrilleDomaine from "@/components/GrilleDomaine";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/domaines/domaine-aeronautique";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Claviers et façades pour l’aéronautique | PIM Industrie",
  },
  description: "Claviers rétroéclairés ou électroluminescents, faces avant et plaques d’identification pour l’aéronautique et la défense. Chaque pièce est contrôlée.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
      "x-default": "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
    },
  },
  openGraph: {
    title: "Claviers et façades pour l’aéronautique | PIM Industrie",
    description: "Claviers rétroéclairés ou électroluminescents, faces avant et plaques d’identification pour l’aéronautique et la défense. Chaque pièce est contrôlée.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/domaine-aeronautique-clavier.jpg",
        width: 1280,
        height: 720,
        alt: "Aéronautique et défense – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Claviers et façades pour l’aéronautique | PIM Industrie",
    description: "Claviers rétroéclairés ou électroluminescents, faces avant et plaques d’identification pour l’aéronautique et la défense. Chaque pièce est contrôlée.",
    images: ["https://www.pim-industrie.com/img/domaine-aeronautique-clavier.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique#page",
      url: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
      name: "Claviers et façades pour l’aéronautique | PIM Industrie",
      description: "Claviers rétroéclairés ou électroluminescents, faces avant et plaques d’identification pour l’aéronautique et la défense. Chaque pièce est contrôlée.",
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
          name: "Aéronautique et défense",
          item: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Aéronautique et défense",
      description: "Claviers rétroéclairés ou électroluminescents, faces avant et plaques d’identification pour l’aéronautique et la défense. Chaque pièce est contrôlée.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/domaines/domaine-aeronautique",
      serviceType: "Aéronautique et défense",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/industrie#domaines"><T k="t5">Domaines</T></Lien><span>/</span><T k="t7">Aéronautique et défense</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Domaine</T></p>
                <h1><T k="t9">Aéronautique et défense</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Ces équipements travaillent dans des conditions difficiles et souvent peu éclairées. Nous fabriquons des claviers rétroéclairés ou électroluminescents, des façades métal, et chaque pièce est contrôlée.</T></p>
                <div className="chips"><span><T k="t11">Rétroéclairé ou électroluminescent</T></span><span><T k="t12">Façades métal sur mesure</T></span><span><T k="t13">Contrôle à 100 %</T></span></div>
                <div className="actions"><Lien k="l4" className="btn" href="/pages/contact/contact"><T k="t14">Nous contacter</T></Lien><a className="btn line" href="#produits"><T k="t15">Voir les produits adaptés</T></a></div>
              </div>
            </div>
            <Img k="i1" className="photo hero-img" src="/img/claviers-a-membrane-usage-aeronautique-et-defense.webp" srcSet="/img/claviers-a-membrane-usage-aeronautique-et-defense-800.webp 800w, /img/claviers-a-membrane-usage-aeronautique-et-defense.webp 1280w" sizes="(max-width: 1168px) calc(100vw - 48px), 1120px" alt="Interface PIM dans le domaine Aéronautique et défense, visuel d’illustration" width="1280" height="720" />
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
                <p><T k="t18">Oui. Claviers sur mesure, rétroéclairés ou électroluminescents, et façades métal gravées ou imprimées.</T></p>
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
          <p className="k"><T k="t38">Votre projet</T></p>
          <h2><T k="t39">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t40">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l5" className="btn white" href="/pages/contact/contact"><T k="t41">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
