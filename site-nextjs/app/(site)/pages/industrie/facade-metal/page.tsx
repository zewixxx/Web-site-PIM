import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/facade-metal";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Étiquettes métalliques, plaques et façades métal | PIM Industrie",
  },
  description: "Étiquettes métalliques, plaques constructeur et façades en aluminium, inox ou laiton : gravées, imprimées, découpées sur mesure en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/facade-metal",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/facade-metal",
      "x-default": "https://www.pim-industrie.com/pages/industrie/facade-metal",
    },
  },
  openGraph: {
    title: "Étiquettes métalliques, plaques et façades métal | PIM Industrie",
    description: "Étiquettes métalliques, plaques constructeur et façades en aluminium, inox ou laiton : gravées, imprimées, découpées sur mesure en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/facade-metal",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/identification_boite_de_vitesse_copie2.jpg",
        width: 1600,
        height: 1600,
        alt: "Façades et plaques métal – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Étiquettes métalliques, plaques et façades métal | PIM Industrie",
    description: "Étiquettes métalliques, plaques constructeur et façades en aluminium, inox ou laiton : gravées, imprimées, découpées sur mesure en Alsace.",
    images: ["https://www.pim-industrie.com/img/identification_boite_de_vitesse_copie2.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/facade-metal#page",
      url: "https://www.pim-industrie.com/pages/industrie/facade-metal",
      name: "Étiquettes métalliques, plaques et façades métal | PIM Industrie",
      description: "Étiquettes métalliques, plaques constructeur et façades en aluminium, inox ou laiton : gravées, imprimées, découpées sur mesure en Alsace.",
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
          name: "Façades et plaques métal",
          item: "https://www.pim-industrie.com/pages/industrie/facade-metal",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Façades et plaques métal",
      description: "Étiquettes métalliques, plaques constructeur et façades en aluminium, inox ou laiton : gravées, imprimées, découpées sur mesure en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/facade-metal",
      serviceType: "Façades et plaques métal",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Façades et plaques métal</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Industrie · Interfaces</T></p>
                <h1><T k="t7">Façades et plaques constructeur en métal</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Plaque constructeur, plaque d’identification ou de conformité : le métal porte l’identité de la machine.</T></p>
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
                <p className="copy"><T k="t11">Une plaque imprimée et découpée, en aluminium, inox ou laiton, avec la finition de votre choix. Elle se fixe par adhésif ou par perçage.</T></p>
                <p className="copy"><T k="t12">Couleur, forme et épaisseur sont sur mesure. Un embossage jusqu’à 1 mm met le marquage en relief.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t13">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t14">Son premier rôle est d’informer : identifier une machine, un équipement ou une marque, et porter les mentions obligatoires. La</T>{" "}<Lien k="l4" className="link" href="/pages/industrie/plaque-constructeur"><T k="t15">plaque constructeur</T></Lien>{" "}<T k="t16">assure la traçabilité et doit tenir dans le temps.</T></p>
                <p className="copy"><T k="t17">Autres usages : plaque d’outillage, plaque de tare, plaque de conformité électrique ou de certification (type CE), étiquettes métalliques d’identification. Et pour le décor, voyez nos étiquettes métal.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp" srcSet="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece-800.webp 800w, /img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp 1213w" sizes="(max-width: 900px) 100vw, 50vw" alt="Façades et plaques métal, réalisation PIM Industrie" width="1213" height="925" /><Img k="i2" className="photo" src="/img/decoupe-laser-dans-latelier-pim.webp" srcSet="/img/decoupe-laser-dans-latelier-pim-800.webp 800w, /img/decoupe-laser-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Façades et plaques métal, détail" loading="lazy" style={{ marginTop: "24px" }} width="1600" height="900" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain tight">
          <div className="wrap">
            <div className="part">
              <div>
                <p className="k" style={{ marginBottom: "6px" }}><T k="t18">Particuliers</T></p>
                <p className="part-t"><T k="t19">Vous êtes un particulier ? Nous étudions aussi les demandes à l’unité, au cas par cas.</T></p>
                <p className="copy" style={{ margin: "6px 0 0" }}><T k="t20">Une plaque gravée, une étiquette personnalisée : décrivez simplement votre idée, le champ Société est facultatif.</T></p>
              </div>
              <Lien k="l5" className="btn" href="/pages/contact/contact#particulier"><T k="t21">Nous contacter</T></Lien>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t22">Spécifications</T></p>
              <h2><T k="t23">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t24">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t25">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l6" className="link" href="/pages/ressources/glossaire"><T k="t26">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l7" className="btn" href="/pages/contact/contact"><T k="t28">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t29">Matériaux</T></th><td><T k="t30">Aluminium, inox ou laiton, plusieurs finitions</T></td></tr>
                <tr><th scope="row"><T k="t31">Relief</T></th><td><T k="t32">Embossage jusqu’à 1 mm</T></td></tr>
                <tr><th scope="row"><T k="t33">Fixation</T></th><td><T k="t34">Adhésif ou perçage</T></td></tr>
                <tr><th scope="row"><T k="t35">Usages</T></th><td><T k="t36">Plaque constructeur, d’identification, de conformité, de tare, de certification</T></td></tr>
                <tr><th scope="row"><T k="t37">Séries</T></th><td><T k="t38">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t39">Quantité minimale</T></th><td><T k="t40">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t41">Délai de prototype</T></th><td><T k="t42">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain tight" id="usages">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t43">Selon votre domaine</T></p>
                <h2><T k="t44">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t45">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-aeronautique">
                <summary><T k="t46">Aéronautique et défense</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/facades-et-plaques-metal-usage-aeronautique-et-defense.webp" srcSet="/img/facades-et-plaques-metal-usage-aeronautique-et-defense-800.webp 800w, /img/facades-et-plaques-metal-usage-aeronautique-et-defense.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Façades et plaques métal, usage Aéronautique et défense" loading="lazy" width="1152" height="864" />
                  <p><T k="t47">Façade ou insert métal pour identifier un équipement et habiller une face exposée.</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/domaines/domaine-aeronautique"><T k="t48">Le domaine aéronautique et défense</T></Lien></p>
                </div>
              </details>
              <details id="usage-automobile">
                <summary><T k="t49">Automobile</T></summary>
                <div className="in">
                  <Img k="i4" src="/img/facades-et-plaques-metal-usage-automobile.webp" srcSet="/img/facades-et-plaques-metal-usage-automobile-800.webp 800w, /img/facades-et-plaques-metal-usage-automobile.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Façades et plaques métal, usage Automobile" loading="lazy" width="1152" height="864" />
                  <p><T k="t50">Plaque d’identification ou habillage métal d’une pièce.</T>{" "}<Lien k="l9" className="link" href="/pages/industrie/domaines/domaine-automobile"><T k="t51">Le domaine automobile</T></Lien></p>
                </div>
              </details>
              <details id="usage-machines">
                <summary><T k="t52">Machines-outils</T></summary>
                <div className="in">
                  <Img k="i5" src="/img/facades-et-plaques-metal-usage-machines-outils.webp" srcSet="/img/facades-et-plaques-metal-usage-machines-outils-800.webp 800w, /img/facades-et-plaques-metal-usage-machines-outils.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Façades et plaques métal, usage Machines-outils" loading="lazy" width="1152" height="864" />
                  <p><T k="t53">Plaque constructeur, d’outillage ou de conformité : l’identité de la machine.</T>{" "}<Lien k="l10" className="link" href="/pages/industrie/domaines/domaine-machines-outils"><T k="t54">Le domaine machines-outils</T></Lien></p>
                </div>
              </details>
              <details id="usage-nautique">
                <summary><T k="t55">Nautique</T></summary>
                <div className="in">
                  <Img k="i7" src="/img/facades-et-plaques-metal-fabrication-pim-industrie.webp" srcSet="/img/facades-et-plaques-metal-fabrication-pim-industrie-800.webp 800w, /img/facades-et-plaques-metal-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 900px) 480px, 300px" alt="Façades et plaques métal, usage Nautique" loading="lazy" width="1600" height="1600" />
                  <p><T k="t56">Plaque métal pour identifier un équipement exposé à l’humidité.</T>{" "}<Lien k="l11" className="link" href="/pages/industrie/domaines/domaine-nautique"><T k="t57">Le domaine nautique</T></Lien></p>
                </div>
              </details>
              <details id="usage-transports">
                <summary><T k="t58">Transports</T></summary>
                <div className="in">
                  <Img k="i6" src="/img/facades-et-plaques-metal-usage-transports.webp" srcSet="/img/facades-et-plaques-metal-usage-transports-800.webp 800w, /img/facades-et-plaques-metal-usage-transports.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Façades et plaques métal, usage Transports" loading="lazy" width="1152" height="864" />
                  <p><T k="t59">Plaque de conformité ou d’identification.</T>{" "}<Lien k="l12" className="link" href="/pages/industrie/domaines/domaine-transports"><T k="t60">Le domaine transports</T></Lien></p>
                </div>
              </details>
              <VoletsDomaines route={ROUTE} />
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t61">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l13" href="/pages/industrie/face-avant-plastique"><T k="t62">Faces avant plastique</T></Lien><Lien k="l14" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t63">Vins et spiritueux</T></Lien><Lien k="l15" href="/pages/industrie/plaque-constructeur"><T k="t64">Plaque constructeur</T></Lien><Lien k="l16" href="/pages/savoir-faire/gravure-aluminium"><T k="t65">Gravure sur aluminium</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t66">Votre projet</T></p>
          <h2><T k="t67">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t68">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l17" className="btn white" href="/pages/contact/contact"><T k="t69">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
