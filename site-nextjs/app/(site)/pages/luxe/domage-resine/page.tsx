import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/luxe/domage-resine";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Dômage résine, étiquette 3D (doming) | PIM Industrie",
  },
  description: "Dômage résine sur mesure : une goutte de résine transparente qui donne volume et brillance à un logo. Étiquette 3D, étiquette dômée ou doming, en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/luxe/domage-resine",
    languages: {
      fr: "https://www.pim-industrie.com/pages/luxe/domage-resine",
      "x-default": "https://www.pim-industrie.com/pages/luxe/domage-resine",
    },
  },
  openGraph: {
    title: "Dômage résine, étiquette 3D (doming) | PIM Industrie",
    description: "Dômage résine sur mesure : une goutte de résine transparente qui donne volume et brillance à un logo. Étiquette 3D, étiquette dômée ou doming, en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/luxe/domage-resine",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/dome_resine_01.jpg",
        width: 900,
        height: 900,
        alt: "Le dômage résine – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dômage résine, étiquette 3D (doming) | PIM Industrie",
    description: "Dômage résine sur mesure : une goutte de résine transparente qui donne volume et brillance à un logo. Étiquette 3D, étiquette dômée ou doming, en Alsace.",
    images: ["https://www.pim-industrie.com/img/dome_resine_01.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/luxe/domage-resine#page",
      url: "https://www.pim-industrie.com/pages/luxe/domage-resine",
      name: "Dômage résine, étiquette 3D (doming) | PIM Industrie",
      description: "Dômage résine sur mesure : une goutte de résine transparente qui donne volume et brillance à un logo. Étiquette 3D, étiquette dômée ou doming, en Alsace.",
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
          name: "Dômage résine",
          item: "https://www.pim-industrie.com/pages/luxe/domage-resine",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le dômage résine",
      description: "Dômage résine sur mesure : une goutte de résine transparente qui donne volume et brillance à un logo. Étiquette 3D, étiquette dômée ou doming, en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/luxe/domage-resine",
      serviceType: "Le dômage résine",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/luxe/luxe"><T k="t3">{"Luxe & PLV"}</T></Lien><span>/</span><T k="t5">Dômage résine</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">{"Luxe & PLV · Étiquettes"}</T></p>
                <h1><T k="t7">Le dômage résine</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Une goutte de résine transparente qui donne du volume et de la brillance à un logo. On parle aussi d’étiquette 3D, d’étiquette dômée ou de doming.</T></p>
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
                <p className="copy"><T k="t11">Une résine transparente est déposée sur une étiquette imprimée, adhésive ou non. En séchant, elle forme un dôme régulier.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t12">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t13">Pour les logos et les signatures de marque : un effet loupe brillant, qui résiste aux chocs, aux rayures et aux intempéries, en intérieur comme en extérieur.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/dome-resine-tigre.webp" srcSet="/img/dome-resine-tigre-800.webp 800w, /img/dome-resine-tigre.webp 900w" sizes="(max-width: 900px) 100vw, 50vw" alt="Dômage résine : relief brillant sur un logo" width="900" height="900" /><Img k="i2" className="photo" src="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp" srcSet="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim-800.webp 800w, /img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Dépôt de résine sur des étiquettes dans l’atelier PIM" loading="lazy" style={{ marginTop: "24px" }} width="1600" height="1059" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain tight">
          <div className="wrap">
            <div className="part">
              <div>
                <p className="k" style={{ marginBottom: "6px" }}><T k="t14">Particuliers</T></p>
                <p className="part-t"><T k="t15">Vous êtes un particulier ? Nous étudions aussi les demandes à l’unité, au cas par cas.</T></p>
                <p className="copy" style={{ margin: "6px 0 0" }}><T k="t16">Une plaque gravée, une étiquette personnalisée : décrivez simplement votre idée, le champ Société est facultatif.</T></p>
              </div>
              <Lien k="l4" className="btn" href="/pages/contact/contact#particulier"><T k="t17">Nous contacter</T></Lien>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t18">Finitions</T></p>
              <h2><T k="t19">Ce que nous pouvons faire</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t20">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t21">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l5" className="link" href="/pages/ressources/glossaire"><T k="t22">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l6" className="btn" href="/pages/contact/contact"><T k="t24">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t25">Matière</T></th><td><T k="t26">Résine transparente sur étiquette imprimée</T></td></tr>
                <tr><th scope="row"><T k="t27">Tenue</T></th><td><T k="t28">Chocs, rayures, intempéries</T></td></tr>
                <tr><th scope="row"><T k="t29">Aspect</T></th><td><T k="t30">Brillance et volume</T></td></tr>
                <tr><th scope="row"><T k="t31">Support</T></th><td><T k="t32">Étiquette adhésive ou non</T></td></tr>
                <tr><th scope="row"><T k="t33">Séries</T></th><td><T k="t34">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t35">Quantité minimale</T></th><td><T k="t36">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t37">Délai</T></th><td><T k="t38">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t39">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l7" href="/pages/luxe/etiquette-plastique"><T k="t40">Étiquette plastique</T></Lien><Lien k="l8" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t41">Vins et spiritueux</T></Lien><Lien k="l9" href="/pages/luxe/plv"><T k="t42">PLV</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t43">Votre projet</T></p>
          <h2><T k="t44">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t45">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l10" className="btn white" href="/pages/contact/contact"><T k="t46">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
