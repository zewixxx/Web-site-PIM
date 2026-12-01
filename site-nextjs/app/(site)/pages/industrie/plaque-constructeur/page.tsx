import type { Metadata } from "next";
import Header from "@/components/Header";
import UsagesProduit from "@/components/UsagesProduit";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/plaque-constructeur";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Plaque constructeur sur mesure en métal | PIM Industrie",
  },
  description: "Plaque constructeur, d’identification ou de conformité CE sur mesure : aluminium, inox ou laiton, sérigraphiée, gravée au laser, embossée. Fabriquée en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
      "x-default": "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
    },
  },
  openGraph: {
    title: "Plaque constructeur sur mesure en métal | PIM Industrie",
    description: "Plaque constructeur, d’identification ou de conformité CE sur mesure : aluminium, inox ou laiton, sérigraphiée, gravée au laser, embossée. Fabriquée en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/identification_boite_de_vitesse_copie2.jpg",
        width: 1600,
        height: 1600,
        alt: "La plaque constructeur sur mesure – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Plaque constructeur sur mesure en métal | PIM Industrie",
    description: "Plaque constructeur, d’identification ou de conformité CE sur mesure : aluminium, inox ou laiton, sérigraphiée, gravée au laser, embossée. Fabriquée en Alsace.",
    images: ["https://www.pim-industrie.com/img/identification_boite_de_vitesse_copie2.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/plaque-constructeur#page",
      url: "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
      name: "Plaque constructeur sur mesure en métal | PIM Industrie",
      description: "Plaque constructeur, d’identification ou de conformité CE sur mesure : aluminium, inox ou laiton, sérigraphiée, gravée au laser, embossée. Fabriquée en Alsace.",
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
      primaryImageOfPage: "https://www.pim-industrie.com/img/identification_boite_de_vitesse_copie2.jpg",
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
          name: "Façades et plaques métal",
          item: "https://www.pim-industrie.com/pages/industrie/facade-metal",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Plaque constructeur",
          item: "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
        },
      ],
    },
    {
      "@type": "Service",
      name: "La plaque constructeur sur mesure",
      serviceType: "Fabrication de plaques constructeur",
      description: "Plaque constructeur, d’identification ou de conformité CE sur mesure : aluminium, inox ou laiton, sérigraphiée, gravée au laser, embossée. Fabriquée en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/plaque-constructeur",
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.pim-industrie.com/pages/industrie/plaque-constructeur#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Quel métal choisir pour une plaque constructeur ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Aluminium, inox ou laiton, selon l’environnement de la machine, l’aspect voulu et le mode de fixation. Nous vous conseillons avant le devis.",
          },
        },
        {
          "@type": "Question",
          name: "Gravure ou sérigraphie ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "La gravure laser marque de façon définitive ; la sérigraphie apporte la couleur. Les deux se combinent, et l’embossage ajoute du relief. Le choix se fait selon l’usage et la durée de vie attendue.",
          },
        },
        {
          "@type": "Question",
          name: "Pouvez-vous faire une plaque de conformité CE ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui : plaque de conformité électrique ou de certification (type CE). Le contenu réglementaire est fourni par le fabricant de la machine ; nous assurons la mise en page et la fabrication.",
          },
        },
        {
          "@type": "Question",
          name: "Comment la plaque est-elle fixée ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Par adhésif au dos ou par perçage, selon le support et les contraintes.",
          },
        },
        {
          "@type": "Question",
          name: "Faites-vous des plaques à l’unité ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui, nous étudions les demandes à l’unité au cas par cas, y compris pour les particuliers. Les séries vont jusqu’à la grande série.",
          },
        },
        {
          "@type": "Question",
          name: "Pouvez-vous ajouter un numéro de série ou un QR code ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "C’est un point à étudier ensemble : précisez-le dans votre demande de devis, avec vos quantités et la durée de vie attendue, et nous vous orienterons selon votre cahier des charges.",
          },
        },
        {
          "@type": "Question",
          name: "Que faut-il envoyer pour un devis ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Les dimensions, le texte et les logos (PDF, DXF, DWG, AI, JPG ou PNG), le métal souhaité, la fixation et les quantités. Nous répondons sous 48 h ouvrées.",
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
      <Header actif="industrie" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><Lien k="l3" href="/pages/industrie/facade-metal"><T k="t5">Façades et plaques métal</T></Lien><span>/</span><T k="t7">Plaque constructeur</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t8">Industrie · Plaques métal</T></p>
                <h1><T k="t9">La plaque constructeur sur mesure</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t10">Aluminium, inox ou laiton : la plaque qui porte l’identité de votre machine et ses mentions obligatoires, imprimée, gravée et découpée à Marckolsheim.</T></p>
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
                <p className="copy"><T k="t13">La plaque constructeur, aussi appelée plaque signalétique ou plaque d’identification, est fixée sur une machine ou un équipement. Elle porte les informations qui l’identifient et assurent sa traçabilité, ainsi que les mentions obligatoires.</T></p>
                <p className="copy"><T k="t14">Elle doit rester lisible pendant toute la vie de l’équipement : c’est ce qui guide le choix du métal, du marquage et de la fixation.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Notre savoir-faire</T></p>
                <p className="copy"><T k="t16">Le métal est notre premier métier : PIM est née en 1961 sous le nom de Plaquettes Industrielles de Marckolsheim, pour la découpe et le formage du métal. Depuis, la sérigraphie, puis la découpe laser du métal (2020), sont venues compléter l’atelier.</T></p>
                <p className="copy"><T k="t17">Nous réalisons aussi les autres plaques de la machine : plaque d’outillage, plaque de tare, plaque de conformité électrique ou de certification (type CE). Pour l’habillage de la machine, voyez nos</T>{" "}<Lien k="l5" className="link" href="/pages/industrie/facade-metal"><T k="t18">façades métal</T></Lien>{" "}<T k="t19">et nos</T>{" "}<Lien k="l6" className="link" href="/pages/industrie/face-avant-plastique"><T k="t20">faces avant plastique</T></Lien>.</p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t22">Les mentions</T></p>
                <p className="copy"><T k="t23">Vous nous transmettez le contenu de la plaque : raison sociale, désignation, modèle, numéro de série, caractéristiques, marquage CE ou autre logo de certification. Nous le mettons en page, vous validez un bon à tirer, puis nous fabriquons.</T></p>
                <p className="copy"><T k="t24">Le contenu réglementaire reste défini par le fabricant de la machine. Nous vous conseillons sur la lisibilité, la taille des caractères et le procédé de marquage le plus durable.</T></p>
                <p className="copy"><T k="t25">Besoin de marquages variables d’une plaque à l’autre (numéros de série, QR codes, codes-barres) ? Indiquez-le dans votre demande : c’est un point que nous étudions avec vous, selon votre cahier des charges et vos quantités.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp" srcSet="/img/facades-et-plaques-metal-fabrication-pim-industrie-piece-800.webp 800w, /img/facades-et-plaques-metal-fabrication-pim-industrie-piece.webp 1213w" sizes="(max-width: 900px) 100vw, 50vw" alt="Plaque constructeur en métal gravée et découpée, réalisation PIM Industrie" width="1213" height="925" /><Img k="i2" className="photo" src="/img/facades-et-plaques-metal-usage-machines-outils-piece.webp" srcSet="/img/facades-et-plaques-metal-usage-machines-outils-piece-800.webp 800w, /img/facades-et-plaques-metal-usage-machines-outils-piece.webp 874w" sizes="(max-width: 900px) 100vw, 50vw" alt="Plaque constructeur pour machine-outil, PIM Industrie" loading="lazy" style={{ marginTop: "24px" }} width="874" height="666" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain tight">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t26">Marquage</T></p>
              <h2><T k="t27">Trois façons de marquer le métal.</T></h2>
            </div>
            <div>
              <p className="copy"><strong><T k="t28">Sérigraphie.</T></strong>{" "}<T k="t29">Quatre lignes feuille à feuille impriment le métal. Teintes Pantone, RAL ou NCS mesurées au spectromètre, encres couleur ou mates : une couche épaisse, qui tient dans le temps.</T></p>
              <p className="copy"><strong><T k="t30">Gravure laser.</T></strong>{" "}<T k="t31">Nos lasers SEI et Eurolaser gravent textes, formes et logos de façon définitive, sur aluminium, inox ou laiton. Voir la</T>{" "}<Lien k="l7" className="link" href="/pages/savoir-faire/gravure-aluminium"><T k="t32">gravure sur aluminium</T></Lien><T k="t33">. Une gravure chimique est aussi possible sur le métal, selon la pièce.</T></p>
              <p className="copy"><strong><T k="t34">Embossage.</T></strong>{" "}<T k="t35">Un relief jusqu’à 1 mm met le marquage en volume.</T></p>
              <p className="copy"><T k="t36">La plaque est ensuite découpée à la forme, au laser avec une tolérance inférieure à ± 0,3 mm ou sous presse pour les séries, puis fixée par adhésif ou par perçage.</T></p>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight">
          <div className="wrap">
            <div className="part">
              <div>
                <p className="k" style={{ marginBottom: "6px" }}><T k="t37">Particuliers</T></p>
                <p className="part-t"><T k="t38">Vous êtes un particulier ? Nous étudions aussi les demandes à l’unité, au cas par cas.</T></p>
                <p className="copy" style={{ margin: "6px 0 0" }}><T k="t39">Une plaque gravée, une étiquette personnalisée : décrivez simplement votre idée, le champ Société est facultatif.</T></p>
              </div>
              <Lien k="l8" className="btn" href="/pages/contact/contact#particulier"><T k="t40">Nous contacter</T></Lien>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t41">Spécifications</T></p>
              <h2><T k="t42">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t43">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t44">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l9" className="link" href="/pages/ressources/glossaire"><T k="t45">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l10" className="btn" href="/pages/contact/contact"><T k="t47">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t48">Matériaux</T></th><td><T k="t49">Aluminium, inox ou laiton, plusieurs finitions</T></td></tr>
                <tr><th scope="row"><T k="t50">Marquage</T></th><td><T k="t51">Sérigraphie, gravure laser, gravure chimique selon la pièce</T></td></tr>
                <tr><th scope="row"><T k="t52">Relief</T></th><td><T k="t53">Embossage jusqu’à 1 mm</T></td></tr>
                <tr><th scope="row"><T k="t54">Découpe</T></th><td><T k="t55">Laser (tolérance inférieure à ± 0,3 mm) ou presse</T></td></tr>
                <tr><th scope="row"><T k="t56">Fixation</T></th><td><T k="t57">Adhésif ou perçage</T></td></tr>
                <tr><th scope="row"><T k="t58">Usages</T></th><td><T k="t59">Plaque constructeur, d’identification, de conformité, de tare, d’outillage, de certification</T></td></tr>
                <tr><th scope="row"><T k="t60">Séries</T></th><td><T k="t61">De l’unité à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t62">Quantité minimale</T></th><td><T k="t63">Sur devis</T></td></tr>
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
                <p className="k"><T k="t64">Questions fréquentes</T></p>
                <h2><T k="t65">La plaque constructeur, en pratique.</T></h2>
              </div>
              <p className="copy"><T k="t66">Les réponses aux questions qu’on nous pose le plus. Réponse à votre demande de devis sous 48 h ouvrées.</T></p>
            </div>
            <div className="acc">
              <details>
                <summary><T k="t67">Quel métal choisir pour une plaque constructeur ?</T></summary>
                <div className="in solo">
                  <p><T k="t68">Aluminium, inox ou laiton, selon l’environnement de la machine, l’aspect voulu et le mode de fixation. Nous vous conseillons avant le devis.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t69">Gravure ou sérigraphie ?</T></summary>
                <div className="in solo">
                  <p><T k="t70">La gravure laser marque de façon définitive ; la sérigraphie apporte la couleur. Les deux se combinent, et l’embossage ajoute du relief. Le choix se fait selon l’usage et la durée de vie attendue.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t71">Pouvez-vous faire une plaque de conformité CE ?</T></summary>
                <div className="in solo">
                  <p><T k="t72">Oui : plaque de conformité électrique ou de certification (type CE). Le contenu réglementaire est fourni par le fabricant de la machine ; nous assurons la mise en page et la fabrication.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t73">Comment la plaque est-elle fixée ?</T></summary>
                <div className="in solo">
                  <p><T k="t74">Par adhésif au dos ou par perçage, selon le support et les contraintes.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t75">Faites-vous des plaques à l’unité ?</T></summary>
                <div className="in solo">
                  <p><T k="t76">Oui, nous étudions les demandes à l’unité au cas par cas, y compris pour les particuliers. Les séries vont jusqu’à la grande série.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t77">Pouvez-vous ajouter un numéro de série ou un QR code ?</T></summary>
                <div className="in solo">
                  <p><T k="t78">C’est un point à étudier ensemble : précisez-le dans votre demande de devis, avec vos quantités et la durée de vie attendue, et nous vous orienterons selon votre cahier des charges.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t79">Que faut-il envoyer pour un devis ?</T></summary>
                <div className="in solo">
                  <p><T k="t80">Les dimensions, le texte et les logos (PDF, DXF, DWG, AI, JPG ou PNG), le métal souhaité, la fixation et les quantités. Nous répondons sous 48 h ouvrées.</T></p>
                </div>
              </details>
            </div>
          </div>
        </section>
        </Bloc>
        <UsagesProduit route={ROUTE} items={[
          { id: "usage-machines", texte: "Plaque constructeur, d’outillage ou de conformité : l’identité de la machine.", img: { src: "/img/facades-et-plaques-metal-usage-machines-outils.webp", srcSet: "/img/facades-et-plaques-metal-usage-machines-outils-800.webp 800w, /img/facades-et-plaques-metal-usage-machines-outils.webp 1152w", width: 1152, height: 864, alt: "Plaque constructeur, usage Machines-outils" } },
          { id: "usage-transports", texte: "La plaque d’identification complète la traçabilité de l’équipement.", img: { src: "/img/facades-et-plaques-metal-usage-transports.webp", srcSet: "/img/facades-et-plaques-metal-usage-transports-800.webp 800w, /img/facades-et-plaques-metal-usage-transports.webp 1152w", width: 1152, height: 864, alt: "Plaque constructeur, usage Transports" } },
          { id: "usage-automobile", texte: "Plaque métal pour identifier un organe ou un équipement.", img: { src: "/img/facades-et-plaques-metal-usage-automobile.webp", srcSet: "/img/facades-et-plaques-metal-usage-automobile-800.webp 800w, /img/facades-et-plaques-metal-usage-automobile.webp 1152w", width: 1152, height: 864, alt: "Plaque constructeur, usage Automobile" } },
          { id: "usage-aeronautique", texte: "Façade ou insert métal pour identifier un équipement exposé.", img: { src: "/img/facades-et-plaques-metal-usage-aeronautique-et-defense.webp", srcSet: "/img/facades-et-plaques-metal-usage-aeronautique-et-defense-800.webp 800w, /img/facades-et-plaques-metal-usage-aeronautique-et-defense.webp 1152w", width: 1152, height: 864, alt: "Plaque constructeur, usage Aéronautique et défense" } },
        ]} />
        <Bloc id="b8">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t81">Pour aller plus loin</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l11" href="/pages/industrie/facade-metal"><T k="t82">Façades et plaques métal</T></Lien><Lien k="l12" href="/pages/savoir-faire/gravure-aluminium"><T k="t83">Gravure sur aluminium</T></Lien><Lien k="l13" href="/pages/industrie/face-avant-plastique"><T k="t84">Faces avant plastique</T></Lien><Lien k="l14" href="/pages/industrie/domaines/domaine-machines-outils"><T k="t85">Machines-outils</T></Lien><Lien k="l15" href="/pages/industrie/domaines/domaine-transports"><T k="t86">Transports</T></Lien><Lien k="l16" href="/pages/entreprise/prestations"><T k="t87">Nos prestations</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t88">Votre projet</T></p>
          <h2><T k="t89">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t90">Parlons de votre pièce, même si le procédé n’est pas encore choisi. Le premier échange ne vous engage à rien.</T></p>
          <div className="actions">{" "}<Lien k="l17" className="btn white" href="/pages/contact/contact"><T k="t91">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
