import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-capacitif";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier capacitif tactile sur mesure | PIM Industrie",
  },
  description: "Clavier capacitif sur mesure : zones tactiles sans touche mécanique derrière une façade lisse, verre ou plastique. Conception et fabrication PIM en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
    },
  },
  openGraph: {
    title: "Clavier capacitif tactile sur mesure | PIM Industrie",
    description: "Clavier capacitif sur mesure : zones tactiles sans touche mécanique derrière une façade lisse, verre ou plastique. Conception et fabrication PIM en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/dsc_0520.jpg",
        width: 900,
        height: 900,
        alt: "Le clavier capacitif – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier capacitif tactile sur mesure | PIM Industrie",
    description: "Clavier capacitif sur mesure : zones tactiles sans touche mécanique derrière une façade lisse, verre ou plastique. Conception et fabrication PIM en Alsace.",
    images: ["https://www.pim-industrie.com/img/dsc_0520.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
      name: "Clavier capacitif tactile sur mesure | PIM Industrie",
      description: "Clavier capacitif sur mesure : zones tactiles sans touche mécanique derrière une façade lisse, verre ou plastique. Conception et fabrication PIM en Alsace.",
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
          name: "Clavier capacitif",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier capacitif",
      description: "Clavier capacitif sur mesure : zones tactiles sans touche mécanique derrière une façade lisse, verre ou plastique. Conception et fabrication PIM en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-capacitif",
      serviceType: "Le clavier capacitif",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Clavier capacitif</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier capacitif</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Des zones tactiles sans touche mécanique, derrière une façade lisse. À ne pas confondre avec un écran tactile.</T></p>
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
                <p className="copy"><T k="t13">Le clavier capacitif détecte la présence du doigt à travers la façade : des électrodes imprimées sur un circuit souple forment les « touches ». Il n’y a aucune pièce mobile.</T></p>
                <p className="copy"><T k="t14">La façade doit être non conductrice (verre, polyester ou polycarbonate) et peut être sérigraphiée.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">Sans usure mécanique, il garde ses performances dans le temps, et la façade continue se nettoie facilement.</T></p>
                <p className="copy"><T k="t17">Il se règle selon l’environnement (sensibilité, temps de réponse). Comme il n’y a pas de clic, un signal sonore est conseillé pour confirmer l’appui. Nous vous aidons à choisir le capteur adapté.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/clavier-capacitif-fabrication-pim-industrie.webp" alt="Clavier capacitif, réalisation PIM Industrie" width="900" height="900" /></div>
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
                <tr><th scope="row"><T k="t25">Principe</T></th><td><T k="t26">Zones tactiles définies, sans touche mécanique</T></td></tr>
                <tr><th scope="row"><T k="t27">Façade</T></th><td><T k="t28">Non conductrice : verre, polyester ou polycarbonate</T></td></tr>
                <tr><th scope="row"><T k="t29">Conseil</T></th><td><T k="t30">Verre trempé de 3 mm ou plus pour un usage intensif</T></td></tr>
                <tr><th scope="row"><T k="t31">Retour</T></th><td><T k="t32">Signal sonore conseillé</T></td></tr>
                <tr><th scope="row"><T k="t33">Réglages</T></th><td><T k="t34">Sensibilité et temps de réponse selon l’environnement</T></td></tr>
                <tr><th scope="row"><T k="t35">Éclairage</T></th><td><T k="t36">Rétroéclairage possible</T></td></tr>
                <tr><th scope="row"><T k="t37">Séries</T></th><td><T k="t38">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t39">Quantité minimale</T></th><td><T k="t40">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t41">Délai de prototype</T></th><td><T k="t42">Sur devis</T></td></tr>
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
                <p className="k"><T k="t43">Selon votre domaine</T></p>
                <h2><T k="t44">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t45">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-medical">
                <summary><T k="t46">Médical</T></summary>
                <div className="in">
                  <Img k="i2" src="/img/clavier-capacitif-usage-medical.webp" srcSet="/img/clavier-capacitif-usage-medical-800.webp 800w, /img/clavier-capacitif-usage-medical.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier capacitif, usage Médical" loading="lazy" width="1280" height="720" />
                  <p><T k="t47">Sans pièce mobile, la façade reste lisse et simple à nettoyer.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-medical"><T k="t48">Le domaine médical</T></Lien></p>
                </div>
              </details>
              <details id="usage-electronique">
                <summary><T k="t49">Électronique</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/clavier-capacitif-usage-electronique.webp" srcSet="/img/clavier-capacitif-usage-electronique-800.webp 800w, /img/clavier-capacitif-usage-electronique.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Clavier capacitif, usage Électronique" loading="lazy" width="1280" height="720" />
                  <p><T k="t50">La commande capacitive s’intègre au circuit souple, sans contact mécanique.</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/domaines/domaine-electronique"><T k="t51">Le domaine électronique</T></Lien></p>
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
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l9" href="/pages/industrie/claviers/clavier-membrane"><T k="t53">Claviers à membrane</T></Lien><Lien k="l10" href="/pages/industrie/claviers/clavier-plat"><T k="t54">Clavier plat</T></Lien><Lien k="l11" href="/pages/industrie/claviers/clavier-coupelles"><T k="t55">Clavier à coupelles</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-gaufre"><T k="t56">Clavier gaufré</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t57">Clavier rétroéclairé</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t58">Clavier électroluminescent</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t59">Afficheur 7 segments</T></Lien><Lien k="l16" href="/pages/industrie/claviers/clavier-elastomere"><T k="t60">Clavier élastomère</T></Lien><Lien k="l17" href="/pages/industrie/claviers/clavier-etanche"><T k="t61">Clavier étanche IP65</T></Lien></div>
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
          <div className="actions">{" "}<Lien k="l18" className="btn white" href="/pages/contact/contact"><T k="t65">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
