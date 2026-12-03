import type { Metadata } from "next";
import Header from "@/components/Header";
import UsagesProduit from "@/components/UsagesProduit";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-gaufre";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier gaufré : touches en relief | PIM Industrie",
  },
  description: "Clavier gaufré sur mesure : la simplicité du clavier plat avec des touches en relief, à chaud ou à froid, et un clic possible par coupelle. IP65 en standard.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
    },
  },
  openGraph: {
    title: "Clavier gaufré : touches en relief | PIM Industrie",
    description: "Clavier gaufré sur mesure : la simplicité du clavier plat avec des touches en relief, à chaud ou à froid, et un clic possible par coupelle. IP65 en standard.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/industrie_claviers_domage.jpg",
        width: 1600,
        height: 1067,
        alt: "Le clavier gaufré – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier gaufré : touches en relief | PIM Industrie",
    description: "Clavier gaufré sur mesure : la simplicité du clavier plat avec des touches en relief, à chaud ou à froid, et un clic possible par coupelle. IP65 en standard.",
    images: ["https://www.pim-industrie.com/img/industrie_claviers_domage.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
      name: "Clavier gaufré : touches en relief | PIM Industrie",
      description: "Clavier gaufré sur mesure : la simplicité du clavier plat avec des touches en relief, à chaud ou à froid, et un clic possible par coupelle. IP65 en standard.",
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
          name: "Clavier gaufré",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier gaufré",
      description: "Clavier gaufré sur mesure : la simplicité du clavier plat avec des touches en relief, à chaud ou à froid, et un clic possible par coupelle. IP65 en standard.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
      serviceType: "Le clavier gaufré",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Clavier gaufré</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier gaufré</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">La simplicité du clavier plat, avec du relief en plus pour guider le doigt.</T></p>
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
                <p className="copy"><T k="t13">Les touches, ou d’autres éléments de la façade, sont mis en relief sous presse, à chaud ou à froid selon la matière. Toutes les formes de gaufrage sont possibles.</T></p>
                <p className="copy"><T k="t14">Une couche avec coupelle peut ajouter la sensation du clic.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">Le doigt trouve la touche sans regarder, et la façade gagne en finition.</T></p>
                <p className="copy"><T k="t17">On le choisit quand l’interface doit être robuste, lisible au toucher et soignée.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1677-detail-des-touches-telemecanique.webp" srcSet="/img/creations/IMG_1677-detail-des-touches-telemecanique-800.webp 800w, /img/creations/IMG_1677-detail-des-touches-telemecanique.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Touches en relief d’un clavier gaufré, PIM Industrie" width="1086" height="1448" /></div>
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
                <tr><th scope="row"><T k="t25">Relief</T></th><td><T k="t26">Toutes formes, à chaud ou à froid selon la matière</T></td></tr>
                <tr><th scope="row"><T k="t27">Sensation</T></th><td><T k="t28">Clic possible avec une couche à coupelle</T></td></tr>
                <tr><th scope="row"><T k="t29">Base</T></th><td><T k="t30">Clavier plat</T></td></tr>
                <tr><th scope="row"><T k="t31">Étanchéité</T></th><td><T k="t32">IP65 en standard</T></td></tr>
                <tr><th scope="row"><T k="t33">Séries</T></th><td><T k="t34">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t35">Quantité minimale</T></th><td><T k="t36">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t37">Délai de prototype</T></th><td><T k="t38">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <UsagesProduit route={ROUTE} items={[
          { id: "usage-automatisation", texte: "Le relief guide le doigt sur le pupitre, même sans regarder les touches.", img: { src: "/img/clavier-membrane-de-contact.webp", srcSet: "/img/clavier-membrane-de-contact-800.webp 800w, /img/clavier-membrane-de-contact.webp 1535w", width: 1535, height: 1024, alt: "Clavier gaufré, usage Automatisation" } },
          { id: "usage-machines", texte: "Les touches en relief restent identifiables avec des gants, au poste machine.", img: { src: "/img/clavier-gaufre-touches-en-relief.webp", srcSet: "/img/clavier-gaufre-touches-en-relief-800.webp 800w, /img/clavier-gaufre-touches-en-relief.webp 1152w", width: 1152, height: 864, alt: "Clavier gaufré, usage Machines-outils" } },
          { id: "usage-medical", texte: "Le relief aide le geste, tout en gardant une face étanche et nettoyable.", img: { src: "/img/clavier-membrane-de-contact.webp", srcSet: "/img/clavier-membrane-de-contact-800.webp 800w, /img/clavier-membrane-de-contact.webp 1535w", width: 1535, height: 1024, alt: "Clavier gaufré, usage Médical" } },
        ]} />
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t39">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l7" href="/pages/industrie/claviers/clavier-membrane"><T k="t40">Claviers à membrane</T></Lien><Lien k="l8" href="/pages/industrie/claviers/clavier-plat"><T k="t41">Clavier plat</T></Lien><Lien k="l9" href="/pages/industrie/claviers/clavier-coupelles"><T k="t42">Clavier à coupelles</T></Lien><Lien k="l10" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t43">Clavier rétroéclairé</T></Lien><Lien k="l11" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t44">Clavier électroluminescent</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t45">Afficheur 7 segments</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-capacitif"><T k="t46">Clavier capacitif</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-elastomere"><T k="t47">Clavier élastomère</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-etanche"><T k="t48">Clavier étanche IP65</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t49">Votre projet</T></p>
          <h2><T k="t50">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t51">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l16" className="btn white" href="/pages/contact/contact"><T k="t52">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
