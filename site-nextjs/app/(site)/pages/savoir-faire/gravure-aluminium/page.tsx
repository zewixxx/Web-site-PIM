import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/savoir-faire/gravure-aluminium";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Gravure sur aluminium : laser et chimique | PIM Industrie",
  },
  description: "Gravure sur aluminium au laser ou chimique : plaques, inserts et façades gravés sur mesure, de l’unité à la série. Atelier PIM Industrie en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
    languages: {
      fr: "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
      "x-default": "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
    },
  },
  openGraph: {
    title: "Gravure sur aluminium : laser et chimique | PIM Industrie",
    description: "Gravure sur aluminium au laser ou chimique : plaques, inserts et façades gravés sur mesure, de l’unité à la série. Atelier PIM Industrie en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/fond_decoupe_laser6.jpg",
        width: 1600,
        height: 900,
        alt: "La gravure sur aluminium – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gravure sur aluminium : laser et chimique | PIM Industrie",
    description: "Gravure sur aluminium au laser ou chimique : plaques, inserts et façades gravés sur mesure, de l’unité à la série. Atelier PIM Industrie en Alsace.",
    images: ["https://www.pim-industrie.com/img/fond_decoupe_laser6.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium#page",
      url: "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
      name: "Gravure sur aluminium : laser et chimique | PIM Industrie",
      description: "Gravure sur aluminium au laser ou chimique : plaques, inserts et façades gravés sur mesure, de l’unité à la série. Atelier PIM Industrie en Alsace.",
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
      primaryImageOfPage: "https://www.pim-industrie.com/img/fond_decoupe_laser6.jpg",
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
        {
          "@type": "ListItem",
          position: 3,
          name: "Gravure sur aluminium",
          item: "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
        },
      ],
    },
    {
      "@type": "Service",
      name: "La gravure sur aluminium",
      serviceType: "Gravure sur aluminium",
      description: "Gravure sur aluminium au laser ou chimique : plaques, inserts et façades gravés sur mesure, de l’unité à la série. Atelier PIM Industrie en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium",
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.pim-industrie.com/pages/savoir-faire/gravure-aluminium#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Gravure laser ou gravure chimique ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "La gravure laser marque textes, formes et logos de façon définitive. Sur le métal, une gravure chimique est aussi possible selon la pièce : nous vous orientons vers le procédé le plus adapté.",
          },
        },
        {
          "@type": "Question",
          name: "Pouvez-vous graver une plaque constructeur en aluminium ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui, c’est l’un de nos usages les plus courants, avec les plaques d’identification et de conformité. Voir la plaque constructeur.",
          },
        },
        {
          "@type": "Question",
          name: "La gravure peut-elle être mise en couleur ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui : la sérigraphie se combine avec la gravure, en encres couleur, mates ou miroir.",
          },
        },
        {
          "@type": "Question",
          name: "Quelle précision ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nos lasers découpent avec une tolérance inférieure à ± 0,3 mm.",
          },
        },
        {
          "@type": "Question",
          name: "Quel aluminium et quelle épaisseur ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ils se choisissent selon votre cahier des charges et l’usage de la pièce (intérieur, extérieur, manipulation, fixation). Indiquez-les dans votre demande, ou demandez-nous conseil.",
          },
        },
        {
          "@type": "Question",
          name: "Gravez-vous d’autres matières ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui : laiton, inox, plexiglas, mais aussi bois, verre ou cuir.",
          },
        },
        {
          "@type": "Question",
          name: "Faites-vous de la gravure à l’unité ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui, nous étudions les demandes à l’unité au cas par cas, y compris pour les particuliers.",
          },
        },
      ],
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/entreprise/prestations"><T k="t3">Nos prestations</T></Lien><span>/</span><T k="t5">Gravure sur aluminium</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Prestations · Découpe et gravure</T></p>
                <h1><T k="t7">La gravure sur aluminium</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Textes, logos et formes gravés de façon définitive sur l’aluminium, au laser ou par gravure chimique, puis découpés à la forme dans notre atelier de Marckolsheim.</T></p>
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
                <p className="copy"><T k="t11">La gravure marque l’aluminium dans la matière : le marquage ne s’efface pas avec le temps. Elle sert à identifier une machine, à signer un produit ou à décorer une pièce.</T></p>
                <p className="copy"><T k="t12">Pour la gravure aluminium, nous gravons au laser : textes, formes et logos sont marqués de façon définitive. Sur le métal, une gravure chimique est aussi possible, selon la pièce.</T></p>
                <p className="copy"><T k="t13">L’aluminium, son épaisseur et sa finition sont choisis selon votre cahier des charges et l’usage de la pièce, puis validés avec vous avant de lancer la série.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t14">Notre équipement</T></p>
                <p className="copy"><T k="t15">Cinq lasers SEI et Eurolaser assurent la découpe et la gravure, avec une tolérance inférieure à ± 0,3 mm. Un cutter Zünd et, pour les séries, quatre presses portefeuille et quatre presses à outil bloc suisse complètent le parc.</T></p>
                <p className="copy"><T k="t16">Le laser grave aussi le laiton, l’inox, le plexiglas, le bois, le verre ou le cuir. La découpe laser du métal fait partie de l’atelier depuis 2020, et le métal est notre premier métier depuis 1961.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t17">Ce que nous gravons</T></p>
                <p className="copy"><strong><T k="t18">Pour l’industrie :</T></strong>{" "}<Lien k="l4" className="link" href="/pages/industrie/plaque-constructeur"><T k="t19">plaques constructeur</T></Lien><T k="t20">, plaques d’identification, de conformité ou d’outillage,</T>{" "}<Lien k="l5" className="link" href="/pages/industrie/facade-metal"><T k="t21">façades métal</T></Lien>.</p>
                <p className="copy"><strong><T k="t23">Pour le luxe :</T></strong>{" "}<T k="t24">nos</T>{" "}<Lien k="l6" className="link" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t25">étiquettes alu</T></Lien>{" "}<T k="t26">pour le champagne ou le cognac, nos médaillons et nos</T>{" "}<Lien k="l7" className="link" href="/pages/luxe/insert-parfum-cosmetique"><T k="t27">inserts pour parfums et cosmétiques</T></Lien>{" "}<T k="t28">sont sérigraphiés et découpés au laser ; les éléments de</T>{" "}<Lien k="l8" className="link" href="/pages/luxe/plv"><T k="t29">PLV</T></Lien>{" "}<T k="t30">et de</T>{" "}<Lien k="l9" className="link" href="/pages/luxe/presentoir-plexiglas"><T k="t31">présentoirs</T></Lien>{" "}<T k="t32">peuvent aussi être gravés. Vous souhaitez une gravure sur une pièce du luxe ? Parlons-en selon votre projet.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/decoupe-laser-dans-latelier-pim.webp" srcSet="/img/decoupe-laser-dans-latelier-pim-800.webp 800w, /img/decoupe-laser-dans-latelier-pim.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Gravure et découpe laser de l’aluminium dans l’atelier PIM" width="1600" height="900" /><Img k="i2" className="photo" src="/img/vins-et-spiritueux-realisation-pim-industrie-piece.webp" srcSet="/img/vins-et-spiritueux-realisation-pim-industrie-piece-800.webp 800w, /img/vins-et-spiritueux-realisation-pim-industrie-piece.webp 1096w" sizes="(max-width: 900px) 100vw, 50vw" alt="Étiquette alu pour spiritueux, réalisation PIM Industrie" loading="lazy" style={{ marginTop: "24px" }} width="1096" height="900" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain tight">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t33">Combiner</T></p>
              <h2><T k="t34">Graver, imprimer, découper.</T></h2>
            </div>
            <div>
              <p className="copy"><T k="t35">La gravure se combine avec nos autres procédés, sans que la pièce change de mains. La</T>{" "}<Lien k="l10" className="link" href="/pages/entreprise/prestations#serigraphie"><T k="t36">sérigraphie industrielle</T></Lien>{" "}<T k="t37">ajoute la couleur, en encres couleur, mates ou miroir. L’embossage met le marquage en relief, jusqu’à 1 mm. Le</T>{" "}<Lien k="l11" className="link" href="/pages/luxe/domage-resine"><T k="t38">dômage résine</T></Lien>{" "}<T k="t39">donne du volume et de la brillance à un logo.</T></p>
              <p className="copy"><T k="t40">La pièce est ensuite découpée à la forme, au laser ou sous presse, adhésivée ou préparée pour un perçage, puis contrôlée avant expédition. Tout se fait dans nos 4 500 m² de Marckolsheim, dans le cadre d’un système qualité certifié ISO 9001.</T></p>
              <p className="copy"><T k="t41">De l’unité à la grande série : pour une pièce unique ou un prototype, nous vous disons franchement quel procédé convient le mieux.</T></p>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <div className="part">
              <div>
                <p className="k" style={{ marginBottom: "6px" }}><T k="t42">Particuliers</T></p>
                <p className="part-t"><T k="t43">Vous êtes un particulier ? Nous étudions aussi les demandes à l’unité, au cas par cas.</T></p>
                <p className="copy" style={{ margin: "6px 0 0" }}><T k="t44">Une plaque gravée, une étiquette personnalisée : décrivez simplement votre idée, le champ Société est facultatif.</T></p>
              </div>
              <Lien k="l12" className="btn" href="/pages/contact/contact#particulier"><T k="t45">Nous contacter</T></Lien>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t46">Spécifications</T></p>
              <h2><T k="t47">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t48">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t49">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l13" className="link" href="/pages/ressources/glossaire"><T k="t50">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l14" className="btn" href="/pages/contact/contact"><T k="t52">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t53">Procédés</T></th><td><T k="t54">Gravure laser ; gravure chimique selon la pièce</T></td></tr>
                <tr><th scope="row"><T k="t55">Équipement</T></th><td><T k="t56">5 lasers SEI et Eurolaser, cutter Zünd, presses</T></td></tr>
                <tr><th scope="row"><T k="t57">Tolérance</T></th><td><T k="t58">Inférieure à ± 0,3 mm au laser</T></td></tr>
                <tr><th scope="row"><T k="t59">Autres matières</T></th><td><T k="t60">Laiton, inox, plexiglas, bois, verre, cuir</T></td></tr>
                <tr><th scope="row"><T k="t61">Finitions</T></th><td><T k="t62">Sérigraphie, encres miroir, embossage jusqu’à 1 mm, dômage résine</T></td></tr>
                <tr><th scope="row"><T k="t63">Séries</T></th><td><T k="t64">De l’unité à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t65">Quantité minimale</T></th><td><T k="t66">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="plain tight" id="faq">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t67">Questions fréquentes</T></p>
                <h2><T k="t68">La gravure sur aluminium, en pratique.</T></h2>
              </div>
              <p className="copy"><T k="t69">Les réponses aux questions qu’on nous pose le plus. Réponse à votre demande de devis sous 48 h ouvrées.</T></p>
            </div>
            <div className="acc">
              <details>
                <summary><T k="t70">Gravure laser ou gravure chimique ?</T></summary>
                <div className="in solo">
                  <p><T k="t71">La gravure laser marque textes, formes et logos de façon définitive. Sur le métal, une gravure chimique est aussi possible selon la pièce : nous vous orientons vers le procédé le plus adapté.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t72">Pouvez-vous graver une plaque constructeur en aluminium ?</T></summary>
                <div className="in solo">
                  <p><T k="t73">Oui, c’est l’un de nos usages les plus courants, avec les plaques d’identification et de conformité. Voir la</T>{" "}<Lien k="l15" className="link" href="/pages/industrie/plaque-constructeur"><T k="t74">plaque constructeur</T></Lien>.</p>
                </div>
              </details>
              <details>
                <summary><T k="t76">La gravure peut-elle être mise en couleur ?</T></summary>
                <div className="in solo">
                  <p><T k="t77">Oui : la sérigraphie se combine avec la gravure, en encres couleur, mates ou miroir.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t78">Quelle précision ?</T></summary>
                <div className="in solo">
                  <p><T k="t79">Nos lasers découpent avec une tolérance inférieure à ± 0,3 mm.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t80">Quel aluminium et quelle épaisseur ?</T></summary>
                <div className="in solo">
                  <p><T k="t81">Ils se choisissent selon votre cahier des charges et l’usage de la pièce (intérieur, extérieur, manipulation, fixation). Indiquez-les dans votre demande, ou demandez-nous conseil.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t82">Gravez-vous d’autres matières ?</T></summary>
                <div className="in solo">
                  <p><T k="t83">Oui : laiton, inox, plexiglas, mais aussi bois, verre ou cuir.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t84">Faites-vous de la gravure à l’unité ?</T></summary>
                <div className="in solo">
                  <p><T k="t85">Oui, nous étudions les demandes à l’unité au cas par cas, y compris pour les particuliers.</T></p>
                </div>
              </details>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b8">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t86">Pour aller plus loin</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l16" href="/pages/industrie/plaque-constructeur"><T k="t87">Plaque constructeur</T></Lien><Lien k="l17" href="/pages/industrie/facade-metal"><T k="t88">Façades et plaques métal</T></Lien><Lien k="l18" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t89">Étiquette métal vins et spiritueux</T></Lien><Lien k="l19" href="/pages/luxe/insert-parfum-cosmetique"><T k="t90">Inserts parfums et cosmétiques</T></Lien><Lien k="l20" href="/pages/entreprise/prestations"><T k="t91">Nos prestations</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t92">Votre projet</T></p>
          <h2><T k="t93">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t94">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l21" className="btn white" href="/pages/contact/contact"><T k="t95">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
