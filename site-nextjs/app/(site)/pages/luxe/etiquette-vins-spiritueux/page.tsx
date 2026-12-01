import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/luxe/etiquette-vins-spiritueux";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Étiquette métal, alu pour vins et spiritueux | PIM Industrie",
  },
  description: "Étiquette métal, médaillon ou insert alu sur mesure pour bouteilles de champagne, cognac et spiritueux : sérigraphie, encres miroir, découpe laser.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
    languages: {
      fr: "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
      "x-default": "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
    },
  },
  openGraph: {
    title: "Étiquette métal, alu pour vins et spiritueux | PIM Industrie",
    description: "Étiquette métal, médaillon ou insert alu sur mesure pour bouteilles de champagne, cognac et spiritueux : sérigraphie, encres miroir, découpe laser.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/etiquette_metal_courvoisier.jpg",
        width: 1600,
        height: 900,
        alt: "L’étiquette métal pour vins et spiritueux – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Étiquette métal, alu pour vins et spiritueux | PIM Industrie",
    description: "Étiquette métal, médaillon ou insert alu sur mesure pour bouteilles de champagne, cognac et spiritueux : sérigraphie, encres miroir, découpe laser.",
    images: ["https://www.pim-industrie.com/img/etiquette_metal_courvoisier.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux#page",
      url: "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
      name: "Étiquette métal, alu pour vins et spiritueux | PIM Industrie",
      description: "Étiquette métal, médaillon ou insert alu sur mesure pour bouteilles de champagne, cognac et spiritueux : sérigraphie, encres miroir, découpe laser.",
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
          name: "Vins et spiritueux",
          item: "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
        },
      ],
    },
    {
      "@type": "Service",
      name: "L’étiquette métal pour vins et spiritueux",
      description: "Étiquette métal, médaillon ou insert alu sur mesure pour bouteilles de champagne, cognac et spiritueux : sérigraphie, encres miroir, découpe laser.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/luxe/etiquette-vins-spiritueux",
      serviceType: "L’étiquette métal pour vins et spiritueux",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/luxe/luxe"><T k="t3">{"Luxe & PLV"}</T></Lien><span>/</span><T k="t5">Vins et spiritueux</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">{"Luxe & PLV · Étiquettes métal"}</T></p>
                <h1><T k="t7">L’étiquette métal pour vins et spiritueux</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Médaillon, étiquette ou insert métal : la pièce qui signe une bouteille de champagne, de cognac ou de spiritueux.</T></p>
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
                <p className="copy"><T k="t11">Un métal souple ou rigide, imprimé en sérigraphie puis découpé au laser. Les encres couleur et miroir jouent avec la lumière.</T></p>
                <p className="copy"><T k="t12">La pièce peut être adhésive ou non, selon la pose sur la bouteille ou le coffret. On parle aussi d’étiquette alu, pour le champagne comme pour le cognac.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t13">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t14">Elle donne du relief à la marque et se reconnaît au premier regard en rayon.</T></p>
                <p className="copy"><T k="t15">Étiquette alu pour le champagne ou le cognac, médaillon, insert de coffret : nous l’étudions avec votre agence ou votre service packaging.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1659-nicolas-feuillatte-detail.webp" srcSet="/img/creations/IMG_1659-nicolas-feuillatte-detail-800.webp 800w, /img/creations/IMG_1659-nicolas-feuillatte-detail.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Étiquette métal Nicolas Feuillatte, PIM Industrie" width="1086" height="1448" /><Img k="i2" className="photo" src="/img/creations/IMG_1670-etiquettes-de-cuvees-speciales.webp" srcSet="/img/creations/IMG_1670-etiquettes-de-cuvees-speciales-800.webp 800w, /img/creations/IMG_1670-etiquettes-de-cuvees-speciales.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Étiquettes métal de cuvées spéciales, PIM Industrie" loading="lazy" width="1448" height="1086" /><Img k="i3" className="photo" src="/img/creations/IMG_1658-magnum-nicolas-feuillatte.webp" srcSet="/img/creations/IMG_1658-magnum-nicolas-feuillatte-800.webp 800w, /img/creations/IMG_1658-magnum-nicolas-feuillatte.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Magnum Nicolas Feuillatte habillé d’une étiquette métal, PIM Industrie" loading="lazy" width="1086" height="1448" /><Img k="i4" className="photo" src="/img/creations/IMG_1672-medaillon-the-real-blue-gin.webp" srcSet="/img/creations/IMG_1672-medaillon-the-real-blue-gin-800.webp 800w, /img/creations/IMG_1672-medaillon-the-real-blue-gin.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Médaillon métal The Real Blue Gin, PIM Industrie" loading="lazy" width="1086" height="1448" /><Img k="i5" className="photo" src="/img/creations/IMG_1660-palmes-dor-1992.webp" srcSet="/img/creations/IMG_1660-palmes-dor-1992-800.webp 800w, /img/creations/IMG_1660-palmes-dor-1992.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Médaillon Palmes d’Or 1992, PIM Industrie" loading="lazy" width="1086" height="1448" /><Img k="i6" className="photo" src="/img/creations/IMG_1674-decors-de-couvercles-loccitane.webp" srcSet="/img/creations/IMG_1674-decors-de-couvercles-loccitane-800.webp 800w, /img/creations/IMG_1674-decors-de-couvercles-loccitane.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Décors métal de couvercles L’Occitane, PIM Industrie" loading="lazy" width="1086" height="1448" /></div>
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
                <tr><th scope="row"><T k="t29">Formats</T></th><td><T k="t30">Étiquette, médaillon, insert de coffret</T></td></tr>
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
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l6" href="/pages/luxe/insert-parfum-cosmetique"><T k="t38">Parfums et cosmétiques</T></Lien><Lien k="l7" href="/pages/luxe/domage-resine"><T k="t39">Dômage résine</T></Lien><Lien k="l8" href="/pages/industrie/facade-metal"><T k="t40">Façades et plaques métal</T></Lien><Lien k="l9" href="/pages/savoir-faire/gravure-aluminium"><T k="t41">Gravure sur aluminium</T></Lien></div>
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
          <p><T k="t44">Parlons de votre pièce, même si le procédé n’est pas encore choisi. Le premier échange ne vous engage à rien.</T></p>
          <div className="actions">{" "}<Lien k="l10" className="btn white" href="/pages/contact/contact"><T k="t45">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
