import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/entreprise/a-propos";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "À propos : 65 ans de savoir-faire en Alsace | PIM Industrie",
  },
  description: "Depuis 1961 à Marckolsheim (Alsace), PIM Industrie imprime, découpe et assemble pour l’industrie et le luxe. Histoire, équipe, engagements et emplois.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/entreprise/a-propos",
    languages: {
      fr: "https://www.pim-industrie.com/pages/entreprise/a-propos",
      "x-default": "https://www.pim-industrie.com/pages/entreprise/a-propos",
    },
  },
  openGraph: {
    title: "À propos : 65 ans de savoir-faire en Alsace | PIM Industrie",
    description: "Depuis 1961 à Marckolsheim (Alsace), PIM Industrie imprime, découpe et assemble pour l’industrie et le luxe. Histoire, équipe, engagements et emplois.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/entreprise/a-propos",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "65 ans de savoir-faire, et toujours l’envie d’aller plus loin. – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "À propos : 65 ans de savoir-faire en Alsace | PIM Industrie",
    description: "Depuis 1961 à Marckolsheim (Alsace), PIM Industrie imprime, découpe et assemble pour l’industrie et le luxe. Histoire, équipe, engagements et emplois.",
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
      "@id": "https://www.pim-industrie.com/pages/entreprise/a-propos#page",
      url: "https://www.pim-industrie.com/pages/entreprise/a-propos",
      name: "À propos : 65 ans de savoir-faire en Alsace | PIM Industrie",
      description: "Depuis 1961 à Marckolsheim (Alsace), PIM Industrie imprime, découpe et assemble pour l’industrie et le luxe. Histoire, équipe, engagements et emplois.",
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
          name: "À propos",
          item: "https://www.pim-industrie.com/pages/entreprise/a-propos",
        },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="a-propos" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero" id="top">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">À propos</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t4">À propos</T></p>
                <h1><T k="t5">65 ans de savoir-faire, et toujours l’envie d’aller plus loin.</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Depuis 1961, PIM Industrie imprime, découpe et assemble à Marckolsheim des pièces pour l’industrie et pour le luxe. Derrière chaque pièce, il y a une équipe qui transmet son savoir-faire et prépare la suite.</T></p>
                <div className="actions">{" "}<a className="btn" href="#equipe"><T k="t7">Rencontrer l’équipe</T></a>{" "}<a className="btn line" href="#rejoindre"><T k="t8">Nous rejoindre</T></a>{" "}</div>
              </div>
            </div>
            <Img k="i1" className="photo hero-img" src="/img/batiment-pim-industrie-marckolsheim.webp" alt="Le site PIM Industrie à Marckolsheim" loading="lazy" width="2560" height="1336" />
            <div className="stats">
              <div><b><T k="t9">65 ans</T></b><span><T k="t10">de présence à Marckolsheim, depuis 1961</T></span></div>
              <div><b><T k="t11">{"543 000"}</T></b><span><T k="t12">pièces produites chaque année</T></span></div>
              <div><b><T k="t13">{"4 500 m²"}</T></b><span><T k="t14">d’atelier, de la teinte à l’expédition</T></span></div>
              <div><b><T k="t15">ISO 9001</T></b><span><T k="t16">qualité certifiée, et EcoVadis Silver depuis 2018</T></span></div>
            </div>
            <nav className="subnav" aria-label="Sommaire de la page">{" "}<a href="#histoire"><T k="t17">Histoire</T></a><a href="#dirigeant"><T k="t18">Le mot du dirigeant</T></a><a href="#valeurs"><T k="t19">Valeurs</T></a><a href="#equipe"><T k="t20">L’équipe</T></a><a href="#jeunes"><T k="t21">Jeunes talents</T></a><a href="#engagements"><T k="t22">Engagements</T></a><a href="#atelier"><T k="t23">L’atelier</T></a><a href="#rejoindre"><T k="t24">Nous rejoindre</T></a>{" "}</nav>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="band" id="histoire">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t25">Notre histoire</T></p>
                <h2><T k="t26">65 ans de présence, et la suite s’écrit maintenant.</T></h2>
              </div>
              <p className="copy"><T k="t27">Née sous le nom de Plaquettes Industrielles de Marckolsheim, PIM a toujours suivi ses clients : du métal à la sérigraphie, des claviers à l’électronique imprimée, de l’industrie au luxe.</T></p>
            </div>
            <div className="tl" tabIndex={0} role="region" aria-label="Frise chronologique de PIM Industrie, de 1961 à 2026">
              <article className="is-start">
                <b><T k="t28">1961</T></b>
                <p><T k="t29">Création de Plaquettes Industrielles à Marckolsheim : découpe et formage du métal.</T></p>
              </article>
              <article>
                <b><T k="t30">1972</T></b>
                <p><T k="t31">Premières sérigraphies sur polyester.</T></p>
              </article>
              <article>
                <b><T k="t32">1980</T></b>
                <p><T k="t33">Premiers claviers à membrane plats.</T></p>
              </article>
              <article className="is-mark">
                <b><T k="t34">1985</T></b>
                <p><T k="t35">Plaquettes Industrielles devient PIM Industrie. Arrivée des claviers à coupelles.</T></p>
              </article>
              <article>
                <b><T k="t36">1992</T></b>
                <p><T k="t37">Automatisation de la pose des coupelles.</T></p>
              </article>
              <article className="is-mark">
                <b><T k="t38">2000</T></b>
                <p><T k="t39">Première certification ISO 9001.</T></p>
              </article>
              <article>
                <b><T k="t40">2010</T></b>
                <p><T k="t41">Arrivée de l’encre miroir, pour le luxe.</T></p>
              </article>
              <article>
                <b><T k="t42">2013</T></b>
                <p><T k="t43">Premier clavier capacitif.</T></p>
              </article>
              <article>
                <b><T k="t44">2016</T></b>
                <p><T k="t45">Électronique imprimée sur support souple.</T></p>
              </article>
              <article>
                <b><T k="t46">2020</T></b>
                <p><T k="t47">Découpe laser du métal.</T></p>
              </article>
              <article className="is-dark">
                <b><T k="t48">2025</T></b>
                <p><T k="t49">Point Carré 67, imprimeur à Eckbolsheim, rejoint le groupe.</T></p>
              </article>
              <article className="is-now">
                <b><T k="t50">2026</T></b>
                <p><T k="t51">Rachat des machines de la société IHM. PIM fête ses 65 ans.</T></p>
              </article>
            </div>
            <p className="note"><T k="t52">Faites défiler la frise vers la droite.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="dark quote" id="dirigeant">
          <div className="wrap split mid">
            <Img k="i2" className="photo tall" src="/img/decoupe-laser-dans-latelier-pim.webp" srcSet="/img/decoupe-laser-dans-latelier-pim-800.webp 800w, /img/decoupe-laser-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Découpe laser dans l’atelier PIM" loading="lazy" width="1600" height="900" />
            <div>
              <p className="k"><T k="t53">Le mot du dirigeant</T></p>
              <blockquote><T k="t54">« Nous croyons à une industrie française qui investit, innove et produit localement. Et nous croyons avant tout que les femmes et les hommes de nos équipes sont notre première richesse. »</T></blockquote>
              <p className="who"><strong><T k="t55">Jean-Marc Sayer</T></strong><br /><span><T k="t56">Président de PIM Industrie</T></span></p>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain" id="valeurs">
          <div className="wrap">
            <p className="k"><T k="t57">Ce qui nous guide</T></p>
            <h2 style={{ marginBottom: "40px" }}><T k="t58">Quatre idées simples, tenues chaque jour.</T></h2>
            <div className="values">
              <article>
                <p className="num"><T k="t59">01</T></p>
                <h3><T k="t60">L’exigence</T></h3>
                <p><T k="t61">Chaque écran de sérigraphie passe sous la table lumineuse avant d’imprimer. La qualité se construit à chaque étape, pas seulement à la fin.</T></p>
              </article>
              <article>
                <p className="num"><T k="t62">02</T></p>
                <h3><T k="t63">L’écoute</T></h3>
                <p><T k="t64">On commence par comprendre le besoin, même quand le procédé n’est pas encore choisi. Puis on dit franchement ce qui est faisable.</T></p>
              </article>
              <article>
                <p className="num"><T k="t65">03</T></p>
                <h3><T k="t66">La transmission</T></h3>
                <p><T k="t67">Les gestes se passent d’un collègue à l’autre. Les plus expérimentés forment les apprentis, et les jeunes apportent leurs idées.</T></p>
              </article>
              <article>
                <p className="num"><T k="t68">04</T></p>
                <h3><T k="t69">La créativité</T></h3>
                <p><T k="t70">Un procédé adapté, une finition imaginée avec le client, le détail qui fait qu’une pièce PIM se reconnaît. De l’encre miroir à l’électronique imprimée, l’idée est toujours d’aller un cran plus loin.</T></p>
              </article>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="band" id="equipe">
          <div className="wrap">
            <div className="split mid">
              <div>
                <p className="k"><T k="t71">L’équipe</T></p>
                <h2><T k="t72">Des savoir-faire sous le même toit.</T></h2>
                <p className="copy" style={{ marginTop: "20px" }}><T k="t73">Sérigraphes, opérateurs, techniciens, contrôleurs, commerciaux, ingénieurs : à Marckolsheim, toute la chaîne se tient dans le même bâtiment. On se parle d’un poste à l’autre, on règle les problèmes ensemble, et la pièce ne change jamais de mains. C’est ce qui nous permet d’être exigeants sans être lents.</T></p>
              </div>
              <Img k="i3" className="photo" src="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp" srcSet="/img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim-800.webp 800w, /img/depose-de-resine-sur-des-etiquettes-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Dépose de résine sur des étiquettes dans l’atelier PIM" loading="lazy" width="1600" height="1059" />
            </div>
            <div className="cards" style={{ marginTop: "48px" }}>
              <article className="card quote-card">
                <p><T k="t74">« Ce que j’aime ici, c’est qu’on voit la pièce du début à la fin. On règle une teinte le matin, on la retrouve au contrôle l’après-midi. Et quand un jeune arrive, on prend le temps de lui montrer. »</T></p>
                <div className="person">
                  <Img k="i8" className="avatar" src="/img/portrait-vide.svg" alt="" width={52} height={52} />
                  <p><strong><T k="t75">[Prénom]</T></strong><br /><span><T k="t76">Sérigraphe, chez PIM depuis</T>{" "}<T k="t77">[année]</T></span></p>
                </div>
              </article>
              <article className="card quote-card">
                <p><T k="t78">« On m’a confié de vraies pièces très vite, avec quelqu’un à côté pour me corriger. J’apprends un métier que peu de gens connaissent, et je vois à quoi il sert. »</T></p>
                <div className="person">
                  <Img k="i9" className="avatar" src="/img/portrait-vide.svg" alt="" width={52} height={52} />
                  <p><strong><T k="t79">[Prénom]</T></strong><br /><span><T k="t80">Apprenti(e)</T>{" "}<T k="t81">[formation]</T><T k="t82">, depuis</T>{" "}<T k="t83">[année]</T></span></p>
                </div>
              </article>
              <article className="card quote-card">
                <p><T k="t84">« Dans une entreprise à taille humaine, une idée peut être testée en atelier la semaine suivante. C’est rare, et c’est motivant. »</T></p>
                <div className="person">
                  <Img k="i10" className="avatar" src="/img/portrait-vide.svg" alt="" width={52} height={52} />
                  <p><strong><T k="t85">[Prénom]</T></strong><br /><span><T k="t86">[Poste]</T><T k="t87">, depuis</T>{" "}<T k="t88">[année]</T></span></p>
                </div>
              </article>
            </div>
            <p className="note"><T k="t89">Témoignages proposés, à faire relire et valider par chaque personne avant publication. Portraits P5 à prendre.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="plain" id="jeunes">
          <div className="wrap split mid">
            <Img k="i4" className="photo tall" src="/img/controle-dun-circuit-souple-dans-latelier-pim.webp" srcSet="/img/controle-dun-circuit-souple-dans-latelier-pim-800.webp 800w, /img/controle-dun-circuit-souple-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Contrôle d’un circuit imprimé sur table dans l’atelier PIM" loading="lazy" width="1600" height="1067" />
            <div>
              <p className="k"><T k="t90">Jeunes talents</T></p>
              <h2><T k="t91">Ici, on fait confiance aux jeunes.</T></h2>
              <p className="copy" style={{ marginTop: "20px" }}><T k="t92">Apprentis et alternants ne restent pas sur le côté : dès leurs premières semaines, ils travaillent sur de vraies pièces, aux côtés de collègues qui ont des dizaines d’années de métier. On leur transmet un savoir-faire rare, et ils nous apportent un regard neuf, des questions et des idées. C’est cet échange qui fait avancer l’atelier, et ici, une bonne idée n’attend pas l’ancienneté pour être essayée.</T></p>
              <ul className="points">
                <li><span className="dot" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8" /></svg>
                  </span><span><T k="t93">Un tuteur dès le premier jour</T></span></li>
                <li><span className="dot" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" /></svg>
                  </span><span><T k="t94">De vraies responsabilités, sur de vraies séries</T></span></li>
                <li><span className="dot" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0 5 5L12 19l-4-4z" /><path d="M5 21l3-3" /></svg>
                  </span><span><T k="t95">Des métiers rares, qui s’apprennent en atelier</T></span></li>
              </ul>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b8">
        <section className="band" id="engagements">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t96">Nos engagements</T></p>
                <h2><T k="t97">Fabriquer bien, c’est aussi fabriquer juste.</T></h2>
              </div>
              <p className="copy"><T k="t98">Nous sommes une PME : nos engagements sont à notre taille, concrets et suivis. Voici ce que nous faisons déjà, et ce que nous voulons améliorer.</T></p>
            </div>
            <div className="cards">
              <article className="card">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M7 19H4.8a1.8 1.8 0 0 1-1.6-2.7L7.2 9" /><path d="M11 19h8.2a1.8 1.8 0 0 0 1.6-2.7l-1.6-2.8" /><path d="M14 16l-3 3 3 3" /><path d="M8.3 13.6L7.2 9 2.8 10.2" /><path d="M9.3 5.6l.9-1.6a1.8 1.8 0 0 1 3.1 0l3.9 6.8" /><path d="M13.2 9.3l4.4 1.4 1.2-4.4" /></svg>
                </span>
                <h3><T k="t99">Trier et valoriser</T></h3>
                <p><T k="t100">Chutes de matière, emballages, consommables : à l’atelier, les déchets sont triés à la source, puis orientés vers la filière de recyclage ou de valorisation qui convient à chaque matière. Moins de matière perdue, c’est aussi une pièce mieux pensée dès le départ.</T></p>
              </article>
              <article className="card">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4" /><path d="M12 11v10" /></svg>
                </span>
                <h3><T k="t101">Consommer moins</T></h3>
                <p><T k="t102">Nous suivons nos consommations d’eau, d’électricité et de gaz, et nous adaptons le conditionnement à chaque pièce (vrac, plateau thermoformé, chargeur pour chaîne de montage) pour éviter la casse et le sur-emballage.</T></p>
              </article>
              <article className="card">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
                </span>
                <h3><T k="t103">Fabriquer pour durer</T></h3>
                <p><T k="t104">L’éco-conception commence à l’étude : bon matériau, bonne épaisseur, pas de surqualité. Chaque pièce est contrôlée avant de partir, et tout est produit à Marckolsheim, au plus près de nos clients.</T></p>
              </article>
            </div>
            <h3 style={{ margin: "48px 0 20px" }}><T k="t105">Une démarche reconnue</T></h3>
            <div className="labels">
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
                </span>
                <div>
                  <b><T k="t106">ISO 9001</T></b>
                  <p><T k="t107">Système qualité certifié depuis 2000 : traçabilité et contrôle de chaque pièce.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M8.2 13.6 7 22l5-3 5 3-1.2-8.4" /></svg>
                </span>
                <div>
                  <b><T k="t108">EcoVadis Silver</T></b>
                  <p><T k="t109">EcoVadis Silver depuis 2018 pour notre démarche RSE.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8" /></svg>
                </span>
                <div>
                  <b><T k="t110">AC:Tions</T></b>
                  <p><T k="t111">Membre fondateur de l’association AC:Tions en Centre Alsace.</T></p>
                </div>
              </div>
            </div>
            <p className="note" style={{ textAlign: "center", marginTop: "28px", fontSize: "16px", color: "var(--ink)" }}><T k="t112">Et parce que la responsabilité commence par les gens : formation, apprentissage et sécurité au poste font partie de notre quotidien.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b9">
        <section className="plain" id="atelier">
          <div className="wrap split mid">
            <div>
              <p className="k"><T k="t113">L’atelier</T></p>
              <h2><T k="t114">De la teinte au contrôle, tout reste à Marckolsheim.</T></h2>
              <p className="copy" style={{ marginTop: "20px" }}><T k="t115">{"Préparation des teintes, sérigraphie, découpe, pose des composants, contrôle et expédition : 4 500 m² où chaque étape se fait sous le même toit. Le détail des machines est présenté avec nos prestations."}</T></p>
              <div className="actions"><Lien k="l2" className="btn line" href="/pages/entreprise/prestations#parc"><T k="t116">Voir le parc machines</T></Lien></div>
            </div>
            <Img k="i5" className="photo tall" src="/img/decoupe-laser-dans-latelier-pim.webp" srcSet="/img/decoupe-laser-dans-latelier-pim-800.webp 800w, /img/decoupe-laser-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Découpe laser d’une plaque métallique" loading="lazy" width="1600" height="900" />
          </div>
        </section>
        </Bloc>
        <Bloc id="b10">
        <section className="plain" id="rejoindre" style={{ paddingTop: "0" }}>
          <div className="wrap">
            <div className="join">
              <div className="split start">
                <div>
                  <p className="k"><T k="t117">Nous rejoindre</T></p>
                  <h2><T k="t118">{"Envie d’apprendre un métier qui ne se délocalise pas ?"}</T></h2>
                  <p className="copy" style={{ marginTop: "20px" }}><T k="t119">Production, sérigraphie, découpe, contrôle : nos métiers sont variés et nous recrutons régulièrement, sur des profils très différents. Nous accueillons aussi apprentis et alternants. Pas besoin de tout savoir : la curiosité et le soin du travail bien fait comptent autant que le diplôme.</T></p>
                  <div className="actions">{" "}<Lien k="l3" className="btn white" href="https://www.linkedin.com/company/pim-industrie.com/"><T k="t120">Voir nos offres sur LinkedIn</T></Lien>{" "}<a className="btn ghost" href="mailto:info@pim-industrie.fr?subject=Candidature%20spontan%C3%A9e">Candidature spontanée</a>{" "}</div>
                </div>
                <div className="find">
                  <p className="k"><T k="t121">Nous trouver</T></p>
                  <p className="place"><T k="t122">Impasse Kohlgaerten, 67390 Marckolsheim</T></p>
                  <p className="near"><T k="t123">Entre Strasbourg, Colmar et Bâle, à proximité de l’A35.</T></p>
                  <p style={{ margin: "0" }}><a href="tel:+33388586200">03 88 58 62 00</a>{" "}·{" "}<a href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a></p>
                </div>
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
          <p className="k"><T k="t125">Votre projet</T></p>
          <h2><T k="t126">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t127">Ensemble, nous étudions votre projet et vous proposons une solution sur mesure, adaptée à vos besoins.</T><br /><T k="t128">Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l4" className="btn white" href="/pages/contact/contact"><T k="t129">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
