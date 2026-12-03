import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/savoir-faire/impression-numerique";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Impression numérique : unité et petite série | PIM Industrie",
  },
  description: "Impression numérique de l’unité à la petite série, quand elle est plus adaptée que la sérigraphie. L’atelier PIM à Marckolsheim vous oriente avant de lancer.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
    languages: {
      fr: "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
      "x-default": "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
    },
  },
  openGraph: {
    title: "Impression numérique : unité et petite série | PIM Industrie",
    description: "Impression numérique de l’unité à la petite série, quand elle est plus adaptée que la sérigraphie. L’atelier PIM à Marckolsheim vous oriente avant de lancer.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/mock-numerique.jpg",
        width: 1280,
        height: 720,
        alt: "L’impression numérique, quand c’est le bon choix. – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Impression numérique : unité et petite série | PIM Industrie",
    description: "Impression numérique de l’unité à la petite série, quand elle est plus adaptée que la sérigraphie. L’atelier PIM à Marckolsheim vous oriente avant de lancer.",
    images: ["https://www.pim-industrie.com/img/mock-numerique.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique#page",
      url: "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
      name: "Impression numérique : unité et petite série | PIM Industrie",
      description: "Impression numérique de l’unité à la petite série, quand elle est plus adaptée que la sérigraphie. L’atelier PIM à Marckolsheim vous oriente avant de lancer.",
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
          name: "Nos prestations",
          item: "https://www.pim-industrie.com/pages/entreprise/prestations",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Impression numérique",
          item: "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
        },
      ],
    },
    {
      "@type": "Service",
      name: "L’impression numérique, quand c’est le bon choix.",
      description: "Impression numérique de l’unité à la petite série, quand elle est plus adaptée que la sérigraphie. L’atelier PIM à Marckolsheim vous oriente avant de lancer.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/savoir-faire/impression-numerique",
      serviceType: "L’impression numérique, quand c’est le bon choix.",
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="prestations" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/entreprise/prestations"><T k="t3">Nos prestations</T></Lien><span>/</span><T k="t5">Impression numérique</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Prestation 03</T></p>
                <h1><T k="t7">L’impression numérique, quand c’est le bon choix.</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">De l’unité à la petite série, pour les prototypes et les décors qui ne justifient pas un cadre de sérigraphie. Nous vous disons franchement quel procédé convient à votre pièce.</T></p>
                <div className="actions"><Lien k="l3" className="btn" href="/pages/contact/contact"><T k="t9">Nous contacter</T></Lien></div>
              </div>
            </div>
            <Img k="i1" className="photo hero-img" src="/img/impression-numerique-visuel-dillustration.webp" srcSet="/img/impression-numerique-visuel-dillustration-800.webp 800w, /img/impression-numerique-visuel-dillustration.webp 1280w" sizes="(max-width: 1168px) calc(100vw - 48px), 1120px" alt="Impression numérique, visuel d’illustration" loading="lazy" width="1280" height="720" />
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain">
          <div className="wrap">
            <p className="k"><T k="t10">Numérique ou sérigraphie</T></p>
            <h2 style={{ marginBottom: "40px" }}><T k="t11">Le procédé se choisit avec la pièce.</T></h2>
            <div className="values three">
              <article>
                <p className="num"><T k="t12">01</T></p>
                <h3><T k="t13">Petite série</T></h3>
                <p><T k="t14">Quelques pièces, un prototype, un décor à ajuster : le numérique évite de fabriquer un cadre pour une quantité qui ne le justifie pas.</T></p>
              </article>
              <article>
                <p className="num"><T k="t15">02</T></p>
                <h3><T k="t16">Sérigraphie</T></h3>
                <p><T k="t17">Grandes séries, encres conductrices, dépôts épais, encres miroir : la sérigraphie reste le cœur de l’atelier pour tenir la série.</T></p>
              </article>
              <article>
                <p className="num"><T k="t18">03</T></p>
                <h3><T k="t19">Un seul atelier</T></h3>
                <p><T k="t20">Quel que soit le procédé, la finition et le contrôle se font au même endroit, à Marckolsheim.</T></p>
              </article>
            </div>
            <div className="actions"><Lien k="l4" className="btn line" href="/pages/entreprise/prestations#serigraphie"><T k="t21">Voir la sérigraphie</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t22">Votre projet</T></p>
          <h2><T k="t23">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t24">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l5" className="btn white" href="/pages/contact/contact"><T k="t25">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
