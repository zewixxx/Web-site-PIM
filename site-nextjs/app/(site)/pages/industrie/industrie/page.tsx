import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/industrie";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Claviers et faces avant pour l’industrie | PIM Industrie",
  },
  description: "Claviers à membrane étanches IP65, circuits souples, électronique imprimée, faces avant et plaques constructeur pour l’industrie, fabriqués en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/industrie",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/industrie",
      "x-default": "https://www.pim-industrie.com/pages/industrie/industrie",
    },
  },
  openGraph: {
    title: "Claviers et faces avant pour l’industrie | PIM Industrie",
    description: "Claviers à membrane étanches IP65, circuits souples, électronique imprimée, faces avant et plaques constructeur pour l’industrie, fabriqués en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/industrie",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/bandeau_industrie.jpg",
        width: 1600,
        height: 900,
        alt: "L’interface entre l’homme et la machine. – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Claviers et faces avant pour l’industrie | PIM Industrie",
    description: "Claviers à membrane étanches IP65, circuits souples, électronique imprimée, faces avant et plaques constructeur pour l’industrie, fabriqués en Alsace.",
    images: ["https://www.pim-industrie.com/img/bandeau_industrie.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/industrie#page",
      url: "https://www.pim-industrie.com/pages/industrie/industrie",
      name: "Claviers et faces avant pour l’industrie | PIM Industrie",
      description: "Claviers à membrane étanches IP65, circuits souples, électronique imprimée, faces avant et plaques constructeur pour l’industrie, fabriqués en Alsace.",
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
      ],
    },
    {
      "@type": "Service",
      name: "L’interface entre l’homme et la machine.",
      description: "Claviers à membrane étanches IP65, circuits souples, électronique imprimée, faces avant et plaques constructeur pour l’industrie, fabriqués en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/industrie",
      serviceType: "L’interface entre l’homme et la machine.",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Industrie</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t4">Industrie · Interfaces homme-machine</T></p>
                <h1><T k="t5">L’interface entre l’homme et la machine.</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Depuis plus de quarante ans, nous fabriquons les claviers et les faces avant par lesquels on commande une machine, et nous imprimons aujourd’hui l’électronique directement sur film. Tout est conçu avec vos bureaux d’études et fabriqué à Marckolsheim.</T></p>
                <div className="actions"><Lien k="l2" className="btn" href="/pages/contact/contact"><T k="t7">Nous contacter</T></Lien><Lien k="l3" className="btn line" href="/pages/ressources/guide-clavier-membrane"><T k="t8">Choisir son clavier</T></Lien></div>
              </div>
            </div>
            <Img k="i1" className="photo hero-img" src="/img/electronique-imprimee-pose-composants.webp" srcSet="/img/electronique-imprimee-pose-composants-800.webp 800w, /img/electronique-imprimee-pose-composants.webp 1577w" sizes="(max-width: 1168px) calc(100vw - 48px), 1120px" alt="Pose de composants sur un circuit souple, dans l’atelier PIM" fetchPriority="high" style={{ objectPosition: "center 42%" }} width="1577" height="997" />
            <div className="stats">
              <div><b><T k="t9">1980</T></b><span><T k="t10">nos premiers claviers à membrane</T></span></div>
              <div><b><T k="t11">IP65</T></b><span><T k="t12">en standard sur nos claviers</T></span></div>
              <div><b><T k="t13">1 million</T></b><span><T k="t14">d’actionnements garantis sur nos coupelles</T></span></div>
              <div><b><T k="t15">{"350 000"}</T></b><span><T k="t16">LED posées par robot chaque année</T></span></div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="band" id="metier">
          <div className="wrap split mid">
            <div>
              <p className="k"><T k="t17">Notre métier</T></p>
              <h2><T k="t18">Une bonne interface se conçoit avec ceux qui l’utilisent.</T></h2>
            </div>
            <div>
              <p className="copy"><T k="t19">Un opérateur avec des gants, un appareil désinfecté chaque jour, un pupitre dans un local sombre : chaque interface a son terrain. Nous partons de cet usage pour choisir la construction, les matériaux et les options.</T></p>
              <p className="copy"><T k="t20">Vous arrivez avec un plan, une pièce à refaire ou une simple idée. Nous faisons un prototype, nous l’ajustons avec vous, puis nous lançons la série, petite ou grande.</T></p>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain" id="gamme">
          <div className="wrap">
            <div className="itabs" data-tabs="">
              <div className="itab-bar" role="tablist" aria-label="Nos familles de produits">{" "}<a className="itab" role="tab" href="#claviers" id="tab-claviers" aria-controls="claviers" aria-selected="true"><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 13h.01M12 13h.01M16 13h.01M7 16h10" /></svg>
                  </span><span><b><T k="t21">Claviers à membrane</T></b><small><T k="t22">Notre métier historique</T></small></span></a>{" "}<a className="itab" role="tab" href="#circuits" id="tab-circuits" aria-controls="circuits" aria-selected="false"><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M11 9h4a2 2 0 0 0 2-2V3" /><circle cx="9" cy="9" r="2" /><path d="M7 21v-4a2 2 0 0 1 2-2h4" /><circle cx="15" cy="15" r="2" /></svg>
                  </span><span><b><T k="t23">Circuits souples</T></b><small><T k="t24">Pistes imprimées sur film</T></small></span></a>{" "}<a className="itab" role="tab" href="#electronique" id="tab-electronique" aria-controls="electronique" aria-selected="false"><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
                  </span><span><b><T k="t25">Électronique imprimée</T></b><small><T k="t26">Capteurs, haptique, son, chauffage</T></small></span></a>{" "}<a className="itab" role="tab" href="#faces" id="tab-faces" aria-controls="faces" aria-selected="false"><span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="7" cy="9" r="1" /><circle cx="17" cy="9" r="1" /><circle cx="7" cy="15" r="1" /><circle cx="17" cy="15" r="1" /><path d="M10 12h4" /></svg>
                  </span><span><b><T k="t27">Faces avant et métal</T></b><small><T k="t28">Habiller et identifier</T></small></span></a>{" "}</div>
              <div className="itab-panel" role="tabpanel" id="claviers" aria-labelledby="tab-claviers">
                <article className="feature split mid">
                  <Img k="i2" className="photo tall" src="/img/claviers-a-membrane-detail.webp" srcSet="/img/claviers-a-membrane-detail-800.webp 800w, /img/claviers-a-membrane-detail.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Clavier à membrane rétroéclairé fabriqué par PIM" loading="lazy" width="1600" height="900" />
                  <div>
                    <p className="k"><T k="t29">Claviers à membrane</T></p>
                    <h2><T k="t30">Fins, étanches, et faits pour votre machine.</T></h2>
                    <p className="copy"><T k="t31">Un assemblage de films et d’adhésifs, à partir de 0,5 mm d’épaisseur, relié à votre électronique par une limande. C’est notre métier historique.</T></p>
                    <p className="copy"><T k="t32">Les variantes se combinent : un même clavier peut être gaufré, à coupelles et rétroéclairé. LED, blindage, composants CMS ou circuit chauffant s’ajoutent selon le besoin.</T></p>
                    <div className="pills"><Lien k="l4" href="/pages/industrie/claviers/clavier-plat"><T k="t33">Plat</T></Lien><Lien k="l5" href="/pages/industrie/claviers/clavier-coupelles"><T k="t34">À coupelles</T></Lien><Lien k="l6" href="/pages/industrie/claviers/clavier-gaufre"><T k="t35">Gaufré</T></Lien><Lien k="l7" href="/pages/industrie/claviers/clavier-retroeclaire"><T k="t36">Rétroéclairé</T></Lien><Lien k="l8" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t37">Électroluminescent</T></Lien><Lien k="l9" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t38">Afficheur 7 segments</T></Lien><Lien k="l10" href="/pages/industrie/claviers/clavier-capacitif"><T k="t39">Capacitif</T></Lien><Lien k="l11" href="/pages/industrie/claviers/clavier-elastomere"><T k="t40">Élastomère</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-etanche"><T k="t41">Étanche IP65</T></Lien></div>
                    <div className="actions"><Lien k="l13" className="btn line" href="/pages/industrie/claviers/clavier-membrane"><T k="t42">Le clavier à membrane</T></Lien><Lien k="l14" className="more" href="/pages/industrie/claviers/clavier-membrane#comparer" style={{ alignSelf: "center" }}><T k="t43">Comparer les types</T></Lien></div>
                  </div>
                </article>
              </div>
              <div className="itab-panel" role="tabpanel" id="circuits" aria-labelledby="tab-circuits">
                <article className="feature split mid rev">
                  <Img k="i3" className="photo tall" src="/img/circuit-souple-film-en-main.webp" srcSet="/img/circuit-souple-film-en-main-800.webp 800w, /img/circuit-souple-film-en-main.webp 1386w" sizes="(max-width: 900px) 100vw, 50vw" alt="Circuit souple imprimé sur film, tenu en main" loading="lazy" width="1386" height="1135" />
                  <div>
                    <p className="k"><T k="t44">Circuits souples</T></p>
                    <h2><T k="t45">Un circuit imprimé sur film, là où une carte rigide ne passe pas.</T></h2>
                    <p className="copy"><T k="t46">Des pistes en encre argent sont imprimées en sérigraphie sur un film polyester ou polycarbonate. Le circuit reçoit des contacts de touche, des LED ou des composants CMS, et se raccorde par une limande.</T></p>
                    <p className="copy"><T k="t47">{"Léger et flexible, il épouse la forme de l’équipement et s’intègre dans très peu d’épaisseur. Nos robots y posent les LED et les composants : plus de 350 000 LED chaque année."}</T></p>
                    <div className="pills"><Lien k="l15" href="/pages/industrie/circuit-souple"><T k="t48">Circuits souples</T></Lien><Lien k="l16" href="/pages/industrie/claviers/clavier-capacitif"><T k="t49">Clavier capacitif</T></Lien><Lien k="l17" href="/pages/industrie/face-avant-plastique"><T k="t50">Faces avant plastique</T></Lien></div>
                    <div className="actions"><Lien k="l18" className="btn line" href="/pages/industrie/circuit-souple"><T k="t51">Le circuit souple</T></Lien><Lien k="l19" className="btn" href="/pages/contact/contact"><T k="t52">Nous contacter</T></Lien></div>
                  </div>
                </article>
              </div>
              <div className="itab-panel" role="tabpanel" id="electronique" aria-labelledby="tab-electronique">
                <article className="feature split mid rev">
                  <Img k="i4" className="photo tall" src="/img/electronique-imprimee-fabrication-pim-industrie.webp" srcSet="/img/electronique-imprimee-fabrication-pim-industrie-800.webp 800w, /img/electronique-imprimee-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Pistes conductrices imprimées sur film, PIM Industrie" loading="lazy" width="1600" height="900" />
                  <div>
                    <p className="k"><T k="t53">Électronique imprimée</T></p>
                    <h2><T k="t54">Des matériaux souples qui deviennent fonctionnels.</T></h2>
                    <p className="copy"><T k="t55">L’électronique imprimée consiste à fonctionnaliser des matériaux souples. En y imprimant des encres conductrices ou piézoélectriques, un simple film polyester ou polycarbonate devient capteur, élément chauffant ou haut-parleur.</T></p>
                    <p className="copy"><T k="t56">La fonction fait partie du film : elle s’intègre facilement dans votre produit, là où une carte rigide ne passe pas. Nos robots y posent ensuite les LED et les composants CMS. Nous travaillons l’électronique imprimée sur support souple depuis 2016.</T></p>
                    <div className="actions"><Lien k="l20" className="btn line" href="/pages/industrie/electronique-imprimee"><T k="t57">L’électronique imprimée</T></Lien><Lien k="l21" className="btn" href="/pages/contact/contact"><T k="t58">Nous contacter</T></Lien></div>
                  </div>
                </article>
                <div className="split head" style={{ marginTop: "72px" }}>
                  <div>
                    <p className="k"><T k="t59">Ce que nous imprimons</T></p>
                    <h2><T k="t60">Six fonctions, sur film souple.</T></h2>
                  </div>
                  <p className="copy"><T k="t61">Selon votre produit, une ou plusieurs fonctions peuvent être réunies sur le même film.</T></p>
                </div>
                <div className="cards three">
                  <article className="card">
                    <span className="ic soft" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8a6 6 0 0 1 0 8.5" /><path d="M7.8 16.2a6 6 0 0 1 0-8.5" /><path d="M19.1 4.9a10 10 0 0 1 0 14.2" /><path d="M4.9 19.1a10 10 0 0 1 0-14.2" /></svg>
                    </span>
                    <h3><T k="t62">Capteurs</T></h3>
                    <p><T k="t63">Détecter un appui ou un contact sur une surface souple, directement dans le film.</T></p>
                  </article>
                  <article className="card">
                    <span className="ic soft" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M9 11V5a2 2 0 0 1 4 0v5" /><path d="M13 10a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-1a6 6 0 0 1-4.6-2.2L3 15.5a1.8 1.8 0 0 1 2.7-2.3L9 16" /><path d="M4 4.5 2.5 3M17.5 4.5 19 3M21 8h-2" /></svg>
                    </span>
                    <h3><T k="t64">Solutions haptiques</T></h3>
                    <p><T k="t65">Donner un retour au toucher : l’utilisateur sent que sa commande est prise en compte.</T></p>
                  </article>
                  <article className="card">
                    <span className="ic soft" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v3" /></svg>
                    </span>
                    <h3><T k="t66">Microphones</T></h3>
                    <p><T k="t67">Capter le son avec un film fin, intégré dans la surface du produit.</T></p>
                  </article>
                  <article className="card">
                    <span className="ic soft" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M7 21c-1.5-2 1.5-4 0-6s1.5-4 0-6 1.5-4 0-6" /><path d="M12 21c-1.5-2 1.5-4 0-6s1.5-4 0-6 1.5-4 0-6" /><path d="M17 21c-1.5-2 1.5-4 0-6s1.5-4 0-6 1.5-4 0-6" /></svg>
                    </span>
                    <h3><T k="t68">Éléments chauffants</T></h3>
                    <p><T k="t69">Chauffer une surface souple, au plus près de l’endroit où la chaleur est utile.</T></p>
                  </article>
                  <article className="card">
                    <span className="ic soft" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>
                    </span>
                    <h3><T k="t70">Haut-parleurs</T></h3>
                    <p><T k="t71">Faire vibrer un film pour produire du son, dans très peu d’épaisseur.</T></p>
                  </article>
                  <article className="card">
                    <span className="ic soft" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M12 2v8" /><path d="m9 7 3 3 3-3" /><rect x="4" y="13" width="16" height="4" rx="1" /><path d="M8 21h8" /></svg>
                    </span>
                    <h3><T k="t72">Actuateurs</T></h3>
                    <p><T k="t73">Transformer un signal électrique en mouvement ou en vibration.</T></p>
                  </article>
                </div>
                <div className="piezo">
                  <span className="ic soft" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
                  </span>
                  <div>
                    <h3><T k="t74">Le piézoélectrique, en deux mots</T></h3>
                    <p><T k="t75">Une encre piézoélectrique produit une tension quand on la déforme, et se déforme quand on lui applique une tension. Le même film peut donc capter, comme un capteur ou un microphone, ou agir, comme un haut-parleur, un actuateur ou un retour haptique.</T></p>
                  </div>
                </div>
                <div className="pills" style={{ marginTop: "28px" }}><Lien k="l22" href="/pages/industrie/electronique-imprimee"><T k="t76">Électronique imprimée</T></Lien><Lien k="l23" href="/pages/industrie/circuit-souple"><T k="t77">Circuits souples</T></Lien><Lien k="l24" href="/pages/industrie/claviers/clavier-capacitif"><T k="t78">Clavier capacitif</T></Lien></div>
              </div>
              <div className="itab-panel" role="tabpanel" id="faces" aria-labelledby="tab-faces">
                <article className="feature split mid">
                  <Img k="i5" className="photo tall" src="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp" srcSet="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece-800.webp 800w, /img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp 1213w" sizes="(max-width: 900px) 100vw, 50vw" alt="Plaque d’identification métal" loading="lazy" width="1213" height="925" />
                  <div>
                    <p className="k"><T k="t79">Faces avant et plaques métal</T></p>
                    <h2><T k="t80">Ce qui habille la machine, et ce qui l’identifie.</T></h2>
                    <p className="copy"><T k="t81">La face avant plastique porte le décor, les fenêtres et les reliefs, avec un adhésif au dos pour une pose simple sur votre ligne.</T></p>
                    <p className="copy"><T k="t82">La plaque métal, en aluminium, inox ou laiton, porte l’identité de la machine : plaque constructeur, de conformité ou d’outillage. Elle doit rester lisible pendant toute la vie de l’équipement.</T></p>
                    <div className="pills"><Lien k="l25" href="/pages/industrie/face-avant-plastique"><T k="t83">Faces avant plastique</T></Lien><Lien k="l26" href="/pages/industrie/facade-metal"><T k="t84">Façades et plaques métal</T></Lien><Lien k="l27" href="/pages/industrie/plaque-constructeur"><T k="t85">Plaque constructeur</T></Lien><Lien k="l28" href="/pages/industrie/lexan"><T k="t86">Le Lexan®</T></Lien></div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="dark motto">
          <div className="wrap">
            <p className="k"><T k="t87">Notre conviction</T></p>
            <p className="big"><T k="t88">Rendre la technologie</T>{" "}<strong><T k="t89">invisible</T></strong>.<br /><T k="t91">Rendre l’expérience</T>{" "}<strong><T k="t92">évidente</T></strong>.</p>
            <p className="copy"><T k="t94">L’opérateur ne devrait jamais avoir à réfléchir devant sa machine. Une touche qui clique, un symbole qui reste lisible, une façade qui se nettoie : c’est là que se joue une bonne interface.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain" id="methode">
          <div className="wrap">
            <p className="k"><T k="t95">Comment nous travaillons</T></p>
            <h2 style={{ marginBottom: "40px" }}><T k="t96">Du premier échange à la série.</T></h2>
            <div className="values">
              <article>
                <p className="num"><T k="t97">01</T></p>
                <h3><T k="t98">L’échange</T></h3>
                <p><T k="t99">Usage, environnement, quantités : on comprend le besoin avant de parler procédé.</T></p>
              </article>
              <article>
                <p className="num"><T k="t100">02</T></p>
                <h3><T k="t101">Le prototype</T></h3>
                <p><T k="t102">Une première pièce à tenir en main, à tester sur votre équipement et à ajuster.</T></p>
              </article>
              <article>
                <p className="num"><T k="t103">03</T></p>
                <h3><T k="t104">L’industrialisation</T></h3>
                <p><T k="t105">Outillages, teintes et gabarits de test sont figés pour que chaque série soit identique.</T></p>
              </article>
              <article>
                <p className="num"><T k="t106">04</T></p>
                <h3><T k="t107">La série contrôlée</T></h3>
                <p><T k="t108">Chaque pièce est testée avant de partir, sous système qualité ISO 9001.</T></p>
              </article>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="band" id="domaines">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t109">Domaines</T></p>
                <h2><T k="t110">Huit secteurs, autant de contraintes.</T></h2>
              </div>
              <p className="copy"><T k="t111">Étanchéité, lisibilité, nettoyage, traçabilité : choisissez votre secteur pour voir les solutions qui y répondent.</T></p>
            </div>
            <div className="tiles"><Lien k="l29" className="tile" href="/pages/industrie/domaines/domaine-medical"><Img k="i6" src="/img/claviers-a-membrane-usage-medical.webp" srcSet="/img/claviers-a-membrane-usage-medical-800.webp 800w, /img/claviers-a-membrane-usage-medical.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Médical" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t112">Médical</T></h3>
                  <p><T k="t113">Claviers étanches et faces avant pour les appareils médicaux.</T></p>
                </span></Lien><Lien k="l30" className="tile" href="/pages/industrie/domaines/domaine-aeronautique"><Img k="i7" src="/img/claviers-a-membrane-usage-aeronautique-et-defense.webp" srcSet="/img/claviers-a-membrane-usage-aeronautique-et-defense-800.webp 800w, /img/claviers-a-membrane-usage-aeronautique-et-defense.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Aéronautique et défense" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t114">Aéronautique et défense</T></h3>
                  <p><T k="t115">Claviers éclairés, faces avant et plaques d’identification pour des équipements exigeants.</T></p>
                </span></Lien><Lien k="l31" className="tile" href="/pages/industrie/domaines/domaine-automobile"><Img k="i8" src="/img/claviers-a-membrane-usage-automobile.webp" srcSet="/img/claviers-a-membrane-usage-automobile-800.webp 800w, /img/claviers-a-membrane-usage-automobile.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Automobile" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t116">Automobile</T></h3>
                  <p><T k="t117">Plaques d’identification, faces avant et circuits souples.</T></p>
                </span></Lien><Lien k="l32" className="tile" href="/pages/industrie/domaines/domaine-automatisation"><Img k="i9" src="/img/claviers-a-membrane-usage-automatisation.webp" srcSet="/img/claviers-a-membrane-usage-automatisation-800.webp 800w, /img/claviers-a-membrane-usage-automatisation.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Automatisation" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t118">Automatisation</T></h3>
                  <p><T k="t119">Claviers et faces avant pour pupitres et machines automatisées.</T></p>
                </span></Lien><Lien k="l33" className="tile" href="/pages/industrie/domaines/domaine-machines-outils"><Img k="i10" src="/img/claviers-a-membrane-usage-machines-outils.webp" srcSet="/img/claviers-a-membrane-usage-machines-outils-800.webp 800w, /img/claviers-a-membrane-usage-machines-outils.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Machines-outils" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t120">Machines-outils</T></h3>
                  <p><T k="t121">Claviers de commande, plaques constructeur et façades métal.</T></p>
                </span></Lien><Lien k="l34" className="tile" href="/pages/industrie/domaines/domaine-nautique"><Img k="i11" src="/img/claviers-a-membrane-usage-nautique.webp" srcSet="/img/claviers-a-membrane-usage-nautique-800.webp 800w, /img/claviers-a-membrane-usage-nautique.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Nautique" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t122">Nautique</T></h3>
                  <p><T k="t123">Claviers étanches pour les environnements humides.</T></p>
                </span></Lien><Lien k="l35" className="tile" href="/pages/industrie/domaines/domaine-electronique"><Img k="i12" src="/img/claviers-a-membrane-usage-electronique.webp" srcSet="/img/claviers-a-membrane-usage-electronique-800.webp 800w, /img/claviers-a-membrane-usage-electronique.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Électronique" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t124">Électronique</T></h3>
                  <p><T k="t125">Circuits souples, électronique imprimée et composants CMS.</T></p>
                </span></Lien><Lien k="l36" className="tile" href="/pages/industrie/domaines/domaine-transports"><Img k="i13" src="/img/claviers-a-membrane-usage-transports.webp" srcSet="/img/claviers-a-membrane-usage-transports-800.webp 800w, /img/claviers-a-membrane-usage-transports.webp 1280w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Interface PIM, domaine Transports" loading="lazy" width="1280" height="720" /><span className="body">
                  <h3><T k="t126">Transports</T></h3>
                  <p><T k="t127">Claviers étanches et plaques d’identification.</T></p>
                </span></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b8">
        <section className="plain" id="acheteurs">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t128">Pour les acheteurs</T></p>
                <h2><T k="t129">Ce qu’il faut savoir pour nous référencer.</T></h2>
              </div>
              <p className="copy"><T k="t130">Les informations clés pour votre dossier fournisseur. Les données légales (SIRET, TVA, RCS) sont dans les</T>{" "}<Lien k="l37" className="link" href="/pages/legal/mentions-legales"><T k="t131">mentions légales</T></Lien>.</p>
            </div>
            <div className="labels six">
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8" /></svg>
                </span>
                <div>
                  <b><T k="t133">Un service commercial</T></b>
                  <p><T k="t134">Un interlocuteur pour votre projet, réponse aux demandes sous 48 h ouvrées, au 03 88 58 62 00 ou à info@pim-industrie.fr.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5" /><path d="M4 13.5V6a2 2 0 0 1 2-2h2" /><path d="M13.4 15.6a1 1 0 1 0-3-3l-5 5a2 2 0 0 0-.5.9l-.8 2.8a.5.5 0 0 0 .6.6l2.9-.8a2 2 0 0 0 .8-.5z" /></svg>
                </span>
                <div>
                  <b><T k="t135">{"Bureau d’études et R&D"}</T></b>
                  <p><T k="t136">Nous concevons la pièce avec vos équipes, du prototype à la série, et développons de nouveaux procédés comme l’électronique imprimée.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
                </span>
                <div>
                  <b><T k="t137">ISO 9001 depuis 2000</T></b>
                  <p><T k="t138">Système qualité certifié et traçabilité de chaque série, dans notre atelier de 4 500 m² à Marckolsheim.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M8.2 13.6 7 22l5-3 5 3-1.2-8.4" /></svg>
                </span>
                <div>
                  <b><T k="t139">EcoVadis Silver depuis 2018</T></b>
                  <p><T k="t140">Démarche RSE évaluée, membre fondateur d’AC:Tions en Centre Alsace.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="m8 11 2 2 4-4" /><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                </span>
                <div>
                  <b><T k="t141">100 % des pièces contrôlées</T></b>
                  <p><T k="t142">Test électrique et contrôle visuel avant chaque expédition, selon la norme NPI002.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.7a1 1 0 0 0-.2-.6l-3.5-4.3A1 1 0 0 0 17.5 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>
                </span>
                <div>
                  <b><T k="t143">Conditionnement et livraison</T></b>
                  <p><T k="t144">Vrac, plateau thermoformé ou chargeur prêt pour votre chaîne de montage, au délai fixé au devis.</T></p>
                </div>
              </div>
            </div>
            <div className="actions"><Lien k="l38" className="btn" href="/pages/contact/contact"><T k="t145">Nous contacter</T></Lien><Lien k="l39" className="btn line" href="/pages/entreprise/prestations#parc"><T k="t146">Voir le parc machines</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t147">Votre projet</T></p>
          <h2><T k="t148">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t149">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T><br /><T k="t150">Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l40" className="btn white" href="/pages/contact/contact"><T k="t151">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
