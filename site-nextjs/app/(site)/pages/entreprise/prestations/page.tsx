import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/entreprise/prestations";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Sérigraphie industrielle, découpe, gravure | PIM Industrie",
  },
  description: "Conseil, création, impression numérique, sérigraphie industrielle, découpe et gravure, finition, contrôle et livraison : huit étapes sous un même toit.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/entreprise/prestations",
    languages: {
      fr: "https://www.pim-industrie.com/pages/entreprise/prestations",
      "x-default": "https://www.pim-industrie.com/pages/entreprise/prestations",
    },
  },
  openGraph: {
    title: "Sérigraphie industrielle, découpe, gravure | PIM Industrie",
    description: "Conseil, création, impression numérique, sérigraphie industrielle, découpe et gravure, finition, contrôle et livraison : huit étapes sous un même toit.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/entreprise/prestations",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/pupitre-industriel.webp",
        width: 1500,
        height: 1049,
        alt: "Du conseil à la livraison, huit étapes sous le même toit. – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sérigraphie industrielle, découpe, gravure | PIM Industrie",
    description: "Conseil, création, impression numérique, sérigraphie industrielle, découpe et gravure, finition, contrôle et livraison : huit étapes sous un même toit.",
    images: ["https://www.pim-industrie.com/img/pupitre-industriel.webp"],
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
      "@id": "https://www.pim-industrie.com/pages/entreprise/prestations#page",
      url: "https://www.pim-industrie.com/pages/entreprise/prestations",
      name: "Sérigraphie industrielle, découpe, gravure | PIM Industrie",
      description: "Conseil, création, impression numérique, sérigraphie industrielle, découpe et gravure, finition, contrôle et livraison : huit étapes sous un même toit.",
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
          name: "Nos prestations",
          item: "https://www.pim-industrie.com/pages/entreprise/prestations",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Du conseil à la livraison, huit étapes sous le même toit.",
      description: "Conseil, création, impression numérique, sérigraphie industrielle, découpe et gravure, finition, contrôle et livraison : huit étapes sous un même toit.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/entreprise/prestations",
      serviceType: "Du conseil à la livraison, huit étapes sous le même toit.",
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="prestations" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Nos prestations</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t4">Nos prestations</T></p>
                <h1><T k="t5">Du conseil à la livraison, huit étapes sous le même toit.</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Vous pouvez nous confier toute la chaîne ou une seule étape. Et si le procédé n’est pas encore choisi, commencez par le conseil : c’est fait pour ça.</T></p>
                <div className="actions"><Lien k="l2" className="btn" href="/pages/contact/contact"><T k="t7">Nous contacter</T></Lien><a className="btn line" href="#parc"><T k="t8">Le parc machines</T></a></div>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain tight" id="etapes">
          <div className="wrap">
            <p className="note" style={{ margin: "0 0 16px" }}><T k="t9">Choisissez une étape pour en lire le détail.</T></p>
            <div className="pr" data-tabs="">
              <div className="pr-tabs" role="tablist" aria-label="Les huit étapes"><a className="pr-tab" role="tab" href="#conseil" id="tab-conseil" aria-controls="conseil" aria-selected="false"><span className="n"><T k="t10">01</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5" /><path d="M4 13.5V6a2 2 0 0 1 2-2h2" /><path d="M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /></svg>
                  </span><b><T k="t11">Conseil et expertise</T></b><span className="d"><T k="t12">Nous partons de votre besoin et vous orientons, même si le procédé n’est pas encore choisi.</T></span></a><a className="pr-tab" role="tab" href="#creation" id="tab-creation" aria-controls="creation" aria-selected="false"><span className="n"><T k="t13">02</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="1.5" /><path d="M12 17v3.5M8 21h8" /><path d="M5 13.5c1.4-3.4 3-3.4 4.2-1.4" /><path d="m15.8 5.6 2.6 2.6-6.4 6.4-3.4.8.8-3.4z" /><path d="m14.2 7.2 2.6 2.6" /></svg>
                  </span><b><T k="t14">Création graphique et design</T></b><span className="d"><T k="t15">Mise en page, teintes et fichiers prêts à produire, pour un rendu fidèle d’une série à l’autre.</T></span></a><a className="pr-tab" role="tab" href="#numerique" id="tab-numerique" aria-controls="numerique" aria-selected="false"><span className="n"><T k="t16">03</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><circle cx="5.2" cy="9" r="4" /><circle cx="5.2" cy="9" r="1.1" fill="currentColor" /><path d="M5.2 5H19a3.5 3.5 0 0 1 3.5 3.5V19H10.3a1 1 0 0 1-1-1v-5H5.2" /><rect x="11.8" y="8" width="8.7" height="8" rx=".7" /><circle cx="14.3" cy="10.5" r="1" /><path d="m13.3 14.6 1.8-1.8 1.3 1.1 2.3-2.2" /></svg>
                  </span><b><T k="t17">Impression numérique</T></b><span className="d"><T k="t18">De l’unité à la petite série, quand le numérique est le bon choix.</T></span></a><a className="pr-tab" role="tab" href="#serigraphie" id="tab-serigraphie" aria-controls="serigraphie" aria-selected="false"><span className="n"><T k="t19">04</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M10 6V3.8Q10 2.5 11.3 2.5h3.4Q16 2.5 16 3.8V6" /><rect x="5.5" y="6" width="15" height="3" rx=".8" /><g transform="matrix(1 0 -0.45 1 7.6 0)"><rect x="3" y="12" width="16" height="9.5" rx="1" /><rect x="5.5" y="14" width="11" height="5.5" rx=".5" /><path d="M8.25 14v5.5M11 14v5.5M13.75 14v5.5M5.5 16.75h11" /></g></svg>
                  </span><b><T k="t20">Sérigraphie</T></b><span className="d"><T k="t21">Encres décor et conductrices, sur plastique et sur métal. Le cœur de l’atelier.</T></span></a><a className="pr-tab" role="tab" href="#decoupe" id="tab-decoupe" aria-controls="decoupe" aria-selected="false"><span className="n"><T k="t22">05</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect x="7.5" y="2" width="9" height="6.5" rx="1.2" /><path d="M10.5 8.5v2h3v-2" /><path d="M12 12.5v3" /><path d="M8.3 14.3 6 12.8" /><path d="m15.7 14.3 2.3-1.5" /><rect x="2.5" y="17" width="19" height="4.5" rx="1" /></svg>
                  </span><b><T k="t23">Découpe et gravure</T></b><span className="d"><T k="t24">Découpe et gravure laser, presses et cutter Zünd, à moins de ± 0,3 mm près.</T></span></a><a className="pr-tab" role="tab" href="#finition" id="tab-finition" aria-controls="finition" aria-selected="false"><span className="n"><T k="t25">06</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M21.5 12A9.5 9.5 0 1 0 12 21.5" /><path d="M8.6 10V7.4h6.8V10" /><path d="M12 7.4v7.2" /><path d="M10.6 14.6h2.8" /><path d="M12 21.5C12 16 16 12 21.5 12 21.5 17.5 17.5 21.5 12 21.5z" /><path d="M13 20.5 20.5 13" /></svg>
                  </span><b><T k="t26">Finition et façonnage</T></b><span className="d"><T k="t27">Gaufrage, vernissage, laminage, dômage, pose des composants : la pièce prend sa forme.</T></span></a><a className="pr-tab" role="tab" href="#controle" id="tab-controle" aria-controls="controle" aria-selected="false"><span className="n"><T k="t28">07</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="m8 11 2 2 4-4" /><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                  </span><b><T k="t29">Contrôle qualité</T></b><span className="d"><T k="t30">Test électrique et contrôle visuel de chaque pièce, selon la norme NPI002.</T></span></a><a className="pr-tab" role="tab" href="#livraison" id="tab-livraison" aria-controls="livraison" aria-selected="false"><span className="n"><T k="t31">08</T></span><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>
                  </span><b><T k="t32">Logistique et livraison</T></b><span className="d"><T k="t33">Conditionnement adapté et départ au délai convenu.</T></span></a></div>
              <div className="pr-panels">
                <div className="pr-panel" role="tabpanel" id="conseil" aria-labelledby="tab-conseil">
                  <div>
                    <p className="pr-n"><T k="t34">Étape 01 sur 08</T></p>
                    <h2><T k="t35">Conseil et expertise</T></h2>
                    <p className="copy"><T k="t36">Tout commence par une discussion. Vous nous montrez la pièce, la machine ou simplement l’idée, et nous regardons ensemble l’usage, l’environnement et la quantité visée.</T></p>
                    <p className="copy"><T k="t37">C’est à ce moment que se choisissent le type de clavier, le marquage, le collage ou l’assemblage. Si le procédé n’est pas encore décidé, c’est justement le bon moment pour nous appeler. On passe ensuite par un prototype avant d’industrialiser.</T></p>
                    <div className="actions"><Lien k="l3" className="btn line" href="/pages/contact/contact"><T k="t38">Nous contacter</T></Lien></div>
                  </div>
                  <Img k="i1" src="/img/pupitre-industriel.webp" srcSet="/img/pupitre-industriel-800.webp 800w, /img/pupitre-industriel.webp 1500w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Pupitre de commande, conseil PIM Industrie" loading="lazy" width="1500" height="1049" />
                </div>
                <div className="pr-panel" role="tabpanel" id="creation" aria-labelledby="tab-creation">
                  <div>
                    <p className="pr-n"><T k="t39">Étape 02 sur 08</T></p>
                    <h2><T k="t40">Création graphique et design</T></h2>
                    <p className="copy"><T k="t41">Nous préparons les fichiers et les teintes pour que la pièce reçue ressemble à celle que vous avez validée, et que la centième soit identique à la première.</T></p>
                    <p className="copy"><T k="t42">Les couleurs Pantone, RAL ou NCS sont mesurées au spectromètre, et nous savons reproduire la teinte d’un échantillon. Les écrans de sérigraphie sont faits sur place, sur notre CTS (computer to screen), sans aller-retour chez un sous-traitant.</T></p>
                    <div className="actions"><a className="btn line" href="#parc-impression"><T k="t43">Teintes et cadres</T></a></div>
                  </div>
                  <Img k="i2" src="/img/impression-numerique-visuel-dillustration.webp" srcSet="/img/impression-numerique-visuel-dillustration-800.webp 800w, /img/impression-numerique-visuel-dillustration.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Création graphique et impression" loading="lazy" width="1280" height="720" />
                </div>
                <div className="pr-panel" role="tabpanel" id="numerique" aria-labelledby="tab-numerique">
                  <div>
                    <p className="pr-n"><T k="t44">Étape 03 sur 08</T></p>
                    <h2><T k="t45">Impression numérique</T></h2>
                    <p className="copy"><T k="t46">Pour quelques pièces, un prototype ou un décor à tester, fabriquer un écran de sérigraphie n’a pas toujours de sens. Le numérique prend alors le relais, sur notre Swiss Qprint.</T></p>
                    <p className="copy"><T k="t47">Nous vous disons franchement quand c’est le bon choix, et quand la sérigraphie reste préférable pour tenir la série.</T></p>
                    <div className="actions"><Lien k="l4" className="btn line" href="/pages/savoir-faire/impression-numerique"><T k="t48">Voir l’impression numérique</T></Lien></div>
                  </div>
                  <Img k="i3" src="/img/impression-numerique-visuel-dillustration.webp" srcSet="/img/impression-numerique-visuel-dillustration-800.webp 800w, /img/impression-numerique-visuel-dillustration.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Impression numérique" loading="lazy" width="1280" height="720" />
                </div>
                <div className="pr-panel" role="tabpanel" id="serigraphie" aria-labelledby="tab-serigraphie">
                  <div>
                    <p className="pr-n"><T k="t49">Étape 04 sur 08</T></p>
                    <h2><T k="t50">Sérigraphie industrielle</T></h2>
                    <p className="copy"><T k="t51">C’est le cœur de l’atelier. Deux lignes impriment en continu sur rouleau, pour les encres conductrices comme pour les décors, avec un séchage thermique ou UV.</T></p>
                    <p className="copy"><T k="t52">À côté, quatre lignes en format, feuille à feuille, travaillent le métal et le plastique. Encres couleur, mates ou miroir : la sérigraphie dépose une couche épaisse, qui tient dans le temps. Pour les pièces en relief ou de forme, la tampographie prend le relais.</T></p>
                    <div className="actions"><a className="btn line" href="#parc-impression"><T k="t53">Voir le parc d’impression</T></a></div>
                  </div>
                  <Img k="i4" src="/img/serigraphie.webp" srcSet="/img/serigraphie-800.webp 800w, /img/serigraphie.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Sérigraphie industrielle dans l’atelier PIM" loading="lazy" width="1152" height="864" />
                </div>
                <div className="pr-panel" role="tabpanel" id="decoupe" aria-labelledby="tab-decoupe">
                  <div>
                    <p className="pr-n"><T k="t54">Étape 05 sur 08</T></p>
                    <h2><T k="t55">Découpe et gravure</T></h2>
                    <p className="copy"><T k="t56">Cinq lasers SEI et Eurolaser et un cutter Zünd découpent à la forme, avec une tolérance inférieure à ± 0,3 mm au laser. Pour les séries, quatre presses portefeuille et quatre presses à outil bloc suisse, de 20 à 200 tonnes, prennent le relais.</T></p>
                    <p className="copy"><T k="t57">La gravure laser marque textes, formes et logos de façon définitive : plexiglas, laiton, aluminium, inox, mais aussi bois, verre ou cuir. Sur le métal, une gravure chimique est aussi possible, selon la pièce.</T>{" "}<Lien k="l5" className="link" href="/pages/savoir-faire/gravure-aluminium"><T k="t58">La gravure sur aluminium</T></Lien>.</p>
                    <div className="actions"><a className="btn line" href="#parc-decoupe"><T k="t60">Voir le parc de découpe</T></a></div>
                  </div>
                  <Img k="i5" src="/img/decoupe-laser-dans-latelier-pim.webp" srcSet="/img/decoupe-laser-dans-latelier-pim-800.webp 800w, /img/decoupe-laser-dans-latelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Découpe et gravure laser sur métal et plastique" loading="lazy" width="1600" height="900" />
                </div>
                <div className="pr-panel" role="tabpanel" id="finition" aria-labelledby="tab-finition">
                  <div>
                    <p className="pr-n"><T k="t61">Étape 06 sur 08</T></p>
                    <h2><T k="t62">Finition et façonnage</T></h2>
                    <p className="copy"><T k="t63">C’est là que la pièce prend sa forme : gaufrage des touches, thermoformage, vernissage au rouleau, dômage résine, laminage de plusieurs matières sur nos quatre lamineurs.</T></p>
                    <p className="copy"><T k="t64">Trois robots de report posent ensuite les coupelles, les LED et les composants CMS. Plus d’un million de coupelles passent ainsi chaque année sur nos lignes.</T></p>
                    <div className="actions"><a className="btn line" href="#parc-assemblage"><T k="t65">Voir l’assemblage</T></a></div>
                  </div>
                  <Img k="i6" src="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp" srcSet="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim-800.webp 800w, /img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Finition et façonnage" loading="lazy" width="1600" height="1059" />
                </div>
                <div className="pr-panel" role="tabpanel" id="controle" aria-labelledby="tab-controle">
                  <div>
                    <p className="pr-n"><T k="t66">Étape 07 sur 08</T></p>
                    <h2><T k="t67">Contrôle qualité</T></h2>
                    <p className="copy"><T k="t68">Aucune pièce ne part sans avoir été testée. Nos trois testeurs vérifient chaque touche, chaque LED et les circuits, puis un contrôle visuel est fait avant l’emballage.</T></p>
                    <p className="copy"><T k="t69">Notre système qualité est certifié ISO 9001 et nos contrôles suivent la norme NPI002 : chaque série est tracée jusqu’à l’expédition.</T></p>
                    <div className="actions"><a className="btn line" href="#parc-controle"><T k="t70">Voir le contrôle</T></a></div>
                  </div>
                  <Img k="i7" src="/img/controle-qualite.webp" srcSet="/img/controle-qualite-800.webp 800w, /img/controle-qualite.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Contrôle qualité" loading="lazy" width="1024" height="682" />
                </div>
                <div className="pr-panel" role="tabpanel" id="livraison" aria-labelledby="tab-livraison">
                  <div>
                    <p className="pr-n"><T k="t71">Étape 08 sur 08</T></p>
                    <h2><T k="t72">Logistique et livraison</T></h2>
                    <p className="copy"><T k="t73">Le conditionnement s’adapte à la pièce et à la façon dont vous allez l’utiliser : en vrac, sur plateau thermoformé, ou en chargeur prêt pour votre chaîne de montage.</T></p>
                    <p className="copy"><T k="t74">Le délai est fixé au devis, et vous savez quand la série part.</T></p>
                    <div className="actions"><Lien k="l6" className="btn line" href="/pages/contact/contact"><T k="t75">Nous contacter</T></Lien></div>
                  </div>
                  <Img k="i8" src="/img/batiment-pim-industrie-marckolsheim.webp" srcSet="/img/batiment-pim-industrie-marckolsheim-1280.webp 1280w, /img/batiment-pim-industrie-marckolsheim.webp 2560w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="L’atelier PIM à Marckolsheim, d’où partent les livraisons" loading="lazy" width="2560" height="1336" />
                </div>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band" id="parc">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t76">Le parc machines</T></p>
                <h2><T k="t77">Nos machines, de l’impression au contrôle.</T></h2>
              </div>
              <p className="copy"><T k="t78">Pour les équipes techniques et les acheteurs : les machines, les capacités et les contrôles de chaque étape.</T></p>
            </div>
            <nav className="subnav parc-pills" aria-label="Familles de machines" style={{ margin: "0 0 28px" }}><button type="button" className="pill" data-parc="parc-familles" aria-pressed="true"><T k="t79">Toutes les familles</T></button><button type="button" className="pill" data-parc="parc-impression" aria-pressed="false"><T k="t80">Impression</T></button><button type="button" className="pill" data-parc="parc-decoupe" aria-pressed="false"><T k="t81">Découpe et déformation</T></button><button type="button" className="pill" data-parc="parc-assemblage" aria-pressed="false"><T k="t82">Laminage et pose des composants</T></button><button type="button" className="pill" data-parc="parc-controle" aria-pressed="false"><T k="t83">Test et contrôle</T></button></nav>
            <div className="parc-views" data-parc-box="">
              <div className="parc parc-view" id="parc-familles" data-view="">
                <article>
                  <Img k="i9" src="/img/etiquette-plastique-serigraphie.webp" srcSet="/img/etiquette-plastique-serigraphie-800.webp 800w, /img/etiquette-plastique-serigraphie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Façade imprimée en sérigraphie, PIM Industrie" loading="lazy" width="1600" height="1600" />
                  <div className="body">
                    <h3><T k="t84">Impression</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t85">Sérigraphie</T></th><td><T k="t86">{"2 lignes en continu · 4 lignes en format · 1 CTS"}</T></td></tr>
                        <tr><th scope="row"><T k="t87">Impression numérique</T></th><td><T k="t88">1 Swiss Qprint</T></td></tr>
                        <tr><th scope="row"><T k="t89">Tampographie</T></th><td><T k="t90">1 Teca-Print TPE 151</T></td></tr>
                        <tr><th scope="row"><T k="t91">Vernissage</T></th><td><T k="t92">1 vernisseuse à rouleaux Robert Bürkle</T></td></tr>
                      </tbody>
                    </table>
                    <button type="button" className="more" data-parc="parc-impression"><T k="t93">Voir le détail</T></button>
                  </div>
                </article>
                <article>
                  <Img k="i10" src="/img/decoupe-et-deformation.webp" srcSet="/img/decoupe-et-deformation-800.webp 800w, /img/decoupe-et-deformation.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Découpe et déformation" loading="lazy" width="1152" height="864" />
                  <div className="body">
                    <h3><T k="t94">Découpe et déformation</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t95">Découpe mécanique</T></th><td><T k="t96">8 presses de 20 à 200 tonnes</T></td></tr>
                        <tr><th scope="row"><T k="t97">Découpe numérique</T></th><td><T k="t98">5 lasers SEI et Eurolaser · 1 cutter Zünd</T></td></tr>
                        <tr><th scope="row"><T k="t99">Déformation</T></th><td><T k="t100">Gaufrage · thermoformage · emboutissage · pliage</T></td></tr>
                      </tbody>
                    </table>
                    <button type="button" className="more" data-parc="parc-decoupe"><T k="t101">Voir le détail</T></button>
                  </div>
                </article>
                <article>
                  <Img k="i11" src="/img/laminage-et-pose-des-composants.webp" srcSet="/img/laminage-et-pose-des-composants-800.webp 800w, /img/laminage-et-pose-des-composants.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Laminage et pose des composants" loading="lazy" width="1152" height="864" />
                  <div className="body">
                    <h3><T k="t102">Laminage et pose des composants</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t103">Laminage</T></th><td><T k="t104">4 lamineurs</T></td></tr>
                        <tr><th scope="row"><T k="t105">Tables semi-automatisées</T></th><td><T k="t106">Développées pour PIM</T></td></tr>
                        <tr><th scope="row"><T k="t107">Report de composants</T></th><td><T k="t108">3 robots</T></td></tr>
                      </tbody>
                    </table>
                    <button type="button" className="more" data-parc="parc-assemblage"><T k="t109">Voir le détail</T></button>
                  </div>
                </article>
                <article>
                  <Img k="i12" src="/img/controle-qualite.webp" srcSet="/img/controle-qualite-800.webp 800w, /img/controle-qualite.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Test et contrôle" loading="lazy" width="1024" height="682" />
                  <div className="body">
                    <h3><T k="t110">Test et contrôle</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t111">Test électrique</T></th><td><T k="t112">3 testeurs</T></td></tr>
                        <tr><th scope="row"><T k="t113">Contrôle visuel</T></th><td><T k="t114">100 % des pièces</T></td></tr>
                        <tr><th scope="row"><T k="t115">Norme NPI002</T></th><td><T k="t116">Réalisés selon la norme NPI002</T></td></tr>
                      </tbody>
                    </table>
                    <button type="button" className="more" data-parc="parc-controle"><T k="t117">Voir le détail</T></button>
                  </div>
                </article>
              </div>
              <div className="parc parc-view n4" id="parc-impression" data-view="" role="region" aria-label="Impression">
                <article>
                  <Img k="i13" src="/img/serigraphie.webp" srcSet="/img/serigraphie-800.webp 800w, /img/serigraphie.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Sérigraphie" loading="lazy" width="1152" height="864" />
                  <div className="body">
                    <h3><T k="t118">Sérigraphie</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t119">En continu</T></th><td><T k="t120">2 lignes sur rouleau, séchage thermique ou UV</T></td></tr>
                        <tr><th scope="row"><T k="t121">En format</T></th><td><T k="t122">4 lignes feuille à feuille, métal et plastique</T></td></tr>
                        <tr><th scope="row"><T k="t123">Écrans</T></th><td><T k="t124">1 CTS (computer to screen) : faits sur place</T></td></tr>
                        <tr><th scope="row"><T k="t125">Teintes</T></th><td><T k="t126">Spectrométrie : Pantone, RAL, NCS, contretypage d’échantillon</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i14" src="/img/impression-numerique-visuel-dillustration.webp" srcSet="/img/impression-numerique-visuel-dillustration-800.webp 800w, /img/impression-numerique-visuel-dillustration.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Impression numérique" loading="lazy" width="1280" height="720" />
                  <div className="body">
                    <h3><T k="t127">Impression numérique</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t128">Machine</T></th><td><T k="t129">1 Swiss Qprint</T></td></tr>
                        <tr><th scope="row"><T k="t130">Usage</T></th><td><T k="t131">Prototypes, petites séries et décors à tester, sans écran</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i22" src="/img/teca-print-tpe-151.webp" srcSet="/img/teca-print-tpe-151-800.webp 800w, /img/teca-print-tpe-151.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Tampographie Teca-Print TPE 151 dans l’atelier PIM Industrie" loading="lazy" width="1600" height="1000" />
                  <div className="body">
                    <h3><T k="t133">Tampographie</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t134">Machine</T></th><td><T k="t135">1 Teca-Print TPE 151</T></td></tr>
                        <tr><th scope="row"><T k="t136">Usage</T></th><td><T k="t137">Impression sur pièces en relief ou de forme</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i23" src="/img/parc-vernissage.svg" alt="Schéma d’un vernissage : un rouleau dépose le vernis sur toute la surface" loading="lazy" width="1600" height="1000" />
                  <div className="body">
                    <h3><T k="t139">Vernissage</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t140">Machine</T></th><td><T k="t141">1 vernisseuse à rouleaux Robert Bürkle</T></td></tr>
                        <tr><th scope="row"><T k="t142">Usage</T></th><td><T k="t143">Vernis de protection ou de finition, sur toute la surface</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
              </div>
              <div className="parc parc-view n3" id="parc-decoupe" data-view="" role="region" aria-label="Découpe et déformation">
                <article>
                  <Img k="i15" src="/img/presse-de-decoupe-dans-latelier-pim.webp" srcSet="/img/presse-de-decoupe-dans-latelier-pim-800.webp 800w, /img/presse-de-decoupe-dans-latelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Découpe mécanique" loading="lazy" width="1600" height="1068" />
                  <div className="body">
                    <h3><T k="t144">Découpe mécanique</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t145">Presses portefeuille</T></th><td><T k="t146">4 presses</T></td></tr>
                        <tr><th scope="row"><T k="t147">Outil bloc suisse</T></th><td><T k="t148">4 presses de découpe</T></td></tr>
                        <tr><th scope="row"><T k="t149">Puissance</T></th><td><T k="t150">De 20 à 200 tonnes</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i16" src="/img/decoupe-laser-dans-latelier-pim.webp" srcSet="/img/decoupe-laser-dans-latelier-pim-800.webp 800w, /img/decoupe-laser-dans-latelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Découpe numérique" loading="lazy" width="1600" height="900" />
                  <div className="body">
                    <h3><T k="t151">Découpe numérique</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t152">Laser</T></th><td><T k="t153">5 lasers SEI et Eurolaser, découpe et gravure</T></td></tr>
                        <tr><th scope="row"><T k="t154">Tolérance</T></th><td><T k="t155">{"< ± 0,3 mm au laser"}</T></td></tr>
                        <tr><th scope="row"><T k="t156">Cutter</T></th><td><T k="t157">1 cutter Zünd</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i17" src="/img/clavier-gaufre-touches-en-relief.webp" srcSet="/img/clavier-gaufre-touches-en-relief-800.webp 800w, /img/clavier-gaufre-touches-en-relief.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Déformation" loading="lazy" width="1152" height="864" />
                  <div className="body">
                    <h3><T k="t158">Déformation</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t159">Gaufrage</T></th><td><T k="t160">1 presse de gaufrage</T></td></tr>
                        <tr><th scope="row"><T k="t161">Thermoformage</T></th><td><T k="t162">1 presse de thermoformage</T></td></tr>
                        <tr><th scope="row"><T k="t163">Formage</T></th><td><T k="t164">1 presse d’emboutissage, 1 presse plieuse</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
              </div>
              <div className="parc parc-view n3" id="parc-assemblage" data-view="" role="region" aria-label="Laminage et pose des composants">
                <article>
                  <Img k="i18" src="/img/creations/IMG_1665-clavier-chronoflo-2.webp" srcSet="/img/creations/IMG_1665-clavier-chronoflo-2-800.webp 800w, /img/creations/IMG_1665-clavier-chronoflo-2.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier à membrane assemblé, PIM Industrie" loading="lazy" width="1448" height="1086" />
                  <div className="body">
                    <h3><T k="t165">Laminage</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t166">Lamineurs</T></th><td><T k="t167">4 lamineurs</T></td></tr>
                        <tr><th scope="row"><T k="t168">Usage</T></th><td><T k="t169">Assemblage des couches de matière et des adhésifs</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i19" src="/img/controle-dun-circuit-souple-dans-latelier-pim.webp" srcSet="/img/controle-dun-circuit-souple-dans-latelier-pim-800.webp 800w, /img/controle-dun-circuit-souple-dans-latelier-pim.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Tables semi-automatisées" loading="lazy" width="1600" height="1067" />
                  <div className="body">
                    <h3><T k="t170">Tables semi-automatisées</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t171">Conception</T></th><td><T k="t172">Développées pour PIM</T></td></tr>
                        <tr><th scope="row"><T k="t173">Usage</T></th><td><T k="t174">Assemblage manuel guidé, positionnement répétable</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i20" src="/img/clavier-a-coupelles-realisation-pim-industrie.webp" srcSet="/img/clavier-a-coupelles-realisation-pim-industrie-800.webp 800w, /img/clavier-a-coupelles-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Report de composants" loading="lazy" width="1600" height="900" />
                  <div className="body">
                    <h3><T k="t175">Report de composants</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t176">Robots</T></th><td><T k="t177">3 robots</T></td></tr>
                        <tr><th scope="row"><T k="t178">Composants</T></th><td><T k="t179">Coupelles, LED et CMS</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
              </div>
              <div className="parc parc-view n3" id="parc-controle" data-view="" role="region" aria-label="Test et contrôle">
                <article>
                  <Img k="i24" src="/img/parc-test-electrique.svg" alt="Schéma d’un test électrique : une pointe de test vérifie les touches d’un clavier" loading="lazy" width="1600" height="1000" />
                  <div className="body">
                    <h3><T k="t181">Test électrique</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t182">Testeurs</T></th><td><T k="t183">3 testeurs</T></td></tr>
                        <tr><th scope="row"><T k="t184">Vérifications</T></th><td><T k="t185">Touches, LED, boucles, courts-circuits</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i21" src="/img/controle-qualite.webp" srcSet="/img/controle-qualite-800.webp 800w, /img/controle-qualite.webp 1152w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Contrôle visuel" loading="lazy" width="1024" height="682" />
                  <div className="body">
                    <h3><T k="t186">Contrôle visuel</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t187">Couverture</T></th><td><T k="t188">100 % des pièces avant expédition</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
                <article>
                  <Img k="i25" src="/img/parc-norme-npi002.svg" alt="Écusson de la norme NPI002" loading="lazy" width="1600" height="1000" />
                  <div className="body">
                    <h3><T k="t190">Norme NPI002</T></h3>
                    <table className="kv">
                      <tbody>
                        <tr><th scope="row"><T k="t191">Contrôles</T></th><td><T k="t192">Réalisés selon la norme NPI002</T></td></tr>
                        <tr><th scope="row"><T k="t193">Qualité</T></th><td><T k="t194">Système certifié ISO 9001</T></td></tr>
                      </tbody>
                    </table>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t196">Votre projet</T></p>
          <h2><T k="t197">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t198">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T><br /><T k="t199">Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l7" className="btn white" href="/pages/contact/contact"><T k="t200">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
