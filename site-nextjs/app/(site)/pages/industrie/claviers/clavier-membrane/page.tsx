import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/claviers/clavier-membrane";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Clavier à membrane, clavier souple | PIM Industrie",
  },
  description: "Fabricant de claviers à membrane (clavier souple, clavier Lexan) sur mesure : étanches IP65, polycarbonate ou polyester dès 0,5 mm. Devis en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
      "x-default": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
    },
  },
  openGraph: {
    title: "Clavier à membrane, clavier souple | PIM Industrie",
    description: "Fabricant de claviers à membrane (clavier souple, clavier Lexan) sur mesure : étanches IP65, polycarbonate ou polyester dès 0,5 mm. Devis en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/fonddroite_membrane.jpg",
        width: 1083,
        height: 1600,
        alt: "Le clavier à membrane – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clavier à membrane, clavier souple | PIM Industrie",
    description: "Fabricant de claviers à membrane (clavier souple, clavier Lexan) sur mesure : étanches IP65, polycarbonate ou polyester dès 0,5 mm. Devis en Alsace.",
    images: ["https://www.pim-industrie.com/img/fonddroite_membrane.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane#page",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
      name: "Clavier à membrane, clavier souple | PIM Industrie",
      description: "Fabricant de claviers à membrane (clavier souple, clavier Lexan) sur mesure : étanches IP65, polycarbonate ou polyester dès 0,5 mm. Devis en Alsace.",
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
      ],
    },
    {
      "@type": "Service",
      name: "Le clavier à membrane",
      description: "Fabricant de claviers à membrane (clavier souple, clavier Lexan) sur mesure : étanches IP65, polycarbonate ou polyester dès 0,5 mm. Devis en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
      serviceType: "Le clavier à membrane",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Claviers à membrane</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Industrie · Interfaces</T></p>
                <h1><T k="t7">Le clavier à membrane</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Fabrication de clavier à membrane (clavier souple) sur mesure : une interface homme-machine fine, étanche et adaptée à votre équipement, en polycarbonate (Lexan®) ou en polyester, à partir de 0,5 mm d’épaisseur.</T></p>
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
                <p className="copy"><T k="t11">Un clavier à membrane est un assemblage de films (polyester ou polycarbonate) et d’adhésifs. La face du dessus porte le décor ; en dessous, des circuits souples assurent le contact électrique. Une languette souple, la limande, se branche directement sur votre électronique. On l’appelle aussi clavier souple,</T>{" "}<Lien k="l4" className="link" href="/pages/industrie/lexan"><T k="t12">clavier Lexan</T></Lien>{" "}<T k="t13">ou clavier mou. On dit aussi, plus simplement, clavier membrane.</T></p>
                <p className="copy"><T k="t14">Par rapport à un clavier mécanique, il est plus fin, se nettoie facilement et prend la forme que vous voulez.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">On le choisit quand l’interface doit rester fiable, lisible et protégée, y compris dans un environnement difficile.</T></p>
                <p className="copy"><T k="t17">Nous couvrons toute la gamme : du clavier plat le plus simple jusqu’aux versions avec composants CMS, blindage ou éclairage. Le choix se fait avec vous, selon l’usage.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/claviers-a-membrane-piece.webp" srcSet="/img/claviers-a-membrane-piece-800.webp 800w, /img/claviers-a-membrane-piece.webp 986w" sizes="(max-width: 900px) 100vw, 50vw" alt="Claviers à membrane, réalisation PIM Industrie" width="986" height="605" /><Img k="i2" className="photo" src="/img/clavier-a-membrane-nappe-et-connecteur.webp" srcSet="/img/clavier-a-membrane-nappe-et-connecteur-800.webp 800w, /img/clavier-a-membrane-nappe-et-connecteur.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Clavier à membrane avec fenêtres d’affichage, nappe souple et connecteur serti, réalisation PIM Industrie" loading="lazy" style={{ marginTop: "24px" }} width="1600" height="900" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t18">Spécifications</T></p>
              <h2><T k="t19">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t20">Pour un devis de clavier à membrane, quantités et délais sont précisés selon la pièce et la série.</T></p>
              <p className="note"><T k="t21">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l5" className="link" href="/pages/ressources/glossaire"><T k="t22">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l6" className="btn" href="/pages/contact/contact"><T k="t24">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t25">Matériaux</T></th><td><T k="t26">Polycarbonate (Lexan®) ou polyester, adhésifs, circuits souples</T></td></tr>
                <tr><th scope="row"><T k="t27">Épaisseur</T></th><td><T k="t28">À partir de 0,5 mm</T></td></tr>
                <tr><th scope="row"><T k="t29">Étanchéité</T></th><td><T k="t30">IP65 en standard</T></td></tr>
                <tr><th scope="row"><T k="t31">Connexion</T></th><td><T k="t32">Limande souple vers l’équipement</T></td></tr>
                <tr><th scope="row"><T k="t33">Options</T></th><td><T k="t34">LED, micro-switch, blindage électromagnétique ou électrostatique, guide-doigt, composants CMS, circuit chauffant</T></td></tr>
                <tr><th scope="row"><T k="t35">Séries</T></th><td><T k="t36">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t37">Quantité minimale</T></th><td><T k="t38">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t39">Délai de prototype</T></th><td><T k="t40">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight" id="comparer">
          <div className="wrap">
            <p className="k"><T k="t41">Comparer</T></p>
            <h2 style={{ marginBottom: "28px" }}><T k="t42">Les huit types de claviers à membrane.</T></h2>
            <div className="table-wrap">
              <table className="compare">
                <thead>
                  <tr><th><T k="t43">Type</T></th><th><T k="t44">Sensation</T></th><th><T k="t45">Lumière, affichage</T></th><th><T k="t46">Atout principal</T></th></tr>
                </thead>
                <tbody>
                  <tr><th scope="row"><Lien k="l7" href="/pages/industrie/claviers/clavier-plat"><T k="t47">Plat</T></Lien></th><td><T k="t48">Légère pression</T></td><td><T k="t49">LED en option</T></td><td><T k="t50">Fin et résistant ; étiquette interchangeable</T></td></tr>
                  <tr><th scope="row"><Lien k="l8" href="/pages/industrie/claviers/clavier-coupelles"><T k="t51">À coupelles</T></Lien></th><td><T k="t52">Clic net, plusieurs duretés</T></td><td><T k="t53">Selon le clavier de base</T></td><td><T k="t54">1 million d’actionnements garantis</T></td></tr>
                  <tr><th scope="row"><Lien k="l9" href="/pages/industrie/claviers/clavier-gaufre"><T k="t55">Gaufré</T></Lien></th><td><T k="t56">Touches en relief ; clic possible</T></td><td><T k="t57">Selon option</T></td><td><T k="t58">Le doigt trouve la touche sans regarder</T></td></tr>
                  <tr><th scope="row"><Lien k="l10" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t59">Rétroéclairé</T></Lien></th><td><T k="t60">Selon le clavier de base</T></td><td><T k="t61">LED de puissance, fenêtres</T></td><td><T k="t62">Lisible dans la pénombre</T></td></tr>
                  <tr><th scope="row"><Lien k="l11" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t63">Électroluminescent</T></Lien></th><td><T k="t64">Selon le clavier de base</T></td><td><T k="t65">Lampe imprimée, lumière uniforme</T></td><td><T k="t66">Plan ou courbe, faible consommation</T></td></tr>
                  <tr><th scope="row"><Lien k="l12" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t67">Afficheur 7 segments</T></Lien></th><td><T k="t68">Selon le clavier de base</T></td><td><T k="t69">Chiffres et lettres par LED</T></td><td><T k="t70">Moins de 2 mm d’épaisseur</T></td></tr>
                  <tr><th scope="row"><Lien k="l13" href="/pages/industrie/claviers/clavier-capacitif"><T k="t71">Capacitif</T></Lien></th><td><T k="t72">Aucune touche mécanique</T></td><td><T k="t73">Rétroéclairage possible</T></td><td><T k="t74">Pas d’usure ; verre trempé ≥ 3 mm conseillé</T></td></tr>
                  <tr><th scope="row"><Lien k="l14" href="/pages/industrie/claviers/clavier-elastomere"><T k="t75">Élastomère</T></Lien></th><td><T k="t76">Relief et creux en silicone</T></td><td><T k="t77">Selon option</T></td><td><T k="t78">Très robuste, isolant</T></td></tr>
                </tbody>
              </table>
            </div>
            <p className="note"><T k="t79">Tous nos claviers à membrane sont conçus étanches, IP65 en standard.</T>{" "}<Lien k="l15" className="link" href="/pages/ressources/guide-clavier-membrane"><T k="t80">Lire le guide « Choisir son clavier à membrane »</T></Lien>.</p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain tight" id="usages">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t82">Selon votre domaine</T></p>
                <h2><T k="t83">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t84">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-medical">
                <summary><T k="t85">Médical</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/claviers-a-membrane-usage-medical.webp" srcSet="/img/claviers-a-membrane-usage-medical-800.webp 800w, /img/claviers-a-membrane-usage-medical.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Médical" loading="lazy" width="1280" height="720" />
                  <p><T k="t86">Sur un appareil médical, le clavier se nettoie, épouse le boîtier et reste étanche. Chaque pièce est testée avant de partir.</T>{" "}<Lien k="l16" className="link" href="/pages/industrie/domaines/domaine-medical"><T k="t87">Le domaine médical</T></Lien></p>
                </div>
              </details>
              <details id="usage-aeronautique">
                <summary><T k="t88">Aéronautique et défense</T></summary>
                <div className="in">
                  <Img k="i4" src="/img/claviers-a-membrane-usage-aeronautique-et-defense.webp" srcSet="/img/claviers-a-membrane-usage-aeronautique-et-defense-800.webp 800w, /img/claviers-a-membrane-usage-aeronautique-et-defense.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Aéronautique et défense" loading="lazy" width="1280" height="720" />
                  <p><T k="t89">Pour un équipement exposé, le clavier reste fin et lisible. Rétroéclairage ou électroluminescence s’ajoutent quand le poste manque de lumière.</T>{" "}<Lien k="l17" className="link" href="/pages/industrie/domaines/domaine-aeronautique"><T k="t90">Le domaine aéronautique et défense</T></Lien></p>
                </div>
              </details>
              <details id="usage-automobile">
                <summary><T k="t91">Automobile</T></summary>
                <div className="in">
                  <Img k="i5" src="/img/claviers-a-membrane-usage-automobile.webp" srcSet="/img/claviers-a-membrane-usage-automobile-800.webp 800w, /img/claviers-a-membrane-usage-automobile.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Automobile" loading="lazy" width="1280" height="720" />
                  <p><T k="t92">Le clavier habille une commande d’équipement ou d’atelier : faible épaisseur, forme libre, décor imprimé.</T>{" "}<Lien k="l18" className="link" href="/pages/industrie/domaines/domaine-automobile"><T k="t93">Le domaine automobile</T></Lien></p>
                </div>
              </details>
              <details id="usage-automatisation">
                <summary><T k="t94">Automatisation</T></summary>
                <div className="in">
                  <Img k="i6" src="/img/claviers-a-membrane-usage-automatisation.webp" srcSet="/img/claviers-a-membrane-usage-automatisation-800.webp 800w, /img/claviers-a-membrane-usage-automatisation.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Automatisation" loading="lazy" width="1280" height="720" />
                  <p><T k="t95">Sur un pupitre, le clavier porte le clic des coupelles, un afficheur ou un rétroéclairage, selon le geste de l’opérateur.</T>{" "}<Lien k="l19" className="link" href="/pages/industrie/domaines/domaine-automatisation"><T k="t96">Le domaine automatisation</T></Lien></p>
                </div>
              </details>
              <details id="usage-machines">
                <summary><T k="t97">Machines-outils</T></summary>
                <div className="in">
                  <Img k="i7" src="/img/claviers-a-membrane-usage-machines-outils.webp" srcSet="/img/claviers-a-membrane-usage-machines-outils-800.webp 800w, /img/claviers-a-membrane-usage-machines-outils.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Machines-outils" loading="lazy" width="1280" height="720" />
                  <p><T k="t98">Le clavier pilote la machine. Il côtoie souvent la plaque constructeur, dans une façade étanche.</T>{" "}<Lien k="l20" className="link" href="/pages/industrie/domaines/domaine-machines-outils"><T k="t99">Le domaine machines-outils</T></Lien></p>
                </div>
              </details>
              <details id="usage-nautique">
                <summary><T k="t100">Nautique</T></summary>
                <div className="in">
                  <Img k="i8" src="/img/claviers-a-membrane-usage-nautique.webp" srcSet="/img/claviers-a-membrane-usage-nautique-800.webp 800w, /img/claviers-a-membrane-usage-nautique.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Nautique" loading="lazy" width="1280" height="720" />
                  <p><T k="t101">En milieu humide, le clavier reste étanche et lisible sur un pupitre de bord.</T>{" "}<Lien k="l21" className="link" href="/pages/industrie/domaines/domaine-nautique"><T k="t102">Le domaine nautique</T></Lien></p>
                </div>
              </details>
              <details id="usage-electronique">
                <summary><T k="t103">Électronique</T></summary>
                <div className="in">
                  <Img k="i9" src="/img/claviers-a-membrane-usage-electronique.webp" srcSet="/img/claviers-a-membrane-usage-electronique-800.webp 800w, /img/claviers-a-membrane-usage-electronique.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Électronique" loading="lazy" width="1280" height="720" />
                  <p><T k="t104">Le clavier et le circuit souple forment un seul ensemble ; LED et CMS peuvent être intégrés.</T>{" "}<Lien k="l22" className="link" href="/pages/industrie/domaines/domaine-electronique"><T k="t105">Le domaine électronique</T></Lien></p>
                </div>
              </details>
              <details id="usage-transports">
                <summary><T k="t106">Transports</T></summary>
                <div className="in">
                  <Img k="i10" src="/img/claviers-a-membrane-usage-transports.webp" srcSet="/img/claviers-a-membrane-usage-transports-800.webp 800w, /img/claviers-a-membrane-usage-transports.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Claviers à membrane, usage Transports" loading="lazy" width="1280" height="720" />
                  <p><T k="t107">Sur un équipement de transport, le clavier reste étanche et lisible ; la plaque d’identification complète la traçabilité.</T>{" "}<Lien k="l23" className="link" href="/pages/industrie/domaines/domaine-transports"><T k="t108">Le domaine transports</T></Lien></p>
                </div>
              </details>
              <VoletsDomaines route={ROUTE} />
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="band" id="bureaux-etudes">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t109">Pour les bureaux d’études</T></p>
                <h2><T k="t110">Tout ce qu’il faut pour chiffrer votre clavier.</T></h2>
              </div>
              <p className="copy"><T k="t111">Nos capacités en un tableau, ce qu’il faut nous envoyer, et les réponses aux questions qu’on nous pose le plus. Réponse à votre demande sous 48 h ouvrées.</T></p>
            </div>
            <div className="split start">
              <div>
                <h3 className="sub-h"><T k="t112">Nos capacités</T></h3>
                <div className="table-wrap">
                  <table className="spec">
                    <tbody>
                      <tr><th scope="row"><T k="t113">Épaisseur</T></th><td><T k="t114">À partir de 0,5 mm</T></td></tr>
                      <tr><th scope="row"><T k="t115">Étanchéité</T></th><td><T k="t116">IP65 en standard</T></td></tr>
                      <tr><th scope="row"><T k="t117">Durée de vie</T></th><td><T k="t118">1 million d’actionnements garantis sur les claviers à coupelles</T></td></tr>
                      <tr><th scope="row"><T k="t119">Face décor</T></th><td><T k="t120">Polycarbonate (Lexan®) ou polyester, sérigraphié</T></td></tr>
                      <tr><th scope="row"><T k="t121">Circuit</T></th><td><T k="t122">Encre argent sur film polyester ou polycarbonate, raccordé par limande</T></td></tr>
                      <tr><th scope="row"><T k="t123">Lumière et affichage</T></th><td><T k="t124">LED de puissance, lampe électroluminescente, afficheur 7 segments</T></td></tr>
                      <tr><th scope="row"><T k="t125">Options</T></th><td><T k="t126">Micro-switch, blindage électromagnétique ou électrostatique, guide-doigt, composants CMS, circuit chauffant</T></td></tr>
                      <tr><th scope="row"><T k="t127">Découpe laser plastique</T></th><td><T k="t128">Tolérance inférieure à ± 0,3 mm</T></td></tr>
                      <tr><th scope="row"><T k="t129">Contrôle</T></th><td><T k="t130">Test électrique de chaque pièce : touches, LED, résistances de boucle, courts-circuits</T></td></tr>
                      <tr><th scope="row"><T k="t131">Séries</T></th><td><T k="t132">Prototype, puis petite ou grande série</T></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h3 className="sub-h"><T k="t133">Pour un devis rapide, envoyez-nous</T></h3>
                <ul className="ticks">
                  <li><T k="t134">Un plan ou un croquis coté (PDF, DXF, DWG, AI, JPG ou PNG)</T></li>
                  <li><T k="t135">Le nombre et la disposition des touches</T></li>
                  <li><T k="t136">La sensation voulue : légère pression, clic, relief ou tactile</T></li>
                  <li><T k="t137">L’éclairage ou l’affichage souhaité</T></li>
                  <li><T k="t138">L’environnement d’usage : nettoyage, projections, extérieur, gants</T></li>
                  <li><T k="t139">La façon de se raccorder à votre électronique</T></li>
                  <li><T k="t140">Les quantités : prototypes, puis série annuelle</T></li>
                  <li><T k="t141">Le délai que vous visez</T></li>
                </ul>
                <div className="actions"><Lien k="l24" className="btn" href="/pages/contact/contact"><T k="t142">Nous contacter</T></Lien><Lien k="l25" className="btn line" href="/pages/ressources/guide-clavier-membrane"><T k="t143">Choisir son clavier</T></Lien></div>
              </div>
            </div>
            <h3 className="sub-h" style={{ marginTop: "56px" }}><T k="t144">Questions fréquentes</T></h3>
            <div className="acc">
              <details>
                <summary><T k="t145">Faites-vous des prototypes ?</T></summary>
                <div className="in solo">
                  <p><T k="t146">Oui. Nous faisons un prototype, nous l’ajustons avec vous sur votre équipement, puis nous lançons la série.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t147">Quels fichiers envoyer ?</T></summary>
                <div className="in solo">
                  <p><T k="t148">Un plan ou un croquis coté en PDF, DXF, DWG ou AI. Une photo ou un croquis à main levée suffit pour un premier échange.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t149">À partir de quelle quantité ?</T></summary>
                <div className="in solo">
                  <p><T k="t150">De la petite à la grande série. Pour quelques pièces ou un décor à tester, l’impression numérique évite de fabriquer un cadre. Les quantités sont précisées au devis.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t151">Pouvez-vous nous aider à concevoir le clavier ?</T></summary>
                <div className="in solo">
                  <p><T k="t152">Oui, c’est notre première étape : choix du type de clavier, du marquage, du collage et de l’assemblage, même si le procédé n’est pas encore choisi.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t153">Comment la qualité est-elle suivie ?</T></summary>
                <div className="in solo">
                  <p><T k="t154">Notre système qualité est certifié ISO 9001 depuis 2000. Chaque pièce est testée électriquement puis contrôlée visuellement avant expédition.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t155">Sous quel délai répondez-vous ?</T></summary>
                <div className="in solo">
                  <p><T k="t156">Nous répondons aux demandes de devis sous 48 h ouvrées. Le délai de fabrication est précisé dans le devis.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t157">Signez-vous un accord de confidentialité ?</T></summary>
                <div className="in solo">
                  <p><T k="t158">Oui, sur demande, avant que vous nous envoyiez vos plans.</T></p>
                </div>
              </details>
            </div>
            <p className="note"><T k="t159">Dimensions maximales, températures d’usage et connecteurs : précisés avec vous selon le projet.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b8">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t160">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l26" href="/pages/industrie/claviers/clavier-plat"><T k="t161">Clavier plat</T></Lien><Lien k="l27" href="/pages/industrie/claviers/clavier-coupelles"><T k="t162">Clavier à coupelles</T></Lien><Lien k="l28" href="/pages/industrie/claviers/clavier-gaufre"><T k="t163">Clavier gaufré</T></Lien><Lien k="l29" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t164">Clavier rétroéclairé</T></Lien><Lien k="l30" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t165">Clavier électroluminescent</T></Lien><Lien k="l31" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t166">Afficheur 7 segments</T></Lien><Lien k="l32" href="/pages/industrie/claviers/clavier-capacitif"><T k="t167">Clavier capacitif</T></Lien><Lien k="l33" href="/pages/industrie/claviers/clavier-elastomere"><T k="t168">Clavier élastomère</T></Lien><Lien k="l34" href="/pages/industrie/claviers/clavier-etanche"><T k="t169">Clavier étanche IP65</T></Lien><Lien k="l35" href="/pages/industrie/lexan"><T k="t170">Le Lexan®</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t171">Votre projet</T></p>
          <h2><T k="t172">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t173">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l36" className="btn white" href="/pages/contact/contact"><T k="t174">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
