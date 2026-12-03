import type { Metadata } from "next";
import Header from "@/components/Header";
import UsagesProduit from "@/components/UsagesProduit";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/electronique-imprimee";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Électronique imprimée sur support souple | PIM Industrie",
  },
  description: "Électronique imprimée sur film souple : capteurs, retour haptique, éléments chauffants, microphones et haut-parleurs. Conçue et fabriquée par PIM en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
      "x-default": "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
    },
  },
  openGraph: {
    title: "Électronique imprimée sur support souple | PIM Industrie",
    description: "Électronique imprimée sur film souple : capteurs, retour haptique, éléments chauffants, microphones et haut-parleurs. Conçue et fabriquée par PIM en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/circuit_souples3.jpg",
        width: 1600,
        height: 900,
        alt: "L’électronique imprimée sur support souple – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Électronique imprimée sur support souple | PIM Industrie",
    description: "Électronique imprimée sur film souple : capteurs, retour haptique, éléments chauffants, microphones et haut-parleurs. Conçue et fabriquée par PIM en Alsace.",
    images: ["https://www.pim-industrie.com/img/circuit_souples3.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/electronique-imprimee#page",
      url: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
      name: "Électronique imprimée sur support souple | PIM Industrie",
      description: "Électronique imprimée sur film souple : capteurs, retour haptique, éléments chauffants, microphones et haut-parleurs. Conçue et fabriquée par PIM en Alsace.",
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
          name: "Électronique imprimée",
          item: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
        },
      ],
    },
    {
      "@type": "Service",
      name: "L’électronique imprimée sur support souple",
      description: "Électronique imprimée sur film souple : capteurs, retour haptique, éléments chauffants, microphones et haut-parleurs. Conçue et fabriquée par PIM en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
      serviceType: "L’électronique imprimée sur support souple",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Électronique imprimée</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Industrie · Interfaces</T></p>
                <h1><T k="t7">L’électronique imprimée sur support souple</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Des matériaux souples rendus fonctionnels : capteurs, retour haptique, microphones, éléments chauffants, haut-parleurs et actuateurs, imprimés directement sur film.</T></p>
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
                <p className="copy"><T k="t11">Nous fonctionnalisons des matériaux souples : en y imprimant des encres conductrices ou piézoélectriques, un film polyester ou polycarbonate devient capteur, élément chauffant ou haut-parleur. L’impression se fait en continu sur rouleau, avec séchage thermique ou UV intégré.</T></p>
                <p className="copy"><T k="t12">La fonction fait partie du film : elle s’intègre facilement dans votre produit, là où une carte rigide ne passe pas. Les composants CMS et les LED sont ensuite posés par robot.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t13">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t14">La fonction électronique est construite dans l’interface, pas à côté : moins d’épaisseur, moins de pièces, plus de liberté de forme.</T></p>
                <p className="copy"><T k="t15">Avec les encres piézoélectriques, un même film peut capter (une pression, un son) ou agir (une vibration, un son, un mouvement).</T></p>
                <p className="copy"><T k="t16">Nous travaillons l’électronique imprimée sur support souple depuis 2016, et le clavier capacitif depuis 2013.</T></p>
              </div>
              <div>
                <p className="k" style={{ margin: "28px 0 8px" }}><T k="t17">À définir ensemble</T></p>
                <ul className="ticks">
                  <li><T k="t18">La fonction recherchée : capter, chauffer, émettre un son, vibrer, éclairer</T></li>
                  <li><T k="t19">La forme et la souplesse nécessaires</T></li>
                  <li><T k="t20">Les composants à poser</T></li>
                  <li><T k="t21">La série visée, du prototype à la production</T></li>
                </ul>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1669-film-pim-en-forme-de-main.webp" srcSet="/img/creations/IMG_1669-film-pim-en-forme-de-main-800.webp 800w, /img/creations/IMG_1669-film-pim-en-forme-de-main.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Film imprimé en forme de main, PIM Industrie" width="1448" height="1086" /><Img k="i2" className="photo" src="/img/contacts-imprimes-sur-film.webp" srcSet="/img/contacts-imprimes-sur-film-800.webp 800w, /img/contacts-imprimes-sur-film.webp 1197w" sizes="(max-width: 900px) 100vw, 50vw" alt="Contacts imprimés sur film souple" loading="lazy" style={{ marginTop: "24px" }} width="1197" height="1315" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t22">Spécifications</T></p>
              <h2><T k="t23">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t24">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t25">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l4" className="link" href="/pages/ressources/glossaire"><T k="t26">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l5" className="btn" href="/pages/contact/contact"><T k="t28">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t29">Supports</T></th><td><T k="t30">Film polyester ou polycarbonate</T></td></tr>
                <tr><th scope="row"><T k="t31">Impression</T></th><td><T k="t32">Sérigraphie conductrice en continu, séchage thermique ou UV</T></td></tr>
                <tr><th scope="row"><T k="t33">Composants</T></th><td><T k="t34">Pose robotisée de CMS et de LED</T></td></tr>
                <tr><th scope="row"><T k="t35">Encres</T></th><td><T k="t36">Conductrices et piézoélectriques</T></td></tr>
                <tr><th scope="row"><T k="t37">Applications</T></th><td><T k="t38">Capteurs, solutions haptiques, microphones, éléments chauffants, haut-parleurs, actuateurs</T></td></tr>
                <tr><th scope="row"><T k="t39">Séries</T></th><td><T k="t40">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t41">Quantité minimale</T></th><td><T k="t42">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t43">Délai de prototype</T></th><td><T k="t44">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <UsagesProduit route={ROUTE} items={[
          { id: "usage-electronique", texte: "Encres conductrices, capteurs et CMS tiennent sur le film, dans l’épaisseur disponible.", img: { src: "/img/electronique-imprimee-pose-composants.webp", srcSet: "/img/electronique-imprimee-pose-composants-800.webp 800w, /img/electronique-imprimee-pose-composants.webp 1577w", width: 1577, height: 997, alt: "Électronique imprimée, usage Électronique" } },
          { id: "usage-medical", texte: "Le support souple épouse l’appareil et reste compatible avec une face nettoyable.", img: { src: "/img/controle-dun-circuit-souple-dans-latelier-pim.webp", srcSet: "/img/controle-dun-circuit-souple-dans-latelier-pim-800.webp 800w, /img/controle-dun-circuit-souple-dans-latelier-pim.webp 1600w", width: 1600, height: 1067, alt: "Électronique imprimée, usage Médical" } },
          { id: "usage-automobile", texte: "Le circuit imprimé suit une forme libre, là où une carte rigide ne passe pas.", img: { src: "/img/electronique-imprimee-pose-composants.webp", srcSet: "/img/electronique-imprimee-pose-composants-800.webp 800w, /img/electronique-imprimee-pose-composants.webp 1577w", width: 1577, height: 997, alt: "Électronique imprimée, usage Automobile" } },
        ]} />
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t45">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l6" href="/pages/industrie/circuit-souple"><T k="t46">Circuits souples</T></Lien><Lien k="l7" href="/pages/industrie/claviers/clavier-capacitif"><T k="t47">Clavier capacitif</T></Lien><Lien k="l8" href="/pages/luxe/plv-lumineuse"><T k="t48">PLV lumineuse</T></Lien></div>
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
          <div className="actions">{" "}<Lien k="l9" className="btn white" href="/pages/contact/contact"><T k="t52">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
