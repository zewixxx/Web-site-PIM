import type { Metadata } from "next";
import DonneesDomaines from "@/components/DonneesDomaines";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/entreprise/references";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Réalisations : claviers et étiquettes | PIM Industrie",
  },
  description: "Claviers à membrane, circuits souples, faces avant, plaques métal, étiquettes, dômage et PLV fabriqués à Marckolsheim. Filtrez par famille ou par domaine.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/entreprise/references",
    languages: {
      fr: "https://www.pim-industrie.com/pages/entreprise/references",
      "x-default": "https://www.pim-industrie.com/pages/entreprise/references",
    },
  },
  openGraph: {
    title: "Réalisations : claviers et étiquettes | PIM Industrie",
    description: "Claviers à membrane, circuits souples, faces avant, plaques métal, étiquettes, dômage et PLV fabriqués à Marckolsheim. Filtrez par famille ou par domaine.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/entreprise/references",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/clavier_plat_relegendable.jpg",
        width: 1600,
        height: 898,
        alt: "Des pièces faites pour durer, et pour être vues. – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Réalisations : claviers et étiquettes | PIM Industrie",
    description: "Claviers à membrane, circuits souples, faces avant, plaques métal, étiquettes, dômage et PLV fabriqués à Marckolsheim. Filtrez par famille ou par domaine.",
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
      "@id": "https://www.pim-industrie.com/pages/entreprise/references#page",
      url: "https://www.pim-industrie.com/pages/entreprise/references",
      name: "Réalisations : claviers et étiquettes | PIM Industrie",
      description: "Claviers à membrane, circuits souples, faces avant, plaques métal, étiquettes, dômage et PLV fabriqués à Marckolsheim. Filtrez par famille ou par domaine.",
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
          name: "Réalisations",
          item: "https://www.pim-industrie.com/pages/entreprise/references",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Des pièces faites pour durer, et pour être vues.",
      description: "Claviers à membrane, circuits souples, faces avant, plaques métal, étiquettes, dômage et PLV fabriqués à Marckolsheim. Filtrez par famille ou par domaine.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/entreprise/references",
      serviceType: "Des pièces faites pour durer, et pour être vues.",
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="realisations" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Réalisations</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t4">Réalisations</T></p>
                <h1><T k="t5">Des pièces faites pour durer, et pour être vues.</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Claviers, circuits souples, faces avant, plaques métal, étiquettes, dômage et PLV : quelques pièces sorties de notre atelier de Marckolsheim, pour l’industrie comme pour le luxe.</T></p>
              </div>
            </div>
            <div className="filters" role="group" aria-label="Filtrer les réalisations">
              <button type="button" data-filter="tout" className="on" aria-pressed="true"><T k="t7">Tout voir</T></button>
              <button type="button" data-filter="industrie" aria-pressed="false"><T k="t8">Industrie</T></button>
              <button type="button" data-filter="claviers" aria-pressed="false"><T k="t9">Claviers</T></button>
              <button type="button" data-filter="circuits" aria-pressed="false"><T k="t10">Circuits</T></button>
              <button type="button" data-filter="faces" aria-pressed="false"><T k="t11">Faces avant</T></button>
              <button type="button" data-filter="facades" aria-pressed="false"><T k="t12">Plaques métal</T></button>{" "}
              <span className="sep" aria-hidden="true" />
              <button type="button" data-filter="luxe" aria-pressed="false"><T k="t13">Luxe</T></button>
              <button type="button" data-filter="etiquettes" aria-pressed="false"><T k="t14">Étiquettes</T></button>
              <button type="button" data-filter="plv" aria-pressed="false"><T k="t15">PLV</T></button>{" "}
              <span className="sep" aria-hidden="true" />
              <label className="sr" htmlFor="filter-domaine"><T k="t16">Domaine</T></label>
              <select id="filter-domaine"><option value="">Tous les domaines</option><option value="medical">Médical</option><option value="aeronautique">Aéronautique et défense</option><option value="automobile">Automobile</option><option value="automatisation">Automatisation</option><option value="machines">Machines-outils</option><option value="nautique">Nautique</option><option value="electronique">Électronique</option><option value="transports">Transports</option></select>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain tight">
          <div className="wrap">
            <h2 className="sr"><T k="t17">Les réalisations</T></h2>
            <DonneesDomaines />
            <div className="tiles folio"><Lien k="l22" className="tile" href="/pages/industrie/claviers/clavier-membrane" data-cat="claviers industrie" data-domaine="medical aeronautique automobile automatisation machines nautique electronique transports"><Img k="i36" src="/img/clavier-a-membrane-nappe-et-connecteur.webp" srcSet="/img/clavier-a-membrane-nappe-et-connecteur-800.webp 800w, /img/clavier-a-membrane-nappe-et-connecteur.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier à membrane avec nappe souple et connecteur, fabriqué par PIM Industrie" loading="lazy" width="1600" height="900" /><span className="body">
                  <h3><T k="t82">Clavier à membrane</T></h3>
                  <p><T k="t83">Une interface homme-machine fine, étanche et adaptée à votre équipement, en polycarbonate ou en polyester.</T></p>
                  <span className="more"><T k="t84">Voir la fiche</T></span>
                </span></Lien><Lien k="l2" className="tile" href="/pages/industrie/claviers/clavier-plat" data-cat="claviers industrie" data-domaine="medical automatisation machines nautique transports"><Img k="i1" src="/img/creations/IMG_1665-clavier-chronoflo-2.webp" srcSet="/img/creations/IMG_1665-clavier-chronoflo-2-800.webp 800w, /img/creations/IMG_1665-clavier-chronoflo-2.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier plat ChronoFLO, fabriqué par PIM Industrie" loading="lazy" width="1448" height="1086" /><span className="body">
                  <h3><T k="t18">Clavier plat</T></h3>
                  <p><T k="t19">Membrane plate et étiquette interchangeable, pour un pupitre lisible et facile à mettre à jour.</T></p>
                  <span className="more"><T k="t20">Voir la fiche</T></span>
                </span></Lien><Lien k="l3" className="tile" href="/pages/industrie/claviers/clavier-coupelles" data-cat="claviers industrie" data-domaine="automatisation machines"><Img k="i2" src="/img/clavier-a-coupelles-realisation-pim-industrie.webp" srcSet="/img/clavier-a-coupelles-realisation-pim-industrie-800.webp 800w, /img/clavier-a-coupelles-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier à coupelles, fabriqué par PIM Industrie" loading="lazy" width="1600" height="900" /><span className="body">
                  <h3><T k="t21">Clavier à coupelles</T></h3>
                  <p><T k="t22">Un clic net et plusieurs duretés, pour les commandes de machine.</T></p>
                  <span className="more"><T k="t23">Voir la fiche</T></span>
                </span></Lien><Lien k="l4" className="tile" href="/pages/industrie/claviers/clavier-retroeclaire" data-cat="claviers industrie" data-domaine="aeronautique automatisation nautique transports"><Img k="i3" src="/img/clavier-retroeclaire-fabrication-pim-industrie.webp" alt="Clavier rétroéclairé, fabriqué par PIM Industrie" loading="lazy" width="900" height="900" /><span className="body">
                  <h3><T k="t24">Clavier rétroéclairé</T></h3>
                  <p><T k="t25">LED intégrées, pour une interface lisible dans la pénombre.</T></p>
                  <span className="more"><T k="t26">Voir la fiche</T></span>
                </span></Lien><Lien k="l5" className="tile" href="/pages/industrie/claviers/clavier-gaufre" data-cat="claviers industrie" data-domaine="automatisation machines"><Img k="i4" src="/img/creations/IMG_1677-detail-des-touches-telemecanique.webp" srcSet="/img/creations/IMG_1677-detail-des-touches-telemecanique-800.webp 800w, /img/creations/IMG_1677-detail-des-touches-telemecanique.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Touches en relief d’un clavier gaufré, PIM Industrie" loading="lazy" width="1086" height="1448" /><span className="body">
                  <h3><T k="t27">Clavier gaufré</T></h3>
                  <p><T k="t28">Relief à chaud ou à froid, pour guider le doigt sans perdre l’étanchéité.</T></p>
                  <span className="more"><T k="t29">Voir la fiche</T></span>
                </span></Lien><Lien k="l23" className="tile" href="/pages/industrie/claviers/clavier-etanche" data-cat="claviers industrie" data-domaine="medical machines nautique transports"><Img k="i37" src="/img/clavier-etanche-ip65-fabrication-pim-industrie.webp" srcSet="/img/clavier-etanche-ip65-fabrication-pim-industrie-800.webp 800w, /img/clavier-etanche-ip65-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier étanche IP65, fabriqué par PIM Industrie" loading="lazy" width="1600" height="1600" /><span className="body">
                  <h3><T k="t85">Clavier étanche</T></h3>
                  <p><T k="t86">Tous nos claviers à membrane sont conçus étanches : IP65 en standard.</T></p>
                  <span className="more"><T k="t87">Voir la fiche</T></span>
                </span></Lien><Lien k="l24" className="tile" href="/pages/industrie/claviers/clavier-capacitif" data-cat="claviers industrie" data-domaine="medical electronique"><Img k="i38" src="/img/clavier-capacitif-fabrication-pim-industrie.webp" alt="Clavier capacitif, fabriqué par PIM Industrie" loading="lazy" width="900" height="900" /><span className="body">
                  <h3><T k="t88">Clavier capacitif</T></h3>
                  <p><T k="t89">Des zones tactiles sans touche mécanique, derrière une façade lisse.</T></p>
                  <span className="more"><T k="t90">Voir la fiche</T></span>
                </span></Lien><Lien k="l25" className="tile" href="/pages/industrie/claviers/clavier-elastomere" data-cat="claviers industrie" data-domaine="machines nautique"><Img k="i39" src="/img/clavier-elastomere-fabrication-pim-industrie.webp" srcSet="/img/clavier-elastomere-fabrication-pim-industrie-800.webp 800w, /img/clavier-elastomere-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier élastomère en silicone, fabriqué par PIM Industrie" loading="lazy" width="1600" height="900" /><span className="body">
                  <h3><T k="t91">Clavier élastomère</T></h3>
                  <p><T k="t92">Des touches en silicone, robustes et isolantes, dont on choisit la forme, la couleur et le relief.</T></p>
                  <span className="more"><T k="t93">Voir la fiche</T></span>
                </span></Lien><Lien k="l26" className="tile" href="/pages/industrie/claviers/clavier-electroluminescent" data-cat="claviers industrie" data-domaine="aeronautique"><Img k="i40" src="/img/clavier-electroluminescent-realisation-pim-industrie.webp" srcSet="/img/clavier-electroluminescent-realisation-pim-industrie-800.webp 800w, /img/clavier-electroluminescent-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier électroluminescent, fabriqué par PIM Industrie" loading="lazy" width="1600" height="1192" /><span className="body">
                  <h3><T k="t94">Clavier électroluminescent</T></h3>
                  <p><T k="t95">Une lampe imprimée pour une lumière douce et uniforme derrière le décor.</T></p>
                  <span className="more"><T k="t96">Voir la fiche</T></span>
                </span></Lien><Lien k="l27" className="tile" href="/pages/industrie/claviers/clavier-afficheur-7-segments" data-cat="claviers industrie" data-domaine="automatisation"><Img k="i41" src="/img/afficheur-7-segments-realisation-pim-industrie.webp" alt="Clavier à afficheur 7 segments, fabriqué par PIM Industrie" loading="lazy" width="900" height="900" /><span className="body">
                  <h3><T k="t97">Clavier à afficheur 7 segments</T></h3>
                  <p><T k="t98">Des chiffres et des lettres affichés directement dans le clavier, en moins de 2 mm d’épaisseur.</T></p>
                  <span className="more"><T k="t99">Voir la fiche</T></span>
                </span></Lien><Lien k="l6" className="tile" href="/pages/industrie/circuit-souple" data-cat="circuits industrie" data-domaine="automobile electronique"><Img k="i5" src="/img/circuit-souple-film-en-main.webp" srcSet="/img/circuit-souple-film-en-main-800.webp 800w, /img/circuit-souple-film-en-main.webp 1386w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Circuit souple, fabriqué par PIM Industrie" loading="lazy" width="1386" height="1135" /><span className="body">
                  <h3><T k="t30">Circuit souple</T></h3>
                  <p><T k="t31">Encre argent sur film polyester ou polycarbonate, raccordé par limande.</T></p>
                  <span className="more"><T k="t32">Voir la fiche</T></span>
                </span></Lien><Lien k="l7" className="tile" href="/pages/industrie/electronique-imprimee" data-cat="circuits industrie" data-domaine="electronique"><Img k="i6" src="/img/creations/IMG_1669-film-pim-en-forme-de-main.webp" srcSet="/img/creations/IMG_1669-film-pim-en-forme-de-main-800.webp 800w, /img/creations/IMG_1669-film-pim-en-forme-de-main.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Film imprimé en forme de main, PIM Industrie" loading="lazy" width="1448" height="1086" /><span className="body">
                  <h3><T k="t33">Électronique imprimée</T></h3>
                  <p><T k="t34">Capteurs, haptique, chauffage, son : des fonctions imprimées sur film souple.</T></p>
                  <span className="more"><T k="t35">Voir la fiche</T></span>
                </span></Lien><Lien k="l8" className="tile" href="/pages/industrie/face-avant-plastique" data-cat="faces industrie" data-domaine="medical automobile automatisation transports"><Img k="i7" src="/img/creations/IMG_1663-facade-de-commande-esthetique.webp" srcSet="/img/creations/IMG_1663-facade-de-commande-esthetique-800.webp 800w, /img/creations/IMG_1663-facade-de-commande-esthetique.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Face avant plastique de commande, PIM Industrie" loading="lazy" width="1448" height="1086" /><span className="body">
                  <h3><T k="t36">Face avant plastique</T></h3>
                  <p><T k="t37">Sérigraphie, reliefs et fenêtres sur un support découpé au format de la machine.</T></p>
                  <span className="more"><T k="t38">Voir la fiche</T></span>
                </span></Lien><Lien k="l28" className="tile" href="/pages/industrie/lexan" data-cat="faces claviers industrie" data-domaine="medical automatisation machines nautique"><Img k="i42" src="/img/clavier-plat-realisation-pim-industrie.webp" srcSet="/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier Lexan sérigraphié, fabriqué par PIM Industrie" loading="lazy" width="1600" height="898" /><span className="body">
                  <h3><T k="t100">Lexan®</T></h3>
                  <p><T k="t101">Film polycarbonate sérigraphié et découpé sur mesure : face décor de clavier, face avant ou étiquette.</T></p>
                  <span className="more"><T k="t102">Voir la fiche</T></span>
                </span></Lien><Lien k="l9" className="tile" href="/pages/industrie/facade-metal" data-cat="facades industrie" data-domaine="automobile aeronautique machines transports"><Img k="i8" src="/img/facades-et-plaques-metal-fabrication-pim-industrie.webp" srcSet="/img/facades-et-plaques-metal-fabrication-pim-industrie-800.webp 800w, /img/facades-et-plaques-metal-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Plaque métal gravée, fabriquée par PIM Industrie" loading="lazy" width="1600" height="1600" /><span className="body">
                  <h3><T k="t39">Plaque métal gravée</T></h3>
                  <p><T k="t40">Plaque constructeur, d’identification ou de conformité, gravée au laser et découpée.</T></p>
                  <span className="more"><T k="t41">Voir la fiche</T></span>
                </span></Lien><Lien k="l29" className="tile" href="/pages/industrie/plaque-constructeur" data-cat="facades industrie" data-domaine="machines transports automobile aeronautique"><Img k="i43" src="/img/gravure-sur-metal-atelier-pim.webp" srcSet="/img/gravure-sur-metal-atelier-pim-800.webp 800w, /img/gravure-sur-metal-atelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Gravure d’une plaque en métal" loading="lazy" width="1600" height="900" /><span className="body">
                  <h3><T k="t103">Plaque constructeur</T></h3>
                  <p><T k="t104">Aluminium, inox ou laiton : l’identité de votre machine et ses mentions obligatoires, gravée et découpée.</T></p>
                  <span className="more"><T k="t105">Voir la fiche</T></span>
                </span></Lien><Lien k="l10" className="tile" href="/pages/luxe/etiquette-vins-spiritueux" data-cat="etiquettes luxe" data-domaine=""><Img k="i9" src="/img/creations/IMG_1659-nicolas-feuillatte-detail.webp" srcSet="/img/creations/IMG_1659-nicolas-feuillatte-detail-800.webp 800w, /img/creations/IMG_1659-nicolas-feuillatte-detail.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Étiquette métal Nicolas Feuillatte, PIM Industrie" loading="lazy" style={{ objectPosition: "center 68%" }} width="1086" height="1448" /><span className="body">
                  <h3><T k="t42">Étiquette métal</T></h3>
                  <p><T k="t43">Insert métal pour spiritueux, en encres couleur et miroir.</T></p>
                  <span className="more"><T k="t44">Voir la fiche</T></span>
                </span></Lien><Lien k="l11" className="tile" href="/pages/luxe/etiquette-vins-spiritueux" data-cat="etiquettes luxe" data-domaine=""><Img k="i10" src="/img/creations/IMG_1672-medaillon-the-real-blue-gin.webp" srcSet="/img/creations/IMG_1672-medaillon-the-real-blue-gin-800.webp 800w, /img/creations/IMG_1672-medaillon-the-real-blue-gin.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Médaillon métal sur un flacon de gin, PIM Industrie" loading="lazy" width="1086" height="1448" /><span className="body">
                  <h3><T k="t45">Médaillon métal</T></h3>
                  <p><T k="t46">Médaillon embossé pour bouteille ou coffret.</T></p>
                  <span className="more"><T k="t47">Voir la fiche</T></span>
                </span></Lien><Lien k="l12" className="tile" href="/pages/luxe/domage-resine" data-cat="etiquettes luxe" data-domaine=""><Img k="i11" src="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp" srcSet="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim-800.webp 800w, /img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Dépôt de résine sur une étiquette, atelier PIM" loading="lazy" width="1600" height="1059" /><span className="body">
                  <h3><T k="t48">Dômage résine</T></h3>
                  <p><T k="t49">Un relief brillant déposé sur une étiquette imprimée.</T></p>
                  <span className="more"><T k="t50">Voir la fiche</T></span>
                </span></Lien><Lien k="l13" className="tile" href="/pages/luxe/plv" data-cat="plv luxe" data-domaine=""><Img k="i12" src="/img/creations/IMG_1661-presentoir-a-champagne-pim.webp" srcSet="/img/creations/IMG_1661-presentoir-a-champagne-pim-800.webp 800w, /img/creations/IMG_1661-presentoir-a-champagne-pim.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Présentoir à champagne, PIM Industrie" loading="lazy" width="1086" height="1448" /><span className="body">
                  <h3><T k="t51">PLV et présentoir</T></h3>
                  <p><T k="t52">Présentoir et habillage pour le lieu de vente.</T></p>
                  <span className="more"><T k="t53">Voir la fiche</T></span>
                </span></Lien><Lien k="l14" className="tile" href="/pages/luxe/plv-lumineuse" data-cat="plv luxe" data-domaine=""><Img k="i13" src="/img/coffret-eclaire-realisation-pim-industrie.webp" srcSet="/img/coffret-eclaire-realisation-pim-industrie-800.webp 800w, /img/coffret-eclaire-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="PLV lumineuse, fabriquée par PIM Industrie" loading="lazy" width="1600" height="900" /><span className="body">
                  <h3><T k="t54">PLV lumineuse</T></h3>
                  <p><T k="t55">Coffret éclairé pour mettre une bouteille en avant.</T></p>
                  <span className="more"><T k="t56">Voir la fiche</T></span>
                </span></Lien><Lien k="l16" className="tile" href="/pages/luxe/presentoir-plexiglas" data-cat="plv luxe" data-domaine=""><Img k="i15" src="/img/presentoir-en-plexiglas-realisation-pim-industrie.webp" srcSet="/img/presentoir-en-plexiglas-realisation-pim-industrie-800.webp 800w, /img/presentoir-en-plexiglas-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Présentoir en plexiglas, fabriqué par PIM Industrie" loading="lazy" width="1600" height="1068" /><span className="body">
                  <h3><T k="t60">Présentoir en plexiglas</T></h3>
                  <p><T k="t61">Découpe laser, gravure et sérigraphie sur plexiglas.</T></p>
                  <span className="more"><T k="t62">Voir la fiche</T></span>
                </span></Lien><Lien k="l17" className="tile" href="/pages/luxe/insert-parfum-cosmetique" data-cat="etiquettes luxe" data-domaine=""><Img k="i16" src="/img/creations/IMG_1675-flacon-au-monogramme-ysl.webp" srcSet="/img/creations/IMG_1675-flacon-au-monogramme-ysl-800.webp 800w, /img/creations/IMG_1675-flacon-au-monogramme-ysl.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Insert métal sur un flacon, PIM Industrie" loading="lazy" width="1086" height="1448" /><span className="body">
                  <h3><T k="t63">Inserts pour flacons</T></h3>
                  <p><T k="t64">Pièces métal imprimées et découpées pour parfums et cosmétiques.</T></p>
                  <span className="more"><T k="t65">Voir la fiche</T></span>
                </span></Lien><Lien k="l18" className="tile" href="/pages/luxe/domage-resine" data-cat="etiquettes luxe" data-domaine=""><Img k="i17" src="/img/dome-resine-tigre.webp" srcSet="/img/dome-resine-tigre-800.webp 800w, /img/dome-resine-tigre.webp 900w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Pièce dômée, fabriquée par PIM Industrie" loading="lazy" width="900" height="900" /><span className="body">
                  <h3><T k="t66">Étiquette 3D (doming)</T></h3>
                  <p><T k="t67">Résine transparente qui donne volume et brillance.</T></p>
                  <span className="more"><T k="t68">Voir la fiche</T></span>
                </span></Lien><Lien k="l19" className="tile" href="/pages/luxe/etiquette-plastique" data-cat="etiquettes luxe" data-domaine=""><Img k="i18" src="/img/etiquette-plastique-decoupe.webp" srcSet="/img/etiquette-plastique-decoupe-800.webp 800w, /img/etiquette-plastique-decoupe.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Étiquette plastique imprimée et découpée, PIM Industrie" loading="lazy" width="1600" height="1456" /><span className="body">
                  <h3><T k="t69">Étiquette plastique</T></h3>
                  <p><T k="t70">Sérigraphie et découpe laser, teintes Pantone ou RAL.</T></p>
                  <span className="more"><T k="t71">Voir la fiche</T></span>
                </span></Lien></div>
            <p className="empty muted"><T k="t72">Aucune réalisation pour ce filtre.</T>{" "}<Lien k="l20" className="link" href="/pages/contact/contact"><T k="t73">Nous contacter</T></Lien>.</p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band">
          <div className="wrap">
            <div className="head-center">
              <p className="k"><T k="t75">Références</T></p>
              <h2><T k="t76">Ils nous font confiance</T></h2>
            </div>
            <div className="logos">
              <div><Img k="i19" src="/img/logos/logo-bosch.webp" alt="Bosch" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i20" src="/img/logos/logo-siemens.webp" alt="Siemens" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i21" src="/img/logos/logo-honeywell.webp" alt="Honeywell" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i22" src="/img/logos/logo-gaggenau.webp" alt="Gaggenau" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i23" src="/img/logos/logo-mettler-toledo.webp" alt="Mettler Toledo" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i24" src="/img/logos/logo-saia-burgess.webp" alt="Saia-Burgess" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i25" src="/img/logos/logo-meiko.webp" alt="Meiko" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i26" src="/img/logos/logo-stago.webp" alt="Stago" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i27" src="/img/logos/logo-rafi.webp" alt="Rafi" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i28" src="/img/logos/logo-drinkotec.webp" alt="Drinkotec" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i29" src="/img/logos/logo-salomon.webp" alt="Salomon" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i30" src="/img/logos/logo-chanel.webp" alt="Chanel" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i31" src="/img/logos/logo-guerlain.webp" alt="Guerlain" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i32" src="/img/logos/logo-hennessy.webp" alt="Hennessy" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i33" src="/img/logos/logo-devaux.webp" alt="Devaux" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i34" src="/img/logos/logo-pere-magloire.webp" alt="Père Magloire" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i35" src="/img/logos/logo-calvados-boulard.webp" alt="Calvados Boulard" loading="lazy" width="640" height="320" /></div>
            </div>
            <p className="note center" style={{ marginTop: "22px" }}><T k="t77">Des études de cas détaillées (le besoin, la solution, le résultat) viendront compléter cette page.</T></p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t78">Votre projet</T></p>
          <h2><T k="t79">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t80">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l21" className="btn white" href="/pages/contact/contact"><T k="t81">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
