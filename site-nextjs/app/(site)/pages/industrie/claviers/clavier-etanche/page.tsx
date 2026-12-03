import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-etanche";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier étanche IP65 sur mesure | PIM Industrie",
  },
  description: "Clavier étanche IP65 en standard : claviers à membrane conçus étanches à la poussière et aux jets d’eau, testés pièce par pièce à Marckolsheim (Alsace).",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
    },
  },
  openGraph: {
    title: "Clavier étanche IP65 sur mesure | PIM Industrie",
    description: "Clavier étanche IP65 en standard : claviers à membrane conçus étanches à la poussière et aux jets d’eau, testés pièce par pièce à Marckolsheim (Alsace).",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/dsc_0633.jpg",
        width: 1600,
        height: 1600,
        alt: "Le clavier étanche – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier étanche IP65 sur mesure | PIM Industrie",
    description: "Clavier étanche IP65 en standard : claviers à membrane conçus étanches à la poussière et aux jets d’eau, testés pièce par pièce à Marckolsheim (Alsace).",
    images: ["https://www.pim-industrie.com/img/dsc_0633.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
      name: "Clavier étanche IP65 sur mesure | PIM Industrie",
      description: "Clavier étanche IP65 en standard : claviers à membrane conçus étanches à la poussière et aux jets d’eau, testés pièce par pièce à Marckolsheim (Alsace).",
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
          name: "Clavier étanche IP65",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier étanche",
      description: "Clavier étanche IP65 en standard : claviers à membrane conçus étanches à la poussière et aux jets d’eau, testés pièce par pièce à Marckolsheim (Alsace).",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
      serviceType: "Le clavier étanche",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Clavier étanche IP65</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier étanche</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Tous nos claviers à membrane sont conçus étanches : IP65 en standard.</T></p>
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
                <p className="copy"><T k="t13">L’indice IP mesure la protection d’un équipement contre les poussières et les liquides. IP65 veut dire : étanche à la poussière et protégé contre les jets d’eau venant de toutes les directions.</T></p>
                <p className="copy"><T k="t14">L’échelle est large : nous regardons avec vous les conditions réelles d’usage (nettoyage, projections, extérieur) pour viser le bon niveau.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">Industrie, médical, transport, nautique : partout, l’interface doit rester fiable face à la poussière et à l’eau.</T></p>
                <p className="copy"><T k="t17">L’étanchéité est la base commune de toute notre gamme de claviers à membrane.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/clavier-etanche-ip65-fabrication-pim-industrie.webp" srcSet="/img/clavier-etanche-ip65-fabrication-pim-industrie-800.webp 800w, /img/clavier-etanche-ip65-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Clavier étanche IP65, réalisation PIM Industrie" width="1600" height="1600" /></div>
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
                <tr><th scope="row"><T k="t25">Indice</T></th><td><T k="t26">IP65 : étanche à la poussière, protégé des jets d’eau</T></td></tr>
                <tr><th scope="row"><T k="t27">Portée</T></th><td><T k="t28">Tous nos claviers à membrane</T></td></tr>
                <tr><th scope="row"><T k="t29">Secteurs</T></th><td><T k="t30">Industrie, médical, logistique, transport, nautique</T></td></tr>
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
                  <Img k="i2" src="/img/clavier-etanche-ip65-usage-medical.webp" srcSet="/img/clavier-etanche-ip65-usage-medical-800.webp 800w, /img/clavier-etanche-ip65-usage-medical.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier étanche IP65, usage Médical" loading="lazy" width="1280" height="720" />
                  <p><T k="t41">Les appareils désinfectés demandent une face fermée : l’étanchéité limite les infiltrations au nettoyage.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-medical"><T k="t42">Le domaine médical</T></Lien></p>
                </div>
              </details>
              <details id="usage-machines">
                <summary><T k="t43">Machines-outils</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/clavier-etanche-ip65-usage-machines-outils.webp" srcSet="/img/clavier-etanche-ip65-usage-machines-outils-800.webp 800w, /img/clavier-etanche-ip65-usage-machines-outils.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier étanche IP65, usage Machines-outils" loading="lazy" width="1280" height="720" />
                  <p><T k="t44">Huile, poussière, nettoyage : la face étanche protège la commande de la machine.</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/domaines/domaine-machines-outils"><T k="t45">Le domaine machines-outils</T></Lien></p>
                </div>
              </details>
              <details id="usage-nautique">
                <summary><T k="t46">Nautique</T></summary>
                <div className="in">
                  <Img k="i4" src="/img/clavier-etanche-ip65-usage-nautique.webp" srcSet="/img/clavier-etanche-ip65-usage-nautique-800.webp 800w, /img/clavier-etanche-ip65-usage-nautique.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier étanche IP65, usage Nautique" loading="lazy" width="1280" height="720" />
                  <p><T k="t47">C’est la pièce retenue dès que le poste prend les embruns ou les jets d’eau.</T>{" "}<Lien k="l9" className="link" href="/pages/industrie/domaines/domaine-nautique"><T k="t48">Le domaine nautique</T></Lien></p>
                </div>
              </details>
              <details id="usage-transports">
                <summary><T k="t49">Transports</T></summary>
                <div className="in">
                  <Img k="i5" src="/img/clavier-etanche-ip65-usage-transports.webp" srcSet="/img/clavier-etanche-ip65-usage-transports-800.webp 800w, /img/clavier-etanche-ip65-usage-transports.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier étanche IP65, usage Transports" loading="lazy" width="1280" height="720" />
                  <p><T k="t50">La face étanche supporte les lavages et les projections.</T>{" "}<Lien k="l10" className="link" href="/pages/industrie/domaines/domaine-transports"><T k="t51">Le domaine transports</T></Lien></p>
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
            <p className="k"><T k="t52">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l11" href="/pages/industrie/claviers/clavier-membrane"><T k="t53">Claviers à membrane</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-plat"><T k="t54">Clavier plat</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-coupelles"><T k="t55">Clavier à coupelles</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-gaufre"><T k="t56">Clavier gaufré</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t57">Clavier rétroéclairé</T></Lien><Lien k="l16" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t58">Clavier électroluminescent</T></Lien><Lien k="l17" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t59">Afficheur 7 segments</T></Lien><Lien k="l18" href="/pages/industrie/claviers/clavier-capacitif"><T k="t60">Clavier capacitif</T></Lien><Lien k="l19" href="/pages/industrie/claviers/clavier-elastomere"><T k="t61">Clavier élastomère</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t62">Votre projet</T></p>
          <h2><T k="t63">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t64">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l20" className="btn white" href="/pages/contact/contact"><T k="t65">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
