import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/luxe/insert-parfum-cosmetique";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Étiquette cosmétique, insert alu parfum | PIM Industrie",
  },
  description: "Étiquette cosmétique et insert alu sur mesure pour flacons de parfum et coffrets : métal imprimé et découpé, avec ou sans dômage résine. Fabrication en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
    languages: {
      fr: "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
      "x-default": "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
    },
  },
  openGraph: {
    title: "Étiquette cosmétique, insert alu parfum | PIM Industrie",
    description: "Étiquette cosmétique et insert alu sur mesure pour flacons de parfum et coffrets : métal imprimé et découpé, avec ou sans dômage résine. Fabrication en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/visuel_pim_parfum_web.jpg",
        width: 1600,
        height: 900,
        alt: "L’insert pour parfums et cosmétiques – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Étiquette cosmétique, insert alu parfum | PIM Industrie",
    description: "Étiquette cosmétique et insert alu sur mesure pour flacons de parfum et coffrets : métal imprimé et découpé, avec ou sans dômage résine. Fabrication en Alsace.",
    images: ["https://www.pim-industrie.com/img/visuel_pim_parfum_web.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique#page",
      url: "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
      name: "Étiquette cosmétique, insert alu parfum | PIM Industrie",
      description: "Étiquette cosmétique et insert alu sur mesure pour flacons de parfum et coffrets : métal imprimé et découpé, avec ou sans dômage résine. Fabrication en Alsace.",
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
          name: "Parfums et cosmétiques",
          item: "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
        },
      ],
    },
    {
      "@type": "Service",
      name: "L’insert pour parfums et cosmétiques",
      description: "Étiquette cosmétique et insert alu sur mesure pour flacons de parfum et coffrets : métal imprimé et découpé, avec ou sans dômage résine. Fabrication en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/luxe/insert-parfum-cosmetique",
      serviceType: "L’insert pour parfums et cosmétiques",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/luxe/luxe"><T k="t3">{"Luxe & PLV"}</T></Lien><span>/</span><T k="t5">Parfums et cosmétiques</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">{"Luxe & PLV · Étiquettes métal"}</T></p>
                <h1><T k="t7">L’insert pour parfums et cosmétiques</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Le détail métal qui habille un flacon ou un coffret : insert alu et étiquette cosmétique.</T></p>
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
                <p className="copy"><T k="t11">Une pièce métal imprimée et découpée : sérigraphie en encres couleur ou miroir, découpe laser, sur un métal souple ou rigide.</T></p>
                <p className="copy"><T k="t12">Elle peut recevoir un dômage résine pour plus de volume.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t13">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t14">Insert alu cosmétique pour les flacons de parfum, les coffrets et les produits cosmétiques, mais aussi les spiritueux.</T></p>
                <p className="copy"><T k="t15">La finition est choisie avec vous, sur échantillon.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1675-flacon-au-monogramme-ysl.webp" srcSet="/img/creations/IMG_1675-flacon-au-monogramme-ysl-800.webp 800w, /img/creations/IMG_1675-flacon-au-monogramme-ysl.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Insert métal au monogramme, sur un flacon, PIM Industrie" width="1086" height="1448" /><Img k="i2" className="photo" src="/img/creations/IMG_1673-flacon-a-la-fleur-ajouree.webp" srcSet="/img/creations/IMG_1673-flacon-a-la-fleur-ajouree-800.webp 800w, /img/creations/IMG_1673-flacon-a-la-fleur-ajouree.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Flacon à la fleur ajourée, PIM Industrie" loading="lazy" width="1086" height="1448" /><Img k="i3" className="photo" src="/img/creations/IMG_1671-flacon-au-decor-darbre.webp" srcSet="/img/creations/IMG_1671-flacon-au-decor-darbre-800.webp 800w, /img/creations/IMG_1671-flacon-au-decor-darbre.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Flacon au décor d’arbre ajouré, PIM Industrie" loading="lazy" width="1086" height="1448" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t16">Finitions</T></p>
              <h2><T k="t17">Ce que nous pouvons faire</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t18">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t19">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l4" className="link" href="/pages/ressources/glossaire"><T k="t20">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l5" className="btn" href="/pages/contact/contact"><T k="t22">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t23">Matière</T></th><td><T k="t24">Métal souple ou rigide</T></td></tr>
                <tr><th scope="row"><T k="t25">Procédés</T></th><td><T k="t26">Sérigraphie, découpe laser</T></td></tr>
                <tr><th scope="row"><T k="t27">Encres</T></th><td><T k="t28">Couleur et miroir</T></td></tr>
                <tr><th scope="row"><T k="t29">Supports</T></th><td><T k="t30">Flacons, coffrets, produits cosmétiques</T></td></tr>
                <tr><th scope="row"><T k="t31">Séries</T></th><td><T k="t32">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t33">Quantité minimale</T></th><td><T k="t34">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t35">Délai</T></th><td><T k="t36">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t37">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l6" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t38">Vins et spiritueux</T></Lien><Lien k="l7" href="/pages/luxe/domage-resine"><T k="t39">Dômage résine</T></Lien><Lien k="l8" href="/pages/luxe/presentoir-plexiglas"><T k="t40">Présentoir plexiglas</T></Lien><Lien k="l9" href="/pages/savoir-faire/gravure-aluminium"><T k="t41">Gravure sur aluminium</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t42">Votre projet</T></p>
          <h2><T k="t43">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t44">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l10" className="btn white" href="/pages/contact/contact"><T k="t45">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
