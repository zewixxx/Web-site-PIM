import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-retroeclaire";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier rétroéclairé LED sur mesure | PIM Industrie",
  },
  description: "Clavier à membrane rétroéclairé par LED : touches et symboles lisibles dans le noir. Conception et fabrication sur mesure par PIM Industrie en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
    },
  },
  openGraph: {
    title: "Clavier rétroéclairé LED sur mesure | PIM Industrie",
    description: "Clavier à membrane rétroéclairé par LED : touches et symboles lisibles dans le noir. Conception et fabrication sur mesure par PIM Industrie en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/dsc_0515.jpg",
        width: 900,
        height: 900,
        alt: "Le clavier rétroéclairé – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier rétroéclairé LED sur mesure | PIM Industrie",
    description: "Clavier à membrane rétroéclairé par LED : touches et symboles lisibles dans le noir. Conception et fabrication sur mesure par PIM Industrie en Alsace.",
    images: ["https://www.pim-industrie.com/img/dsc_0515.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
      name: "Clavier rétroéclairé LED sur mesure | PIM Industrie",
      description: "Clavier à membrane rétroéclairé par LED : touches et symboles lisibles dans le noir. Conception et fabrication sur mesure par PIM Industrie en Alsace.",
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
          name: "Claviers à membrane",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Clavier rétroéclairé",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier rétroéclairé",
      description: "Clavier à membrane rétroéclairé par LED : touches et symboles lisibles dans le noir. Conception et fabrication sur mesure par PIM Industrie en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-retroeclaire",
      serviceType: "Le clavier rétroéclairé",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Clavier rétroéclairé</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier rétroéclairé</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Des touches et des symboles qui restent lisibles quand la lumière manque.</T></p>
                <div className="actions"><Lien k="l4" className="btn" href="/pages/contact/contact"><T k="t11">Nous contacter</T></Lien></div>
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
                <p className="k"><T k="t12">Ce que c’est</T></p>
                <p className="copy"><T k="t13">Nous intégrons des LED de puissance : de petites diodes qui diffusent une lumière forte. Une coupelle perforée peut homogénéiser l’éclairage sur les zones à illuminer.</T></p>
                <p className="copy"><T k="t14">La lumière passe par des fenêtres ou des afficheurs découpés dans la façade.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">L’opérateur trouve la bonne touche dans un poste sombre, une cabine ou de nuit.</T></p>
                <p className="copy"><T k="t17">Le clavier garde sa finesse et son étanchéité, et le produit gagne en présence.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/clavier-retroeclaire-fabrication-pim-industrie.webp" alt="Clavier rétroéclairé, réalisation PIM Industrie" width="900" height="900" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t18">Spécifications</T></p>
              <h2><T k="t19">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t20">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t21">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l5" className="link" href="/pages/ressources/glossaire"><T k="t22">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l6" className="btn" href="/pages/contact/contact"><T k="t24">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t25">Éclairage</T></th><td><T k="t26">LED de puissance intégrées</T></td></tr>
                <tr><th scope="row"><T k="t27">Diffusion</T></th><td><T k="t28">Coupelle perforée en option</T></td></tr>
                <tr><th scope="row"><T k="t29">Fenêtres</T></th><td><T k="t30">Lumière par fenêtres ou afficheurs découpés</T></td></tr>
                <tr><th scope="row"><T k="t31">Étanchéité</T></th><td><T k="t32">IP65 en standard</T></td></tr>
                <tr><th scope="row"><T k="t33">Séries</T></th><td><T k="t34">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t35">Quantité minimale</T></th><td><T k="t36">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t37">Délai de prototype</T></th><td><T k="t38">Sur devis</T></td></tr>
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
                <p className="k"><T k="t39">Selon votre domaine</T></p>
                <h2><T k="t40">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t41">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-aeronautique">
                <summary><T k="t42">Aéronautique et défense</T></summary>
                <div className="in">
                  <Img k="i2" src="/img/clavier-retroeclaire-usage-aeronautique-et-defense.webp" srcSet="/img/clavier-retroeclaire-usage-aeronautique-et-defense-800.webp 800w, /img/clavier-retroeclaire-usage-aeronautique-et-defense.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier rétroéclairé, usage Aéronautique et défense" loading="lazy" width="1152" height="864" />
                  <p><T k="t43">Les touches restent lisibles dans un poste sombre.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-aeronautique"><T k="t44">Le domaine aéronautique et défense</T></Lien></p>
                </div>
              </details>
              <details id="usage-automatisation">
                <summary><T k="t45">Automatisation</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/clavier-retroeclaire-usage-automatisation.webp" srcSet="/img/clavier-retroeclaire-usage-automatisation-800.webp 800w, /img/clavier-retroeclaire-usage-automatisation.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier rétroéclairé, usage Automatisation" loading="lazy" width="1152" height="864" />
                  <p><T k="t46">Le rétroéclairage guide l’opérateur quand l’atelier est peu éclairé.</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/domaines/domaine-automatisation"><T k="t47">Le domaine automatisation</T></Lien></p>
                </div>
              </details>
              <details id="usage-nautique">
                <summary><T k="t48">Nautique</T></summary>
                <div className="in">
                  <Img k="i4" src="/img/clavier-retroeclaire-usage-nautique.webp" srcSet="/img/clavier-retroeclaire-usage-nautique-800.webp 800w, /img/clavier-retroeclaire-usage-nautique.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier rétroéclairé, usage Nautique" loading="lazy" width="1280" height="720" />
                  <p><T k="t49">De nuit, sur un pupitre de bord, symboles et touches restent visibles.</T>{" "}<Lien k="l9" className="link" href="/pages/industrie/domaines/domaine-nautique"><T k="t50">Le domaine nautique</T></Lien></p>
                </div>
              </details>
              <details id="usage-transports">
                <summary><T k="t51">Transports</T></summary>
                <div className="in">
                  <Img k="i5" src="/img/clavier-retroeclaire-usage-transports.webp" srcSet="/img/clavier-retroeclaire-usage-transports-800.webp 800w, /img/clavier-retroeclaire-usage-transports.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier rétroéclairé, usage Transports" loading="lazy" width="1152" height="864" />
                  <p><T k="t52">La commande reste lisible dans une cabine ou un local technique.</T>{" "}<Lien k="l10" className="link" href="/pages/industrie/domaines/domaine-transports"><T k="t53">Le domaine transports</T></Lien></p>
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
            <p className="k"><T k="t54">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l11" href="/pages/industrie/claviers/clavier-membrane"><T k="t55">Claviers à membrane</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-plat"><T k="t56">Clavier plat</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-coupelles"><T k="t57">Clavier à coupelles</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-gaufre"><T k="t58">Clavier gaufré</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t59">Clavier électroluminescent</T></Lien><Lien k="l16" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t60">Afficheur 7 segments</T></Lien><Lien k="l17" href="/pages/industrie/claviers/clavier-capacitif"><T k="t61">Clavier capacitif</T></Lien><Lien k="l18" href="/pages/industrie/claviers/clavier-elastomere"><T k="t62">Clavier élastomère</T></Lien><Lien k="l19" href="/pages/industrie/claviers/clavier-etanche"><T k="t63">Clavier étanche IP65</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t64">Votre projet</T></p>
          <h2><T k="t65">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t66">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l20" className="btn white" href="/pages/contact/contact"><T k="t67">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
