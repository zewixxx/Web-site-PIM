import type { Metadata } from "next";
import Header from "@/components/Header";
import UsagesProduit from "@/components/UsagesProduit";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-plat";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier plat, clavier Lexan sur mesure | PIM Industrie",
  },
  description: "Clavier plat ou clavier Lexan : le clavier à membrane dans sa forme la plus simple, fin, résistant et sur mesure. Fabrication de claviers Lexan en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
    },
  },
  openGraph: {
    title: "Clavier plat, clavier Lexan sur mesure | PIM Industrie",
    description: "Clavier plat ou clavier Lexan : le clavier à membrane dans sa forme la plus simple, fin, résistant et sur mesure. Fabrication de claviers Lexan en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/clavier_plat_relegendable.jpg",
        width: 1600,
        height: 898,
        alt: "Le clavier plat – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier plat, clavier Lexan sur mesure | PIM Industrie",
    description: "Clavier plat ou clavier Lexan : le clavier à membrane dans sa forme la plus simple, fin, résistant et sur mesure. Fabrication de claviers Lexan en Alsace.",
    images: ["https://www.pim-industrie.com/img/clavier_plat_relegendable.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
      name: "Clavier plat, clavier Lexan sur mesure | PIM Industrie",
      description: "Clavier plat ou clavier Lexan : le clavier à membrane dans sa forme la plus simple, fin, résistant et sur mesure. Fabrication de claviers Lexan en Alsace.",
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
          name: "Clavier plat",
          item: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier plat",
      description: "Clavier plat ou clavier Lexan : le clavier à membrane dans sa forme la plus simple, fin, résistant et sur mesure. Fabrication de claviers Lexan en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-plat",
      serviceType: "Le clavier plat",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/claviers/clavier-membrane"><T k="t5">Claviers à membrane</T></Lien><span>/</span><T k="t7">Clavier plat</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Claviers à membrane</T></p>
                <h1><T k="t9">Le clavier plat</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Le clavier à membrane dans sa forme la plus simple, aussi appelé clavier Lexan. Fin, résistant, il s’adapte à presque tous les supports.</T></p>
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
                <p className="copy"><T k="t13">Une face décor, des circuits souples et des entretoises qui séparent les couches : c’est la base de tous nos claviers à membrane. La limande assure la connexion vers l’équipement.</T></p>
                <p className="copy"><T k="t14">Il est entièrement réalisé sur mesure, selon vos contraintes d’usage et d’environnement.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">Le contact se fait par une légère pression. C’est le bon choix quand l’interface doit rester fine, robuste et fiable.</T></p>
                <p className="copy"><T k="t17">Certaines touches peuvent recevoir une étiquette interchangeable : vous mettez à jour le marquage sans changer le clavier.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1665-clavier-chronoflo-2.webp" srcSet="/img/creations/IMG_1665-clavier-chronoflo-2-800.webp 800w, /img/creations/IMG_1665-clavier-chronoflo-2.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Clavier plat ChronoFLO, réalisation PIM Industrie" width="1448" height="1086" /></div>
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
                <tr><th scope="row"><T k="t25">Matériaux</T></th><td><T k="t26">Polyester ou polycarbonate (Lexan®), adhésifs</T></td></tr>
                <tr><th scope="row"><T k="t27">Épaisseur</T></th><td><T k="t28">À partir de 0,5 mm</T></td></tr>
                <tr><th scope="row"><T k="t29">Étanchéité</T></th><td><T k="t30">IP65 en standard</T></td></tr>
                <tr><th scope="row"><T k="t31">Option</T></th><td><T k="t32">Étiquette interchangeable sur certaines touches</T></td></tr>
                <tr><th scope="row"><T k="t33">Séries</T></th><td><T k="t34">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t35">Quantité minimale</T></th><td><T k="t36">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t37">Délai de prototype</T></th><td><T k="t38">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <UsagesProduit route={ROUTE} items={[
          { id: "usage-medical", texte: "La face plate se nettoie d’un geste et reste étanche sur un appareil désinfecté.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Clavier plat, usage Médical" } },
          { id: "usage-automatisation", texte: "Le clavier plat habille un pupitre : faible épaisseur, forme libre, décor imprimé.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Clavier plat, usage Automatisation" } },
          { id: "usage-electronique", texte: "Il se combine au circuit souple et aux composants posés sur le film.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Clavier plat, usage Électronique" } },
          { id: "usage-machines", texte: "IP65 en standard, il protège la commande de l’huile et de la poussière.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Clavier plat, usage Machines-outils" } },
          { id: "usage-transports", texte: "La face fermée supporte les lavages et les projections.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Clavier plat, usage Transports" } },
        ]} />
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t39">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l7" href="/pages/industrie/claviers/clavier-membrane"><T k="t40">Claviers à membrane</T></Lien><Lien k="l8" href="/pages/industrie/claviers/clavier-coupelles"><T k="t41">Clavier à coupelles</T></Lien><Lien k="l9" href="/pages/industrie/claviers/clavier-gaufre"><T k="t42">Clavier gaufré</T></Lien><Lien k="l10" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t43">Clavier rétroéclairé</T></Lien><Lien k="l11" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t44">Clavier électroluminescent</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t45">Afficheur 7 segments</T></Lien><Lien k="l13" href="/pages/industrie/claviers/clavier-capacitif"><T k="t46">Clavier capacitif</T></Lien><Lien k="l14" href="/pages/industrie/claviers/clavier-elastomere"><T k="t47">Clavier élastomère</T></Lien><Lien k="l15" href="/pages/industrie/claviers/clavier-etanche"><T k="t48">Clavier étanche IP65</T></Lien><Lien k="l16" href="/pages/industrie/lexan"><T k="t49">Le Lexan®</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t50">Votre projet</T></p>
          <h2><T k="t51">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t52">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l17" className="btn white" href="/pages/contact/contact"><T k="t53">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
