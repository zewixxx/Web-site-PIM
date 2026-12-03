import type { Metadata } from "next";
import { preload } from "react-dom";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Fabricant claviers à membrane, faces avant | PIM Industrie",
  },
  description: "Fabricant alsacien depuis 1961 : claviers à membrane (clavier souple, Lexan), faces avant, plaques constructeur, étiquettes métal et PLV. ISO 9001. Devis.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  openGraph: {
    title: "Fabricant claviers à membrane, faces avant | PIM Industrie",
    description: "Fabricant alsacien depuis 1961 : claviers à membrane (clavier souple, Lexan), faces avant, plaques constructeur, étiquettes métal et PLV. ISO 9001. Devis.",
    type: "website",
    locale: "fr_FR",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "Et si vous ajoutiez une touche d’exception ? – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fabricant claviers à membrane, faces avant | PIM Industrie",
    description: "Fabricant alsacien depuis 1961 : claviers à membrane (clavier souple, Lexan), faces avant, plaques constructeur, étiquettes métal et PLV. ISO 9001. Devis.",
    images: ["https://www.pim-industrie.com/img/facade-pim-accueil.jpg"],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return seo(ROUTE, metadata);
}

const jsonLd: Json = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.pim-industrie.com/#site",
      url: "https://www.pim-industrie.com/",
      name: "PIM Industrie",
      inLanguage: "fr-FR",
      publisher: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
    },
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
      "@id": "https://www.pim-industrie.com/#page",
      url: "https://www.pim-industrie.com/",
      name: "Fabricant claviers à membrane, faces avant | PIM Industrie",
      description: "Fabricant alsacien depuis 1961 : claviers à membrane (clavier souple, Lexan), faces avant, plaques constructeur, étiquettes métal et PLV. ISO 9001. Devis.",
      inLanguage: "fr-FR",
      isPartOf: {
        "@id": "https://www.pim-industrie.com/#site",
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
      ],
    },
  ],
};

export default function Page() {
  preload("/img/batiment-pim-industrie-marckolsheim.webp", { as: "image", type: "image/webp", imageSrcSet: "/img/batiment-pim-industrie-marckolsheim-1280.webp 1280w, /img/batiment-pim-industrie-marckolsheim.webp 2560w", imageSizes: "100vw" });
  return (
    <>
      {/* URL canonique de l'accueil avec « / » final, comme la maquette (React place ces balises dans <head>) */}
      <link rel="canonical" href="https://www.pim-industrie.com/" />
      <link rel="alternate" hrefLang="fr" href="https://www.pim-industrie.com/" />
      <link rel="alternate" hrefLang="x-default" href="https://www.pim-industrie.com/" />
      <meta property="og:url" content="https://www.pim-industrie.com/" />
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="accueil" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero-full">
          <Img k="i1" src="/img/batiment-pim-industrie-marckolsheim.webp" srcSet="/img/batiment-pim-industrie-marckolsheim-1280.webp 1280w, /img/batiment-pim-industrie-marckolsheim.webp 2560w" sizes="100vw" alt="Le bâtiment de PIM Industrie à Marckolsheim" fetchPriority="high" width="2560" height="1336" />
          <div className="in">
            <p className="k"><T k="t1">Concepteur et fabricant · Marckolsheim, depuis 1961</T></p>
            <h1><T k="t2">{"Et si vous ajoutiez une touche d’exception ?"}</T></h1>
            <div className="actions">{" "}<Lien k="l1" className="btn white" href="/pages/contact/contact"><T k="t3">Nous contacter</T></Lien>{" "}</div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="hero" style={{ paddingTop: "8px" }}>
          <div className="wrap">
            <div className="stats">
              <div><b><T k="t4">65 ans</T></b><span><T k="t5">de savoir-faire, depuis 1961</T></span></div>
              <div><b><T k="t6">{"4 500 m²"}</T></b><span><T k="t7">d’atelier à Marckolsheim</T></span></div>
              <div><b><T k="t8">8 étapes</T></b><span><T k="t9">du conseil à la livraison, sous le même toit</T></span></div>
              <div><b><T k="t10">ISO 9001</T></b><span><T k="t11">et EcoVadis Silver depuis 2018</T></span></div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain" style={{ paddingTop: "24px" }}>
          <div className="wrap split mid">
            <div>
              <p className="k"><T k="t12">Qui sommes-nous</T></p>
              <h2><T k="t13">De l’idée à la série, un seul interlocuteur.</T></h2>
            </div>
            <div>
              <p className="copy"><T k="t14">Une machine à équiper, un flacon à habiller, ou simplement une idée ? Nous partons de votre besoin, même quand le procédé n’est pas encore choisi. Conseil, impression, découpe, assemblage, contrôle : la pièce ne change jamais de mains, et la qualité reste la même d’une série à l’autre.</T></p>
              <div className="actions"><Lien k="l2" className="btn line" href="/pages/entreprise/a-propos"><T k="t15">Notre histoire</T></Lien></div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="band" id="univers">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t16">Deux univers, un même atelier</T></p>
                <h2><T k="t17">Industrie ou luxe : la même exigence.</T></h2>
              </div>
              <p className="copy"><T k="t18">Le soin qui rend un clavier fiable est celui qui rend une étiquette précieuse. Vous choisissez l’univers, nous tenons la série.</T></p>
            </div>
            <div className="doors">{" "}<Lien k="l3" className="door" href="/pages/industrie/industrie"><Img k="i2" src="/img/pupitre-industriel.webp" srcSet="/img/pupitre-industriel-800.webp 800w, /img/pupitre-industriel.webp 1500w" sizes="(max-width: 700px) 100vw, 50vw" alt="Pupitre de commande industriel fabriqué par PIM" loading="lazy" width="1500" height="1049" />{" "}<span className="body">
                  <span className="k"><T k="t19">Industrie</T></span>
                  <h3><T k="t20">L’interface entre l’homme et la machine.</T></h3>
                  <p><T k="t21">Claviers à membrane, circuits souples, faces avant, façades métal et électronique imprimée.</T></p>
                  <span className="more"><T k="t22">Découvrir l’industrie</T></span>
                </span></Lien>{" "}<Lien k="l4" className="door" href="/pages/luxe/luxe"><Img k="i3" src="/img/decoration-pieces-luxe.webp" srcSet="/img/decoration-pieces-luxe-800.webp 800w, /img/decoration-pieces-luxe.webp 1228w" sizes="(max-width: 700px) 100vw, 50vw" alt="Pièces métal pour le luxe" loading="lazy" width="1228" height="1279" />{" "}<span className="body">
                  <span className="k"><T k="t23">{"Luxe & PLV"}</T></span>
                  <h3><T k="t24">L’exception, en série.</T></h3>
                  <p><T k="t25">Étiquettes métal, dômage résine, PLV et présentoirs pour les vins, les spiritueux, les parfums et les cosmétiques.</T></p>
                  <span className="more"><T k="t26">Découvrir le luxe</T></span>
                </span></Lien>{" "}</div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain sec--svc" id="prestations">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t27">Nos prestations</T></p>
                <h2><T k="t28">Huit étapes, du conseil à la livraison.</T></h2>
              </div>
              <p className="copy"><T k="t29">Vous pouvez entrer à n’importe quelle étape. Le plus souvent, tout commence par une conversation.</T></p>
            </div>
            <div className="svc-grid">{" "}<Lien k="l5" className="svc" href="/pages/entreprise/prestations#conseil">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5" /><path d="M4 13.5V6a2 2 0 0 1 2-2h2" /><path d="M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" /></svg>
                </span>
                <h3><T k="t30">Conseil et expertise</T></h3>
                <p><T k="t31">Nous partons de votre besoin et vous orientons, même si le procédé n’est pas encore choisi.</T></p>
              </Lien>{" "}<Lien k="l6" className="svc" href="/pages/entreprise/prestations#creation">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="1.5" /><path d="M12 17v3.5M8 21h8" /><path d="M5 13.5c1.4-3.4 3-3.4 4.2-1.4" /><path d="m15.8 5.6 2.6 2.6-6.4 6.4-3.4.8.8-3.4z" /><path d="m14.2 7.2 2.6 2.6" /></svg>
                </span>
                <h3><T k="t32">Création graphique et design</T></h3>
                <p><T k="t33">Mise en page, teintes et fichiers prêts à produire, pour un rendu fidèle d’une série à l’autre.</T></p>
              </Lien>{" "}<Lien k="l7" className="svc" href="/pages/entreprise/prestations#numerique">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="5.2" cy="9" r="4" /><circle cx="5.2" cy="9" r="1.1" fill="currentColor" /><path d="M5.2 5H19a3.5 3.5 0 0 1 3.5 3.5V19H10.3a1 1 0 0 1-1-1v-5H5.2" /><rect x="11.8" y="8" width="8.7" height="8" rx=".7" /><circle cx="14.3" cy="10.5" r="1" /><path d="m13.3 14.6 1.8-1.8 1.3 1.1 2.3-2.2" /></svg>
                </span>
                <h3><T k="t34">Impression numérique</T></h3>
                <p><T k="t35">De l’unité à la petite série, quand le numérique est le bon choix.</T></p>
              </Lien>{" "}<Lien k="l8" className="svc" href="/pages/entreprise/prestations#serigraphie">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 6V3.8Q10 2.5 11.3 2.5h3.4Q16 2.5 16 3.8V6" /><rect x="5.5" y="6" width="15" height="3" rx=".8" /><g transform="matrix(1 0 -0.45 1 7.6 0)"><rect x="3" y="12" width="16" height="9.5" rx="1" /><rect x="5.5" y="14" width="11" height="5.5" rx=".5" /><path d="M8.25 14v5.5M11 14v5.5M13.75 14v5.5M5.5 16.75h11" /></g></svg>
                </span>
                <h3><T k="t36">Sérigraphie</T></h3>
                <p><T k="t37">Encres décor et conductrices, sur plastique et sur métal. Le cœur de l’atelier.</T></p>
              </Lien>{" "}<Lien k="l9" className="svc" href="/pages/entreprise/prestations#decoupe">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7.5" y="2" width="9" height="6.5" rx="1.2" /><path d="M10.5 8.5v2h3v-2" /><path d="M12 12.5v3" /><path d="M8.3 14.3 6 12.8" /><path d="m15.7 14.3 2.3-1.5" /><rect x="2.5" y="17" width="19" height="4.5" rx="1" /></svg>
                </span>
                <h3><T k="t38">Découpe et gravure</T></h3>
                <p><T k="t39">Découpe et gravure laser, presses et cutter Zünd, à moins de ± 0,3 mm près.</T></p>
              </Lien>{" "}<Lien k="l10" className="svc" href="/pages/entreprise/prestations#finition">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.5 12A9.5 9.5 0 1 0 12 21.5" /><path d="M8.6 10V7.4h6.8V10" /><path d="M12 7.4v7.2" /><path d="M10.6 14.6h2.8" /><path d="M12 21.5C12 16 16 12 21.5 12 21.5 17.5 17.5 21.5 12 21.5z" /><path d="M13 20.5 20.5 13" /></svg>
                </span>
                <h3><T k="t40">Finition et façonnage</T></h3>
                <p><T k="t41">Gaufrage, laminage, dômage, pose des composants : la pièce prend sa forme.</T></p>
              </Lien>{" "}<Lien k="l11" className="svc" href="/pages/entreprise/prestations#controle">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 11 2 2 4-4" /><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                </span>
                <h3><T k="t42">Contrôle qualité</T></h3>
                <p><T k="t43">Test électrique et contrôle visuel de chaque pièce avant expédition.</T></p>
              </Lien>{" "}<Lien k="l12" className="svc" href="/pages/entreprise/prestations#livraison">
                <span className="svc-ic">
                  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>
                </span>
                <h3><T k="t44">Logistique et livraison</T></h3>
                <p><T k="t45">Conditionnement adapté et départ au délai convenu.</T></p>
              </Lien>{" "}</div>
            <div className="actions"><Lien k="l13" className="btn line" href="/pages/entreprise/prestations"><T k="t46">Le détail de chaque étape</T></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="dark motto">
          <div className="wrap">
            <p className="k"><T k="t47">Notre conviction</T></p>
            <p className="big"><T k="t48">Rendre la technologie</T>{" "}<strong><T k="t49">invisible</T></strong>.<br /><T k="t51">Rendre l’expérience</T>{" "}<strong><T k="t52">évidente</T></strong>.</p>
            <p className="copy"><T k="t54">Une bonne interface se fait oublier : l’opérateur trouve la bonne touche sans y penser, le client voit la marque avant l’étiquette. C’est ce que nous cherchons sur chaque pièce.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b8">
        <section className="band" id="industrie">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t55">Industrie</T></p>
                <h2><T k="t56">Des interfaces fiables, adaptées à votre machine.</T></h2>
              </div>
              <p className="copy"><T k="t57">Étanches IP65 en standard, testées pièce par pièce, de la petite à la grande série.</T></p>
            </div>
            <div className="tiles">{" "}<Lien k="l14" className="tile" href="/pages/industrie/claviers/clavier-membrane"><Img k="i4" src="/img/claviers-a-membrane-piece.webp" srcSet="/img/claviers-a-membrane-piece-800.webp 800w, /img/claviers-a-membrane-piece.webp 986w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Clavier à membrane, fabrication PIM Industrie" loading="lazy" width="986" height="605" /><span className="body">
                  <h3><T k="t58">Claviers à membrane</T></h3>
                  <p><T k="t59">Plats, à coupelles, rétroéclairés, capacitifs : étanches et sur mesure.</T></p>
                  <span className="more"><T k="t60">Voir la fiche</T></span>
                </span></Lien>{" "}<Lien k="l15" className="tile" href="/pages/industrie/electronique-imprimee"><Img k="i5" src="/img/creations/IMG_1669-film-pim-en-forme-de-main.webp" srcSet="/img/creations/IMG_1669-film-pim-en-forme-de-main-800.webp 800w, /img/creations/IMG_1669-film-pim-en-forme-de-main.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Électronique imprimée, film en forme de main, PIM Industrie" loading="lazy" width="1448" height="1086" /><span className="body">
                  <h3><T k="t61">Électronique imprimée</T></h3>
                  <p><T k="t62">Capteurs, haptique, chauffage, son : des fonctions imprimées sur film souple.</T></p>
                  <span className="more"><T k="t63">Voir la fiche</T></span>
                </span></Lien>{" "}<Lien k="l16" className="tile" href="/pages/industrie/face-avant-plastique"><Img k="i6" src="/img/creations/IMG_1663-facade-de-commande-esthetique.webp" srcSet="/img/creations/IMG_1663-facade-de-commande-esthetique-800.webp 800w, /img/creations/IMG_1663-facade-de-commande-esthetique.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Face avant plastique de commande, PIM Industrie" loading="lazy" width="1448" height="1086" /><span className="body">
                  <h3><T k="t64">Faces avant plastique</T></h3>
                  <p><T k="t65">Décor sérigraphié, fenêtres, reliefs et adhésif au dos.</T></p>
                  <span className="more"><T k="t66">Voir la fiche</T></span>
                </span></Lien>{" "}<Lien k="l17" className="tile" href="/pages/industrie/facade-metal"><Img k="i7" src="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp" srcSet="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece-800.webp 800w, /img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp 1213w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Plaque métal gravée, PIM Industrie" loading="lazy" width="1213" height="925" /><span className="body">
                  <h3><T k="t67">Façades et plaques métal</T></h3>
                  <p><T k="t68">Plaques constructeur, d’identification et de conformité.</T></p>
                  <span className="more"><T k="t69">Voir la fiche</T></span>
                </span></Lien>{" "}</div>
            <div className="pills"><span className="lab"><T k="t70">Domaines</T></span><Lien k="l18" href="/pages/industrie/domaines/domaine-medical"><T k="t71">Médical</T></Lien><Lien k="l19" href="/pages/industrie/domaines/domaine-aeronautique"><T k="t72">Aéronautique et défense</T></Lien><Lien k="l20" href="/pages/industrie/domaines/domaine-automobile"><T k="t73">Automobile</T></Lien><Lien k="l21" href="/pages/industrie/domaines/domaine-automatisation"><T k="t74">Automatisation</T></Lien><Lien k="l22" href="/pages/industrie/domaines/domaine-machines-outils"><T k="t75">Machines-outils</T></Lien><Lien k="l23" href="/pages/industrie/domaines/domaine-nautique"><T k="t76">Nautique</T></Lien><Lien k="l24" href="/pages/industrie/domaines/domaine-electronique"><T k="t77">Électronique</T></Lien><Lien k="l25" href="/pages/industrie/domaines/domaine-transports"><T k="t78">Transports</T></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b9">
        <section className="plain" id="luxe">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t79">{"Luxe & PLV"}</T></p>
                <h2><T k="t80">Métal, encres miroir, résine et lumière.</T></h2>
              </div>
              <p className="copy"><T k="t81">Pour les maisons de vins, de spiritueux, de parfums et de cosmétiques, des pièces qui se remarquent en rayon.</T></p>
            </div>
            <div className="tiles three">{" "}<Lien k="l26" className="tile" href="/pages/luxe/etiquette-vins-spiritueux"><Img k="i8" src="/img/creations/IMG_1659-nicolas-feuillatte-detail.webp" srcSet="/img/creations/IMG_1659-nicolas-feuillatte-detail-800.webp 800w, /img/creations/IMG_1659-nicolas-feuillatte-detail.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Étiquette métal Nicolas Feuillatte, PIM Industrie" loading="lazy" style={{ objectPosition: "center 68%" }} width="1086" height="1448" /><span className="body">
                  <h3><T k="t82">Vins et spiritueux</T></h3>
                  <p><T k="t83">Étiquettes et médaillons métal pour champagne, cognac et coffrets.</T></p>
                  <span className="more"><T k="t84">Voir la fiche</T></span>
                </span></Lien>{" "}<Lien k="l27" className="tile" href="/pages/luxe/insert-parfum-cosmetique"><Img k="i9" src="/img/creations/IMG_1675-flacon-au-monogramme-ysl.webp" srcSet="/img/creations/IMG_1675-flacon-au-monogramme-ysl-800.webp 800w, /img/creations/IMG_1675-flacon-au-monogramme-ysl.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Insert métal sur un flacon de parfum, PIM Industrie" loading="lazy" width="1086" height="1448" /><span className="body">
                  <h3><T k="t85">Parfums et cosmétiques</T></h3>
                  <p><T k="t86">Inserts métal et dômage pour flacons et coffrets.</T></p>
                  <span className="more"><T k="t87">Voir la fiche</T></span>
                </span></Lien>{" "}<Lien k="l28" className="tile" href="/pages/luxe/plv"><Img k="i10" src="/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp" srcSet="/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges-800.webp 800w, /img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Présentoir de parfumerie, PIM Industrie" loading="lazy" width="1448" height="1086" /><span className="body">
                  <h3><T k="t88">PLV</T></h3>
                  <p><T k="t89">Présentoirs, chevalets et PLV lumineuse sur mesure.</T></p>
                  <span className="more"><T k="t90">Voir la fiche</T></span>
                </span></Lien>{" "}</div>
            <div className="pills"><span className="lab"><T k="t91">Aussi</T></span><Lien k="l29" href="/pages/luxe/domage-resine"><T k="t92">Dômage résine</T></Lien><Lien k="l30" href="/pages/luxe/etiquette-plastique"><T k="t93">Étiquette plastique</T></Lien><Lien k="l31" href="/pages/luxe/plv-lumineuse"><T k="t94">PLV lumineuse</T></Lien><Lien k="l32" href="/pages/luxe/presentoir-plexiglas"><T k="t95">Présentoir plexiglas</T></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b10">
        <section className="band" id="atelier">
          <div className="wrap split mid">
            <div>
              <p className="k"><T k="t96">L’atelier</T></p>
              <h2><T k="t97">{"4 500 m² pour tenir vos séries."}</T></h2>
              <p className="copy" style={{ marginTop: "20px" }}><T k="t98">Impression, découpe, pose des composants, contrôle : tout se passe à Marckolsheim, avec un parc machines pensé pour la petite comme pour la grande série.</T></p>
              <div className="shop">
                <div><b><T k="t99">2</T></b><span><T k="t100">lignes de sérigraphie en continu</T></span></div>
                <div><b><T k="t101">± 0,3 mm</T></b><span><T k="t102">de tolérance en découpe laser</T></span></div>
                <div><b><T k="t103">{"350 000"}</T></b><span><T k="t104">LED posées par robot chaque année</T></span></div>
                <div><b><T k="t105">{"100 %"}</T></b><span><T k="t106">des pièces contrôlées avant expédition</T></span></div>
              </div>
              <Lien k="l33" className="btn line" href="/pages/entreprise/prestations#parc"><T k="t107">Voir le parc machines</T></Lien>
            </div>
            <Img k="i11" className="photo tall" src="/img/controle-dun-circuit-souple-dans-latelier-pim.webp" srcSet="/img/controle-dun-circuit-souple-dans-latelier-pim-800.webp 800w, /img/controle-dun-circuit-souple-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Contrôle d’un circuit souple dans l’atelier PIM" loading="lazy" width="1600" height="1067" />
          </div>
        </section>
        </Bloc>
        <Bloc id="b11">
        <section className="plain" id="engagements">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t108">Nos engagements</T></p>
                <h2><T k="t109">Une qualité suivie, une démarche reconnue.</T></h2>
              </div>
              <p className="copy"><T k="t110">Fabriquer en France, trier et valoriser nos déchets, surveiller nos consommations : nos engagements sont à notre taille, concrets et suivis.</T>{" "}<Lien k="l34" className="link" href="/pages/entreprise/a-propos#engagements"><T k="t111">En savoir plus</T></Lien></p>
            </div>
            <div className="labels">
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
                </span>
                <div>
                  <b><T k="t112">ISO 9001</T></b>
                  <p><T k="t113">Système qualité certifié depuis 2000 : traçabilité et contrôle de chaque pièce.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M8.2 13.6 7 22l5-3 5 3-1.2-8.4" /></svg>
                </span>
                <div>
                  <b><T k="t114">EcoVadis Silver</T></b>
                  <p><T k="t115">EcoVadis Silver depuis 2018 pour notre démarche RSE.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8" /></svg>
                </span>
                <div>
                  <b><T k="t116">AC:Tions</T></b>
                  <p><T k="t117">Membre fondateur de l’association AC:Tions en Centre Alsace.</T></p>
                </div>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b12">
        <section className="band">
          <div className="wrap">
            <div className="head-center">
              <p className="k"><T k="t118">Références</T></p>
              <h2><T k="t119">Ils nous font confiance</T></h2>
              <p className="lead"><T k="t120">Des industriels et des maisons du luxe.</T></p>
            </div>
            <div className="logos five">
              <div><Img k="i12" src="/img/logos/logo-bosch.webp" alt="Bosch" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i13" src="/img/logos/logo-siemens.webp" alt="Siemens" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i14" src="/img/logos/logo-honeywell.webp" alt="Honeywell" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i15" src="/img/logos/logo-gaggenau.webp" alt="Gaggenau" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i16" src="/img/logos/logo-mettler-toledo.webp" alt="Mettler Toledo" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i17" src="/img/logos/logo-saia-burgess.webp" alt="Saia-Burgess" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i18" src="/img/logos/logo-meiko.webp" alt="Meiko" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i19" src="/img/logos/logo-chanel.webp" alt="Chanel" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i20" src="/img/logos/logo-guerlain.webp" alt="Guerlain" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i21" src="/img/logos/logo-hennessy.webp" alt="Hennessy" loading="lazy" width="640" height="320" /></div>
            </div>
            <div className="actions" style={{ justifyContent: "center" }}><Lien k="l35" className="btn line" href="/pages/entreprise/references"><T k="t121">Voir nos réalisations</T></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b13">
        <section className="plain tight">
          <div className="wrap">
            <div className="part">
              <div>
                <p className="k" style={{ marginBottom: "6px" }}><T k="t122">Particuliers</T></p>
                <p className="part-t"><T k="t123">Vous êtes un particulier ? Nous étudions aussi les demandes à l’unité, au cas par cas.</T></p>
                <p className="copy" style={{ margin: "6px 0 0" }}><T k="t124">Une plaque gravée, une étiquette personnalisée : décrivez simplement votre idée, le champ Société est facultatif.</T></p>
              </div>
              <Lien k="l36" className="btn" href="/pages/contact/contact#particulier"><T k="t125">Nous contacter</T></Lien>
            </div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t126">Votre projet</T></p>
          <h2><T k="t127">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t128">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l37" className="btn white" href="/pages/contact/contact"><T k="t129">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
