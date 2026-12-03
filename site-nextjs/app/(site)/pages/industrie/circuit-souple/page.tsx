import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/circuit-souple";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Circuit souple, circuit imprimé flexible | PIM Industrie",
  },
  description: "Circuit souple sur mesure : pistes en encre argent sérigraphiées sur polyester ou polycarbonate, LED et CMS, raccordement par limande. Fabriqué en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
      "x-default": "https://www.pim-industrie.com/pages/industrie/circuit-souple",
    },
  },
  openGraph: {
    title: "Circuit souple, circuit imprimé flexible | PIM Industrie",
    description: "Circuit souple sur mesure : pistes en encre argent sérigraphiées sur polyester ou polycarbonate, LED et CMS, raccordement par limande. Fabriqué en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/circuit_souples.jpg",
        width: 900,
        height: 900,
        alt: "Le circuit souple – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Circuit souple, circuit imprimé flexible | PIM Industrie",
    description: "Circuit souple sur mesure : pistes en encre argent sérigraphiées sur polyester ou polycarbonate, LED et CMS, raccordement par limande. Fabriqué en Alsace.",
    images: ["https://www.pim-industrie.com/img/circuit_souples.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/circuit-souple#page",
      url: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
      name: "Circuit souple, circuit imprimé flexible | PIM Industrie",
      description: "Circuit souple sur mesure : pistes en encre argent sérigraphiées sur polyester ou polycarbonate, LED et CMS, raccordement par limande. Fabriqué en Alsace.",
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
          name: "Circuits souples",
          item: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le circuit souple",
      description: "Circuit souple sur mesure : pistes en encre argent sérigraphiées sur polyester ou polycarbonate, LED et CMS, raccordement par limande. Fabriqué en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
      serviceType: "Le circuit souple",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Circuits souples</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Industrie · Interfaces</T></p>
                <h1><T k="t7">Le circuit souple</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Un circuit imprimé sur film, léger et flexible, là où une carte rigide ne passe pas. On parle aussi de circuit flexible.</T></p>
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
                <p className="copy"><T k="t11">Des pistes en encre argent sont imprimées en sérigraphie sur un film polyester ou polycarbonate. Le circuit peut recevoir des contacts de touche, des LED ou des composants CMS, et se raccorde par une limande. On parle aussi de circuit imprimé flexible.</T></p>
                <p className="copy"><T k="t12">Il épouse la forme de l’équipement et s’intègre dans très peu d’épaisseur.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t13">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t14">Plus simple à intégrer qu’une carte rigide quand la forme, le poids ou la souplesse comptent.</T></p>
                <p className="copy"><T k="t15">Il sert de base à l’électronique imprimée : batteries, circuits chauffants, capteurs souples.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/circuit-souple-film-en-main.webp" srcSet="/img/circuit-souple-film-en-main-800.webp 800w, /img/circuit-souple-film-en-main.webp 1386w" sizes="(max-width: 900px) 100vw, 50vw" alt="Circuit souple tenu en main, réalisation PIM Industrie" width="1386" height="1135" /><Img k="i2" className="photo" src="/img/circuit-imprime-sur-support-rouge.webp" srcSet="/img/circuit-imprime-sur-support-rouge-800.webp 800w, /img/circuit-imprime-sur-support-rouge.webp 1179w" sizes="(max-width: 900px) 100vw, 50vw" alt="Circuit imprimé sur un support souple" loading="lazy" style={{ marginTop: "24px" }} width="1179" height="1333" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t16">Spécifications</T></p>
              <h2><T k="t17">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t18">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t19">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l4" className="link" href="/pages/ressources/glossaire"><T k="t20">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l5" className="btn" href="/pages/contact/contact"><T k="t22">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t23">Matériaux</T></th><td><T k="t24">Encre argent sur film polyester ou polycarbonate</T></td></tr>
                <tr><th scope="row"><T k="t25">Connexion</T></th><td><T k="t26">Limande</T></td></tr>
                <tr><th scope="row"><T k="t27">Composants</T></th><td><T k="t28">Report automatisé de CMS et de LED</T></td></tr>
                <tr><th scope="row"><T k="t29">Usages</T></th><td><T k="t30">Batterie, circuit chauffant, capteur souple</T></td></tr>
                <tr><th scope="row"><T k="t31">Séries</T></th><td><T k="t32">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t33">Quantité minimale</T></th><td><T k="t34">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t35">Délai de prototype</T></th><td><T k="t36">Sur devis</T></td></tr>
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
                <p className="k"><T k="t37">Selon votre domaine</T></p>
                <h2><T k="t38">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t39">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-medical">
                <summary><T k="t40">Médical</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/circuits-souples-usage-medical.webp" srcSet="/img/circuits-souples-usage-medical-800.webp 800w, /img/circuits-souples-usage-medical.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Circuits souples, usage Médical" loading="lazy" width="1280" height="720" />
                  <p><T k="t41">Le circuit souple relie le clavier à l’électronique de l’appareil, dans l’épaisseur disponible.</T>{" "}<Lien k="l6" className="link" href="/pages/industrie/domaines/domaine-medical"><T k="t42">Le domaine médical</T></Lien></p>
                </div>
              </details>
              <details id="usage-automobile">
                <summary><T k="t43">Automobile</T></summary>
                <div className="in">
                  <Img k="i4" src="/img/circuits-souples-usage-automobile.webp" srcSet="/img/circuits-souples-usage-automobile-800.webp 800w, /img/circuits-souples-usage-automobile.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Circuits souples, usage Automobile" loading="lazy" width="1152" height="864" />
                  <p><T k="t44">Le circuit suit la forme du boîtier quand une carte rigide ne passe pas.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-automobile"><T k="t45">Le domaine automobile</T></Lien></p>
                </div>
              </details>
              <details id="usage-electronique">
                <summary><T k="t46">Électronique</T></summary>
                <div className="in">
                  <Img k="i5" src="/img/circuits-souples-usage-electronique.webp" srcSet="/img/circuits-souples-usage-electronique-800.webp 800w, /img/circuits-souples-usage-electronique.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Circuits souples, usage Électronique" loading="lazy" width="1152" height="864" />
                  <p><T k="t47">Encre argent, puis CMS et LED : le circuit porte l’électronique de l’interface.</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/domaines/domaine-electronique"><T k="t48">Le domaine électronique</T></Lien></p>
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
            <p className="k"><T k="t49">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l9" href="/pages/industrie/claviers/clavier-capacitif"><T k="t50">Clavier capacitif</T></Lien><Lien k="l10" href="/pages/industrie/face-avant-plastique"><T k="t51">Faces avant plastique</T></Lien><Lien k="l11" href="/pages/luxe/plv-lumineuse"><T k="t52">PLV lumineuse</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t53">Votre projet</T></p>
          <h2><T k="t54">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t55">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l12" className="btn white" href="/pages/contact/contact"><T k="t56">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
