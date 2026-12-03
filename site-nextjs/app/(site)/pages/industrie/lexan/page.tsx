import type { Metadata } from "next";
import Header from "@/components/Header";
import UsagesProduit from "@/components/UsagesProduit";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/lexan";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Lexan® : claviers, faces avant et étiquettes | PIM Industrie",
  },
  description: "Lexan® (polycarbonate) sérigraphié et découpé sur mesure : claviers Lexan, claviers à membrane, faces avant et étiquettes. Fabricant en Alsace depuis 1961.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/lexan",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/lexan",
      "x-default": "https://www.pim-industrie.com/pages/industrie/lexan",
    },
  },
  openGraph: {
    title: "Lexan® : claviers, faces avant et étiquettes | PIM Industrie",
    description: "Lexan® (polycarbonate) sérigraphié et découpé sur mesure : claviers Lexan, claviers à membrane, faces avant et étiquettes. Fabricant en Alsace depuis 1961.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/lexan",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/clavier_plat_relegendable.jpg",
        width: 1600,
        height: 898,
        alt: "Le Lexan®, pour vos claviers et faces avant – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lexan® : claviers, faces avant et étiquettes | PIM Industrie",
    description: "Lexan® (polycarbonate) sérigraphié et découpé sur mesure : claviers Lexan, claviers à membrane, faces avant et étiquettes. Fabricant en Alsace depuis 1961.",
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
      "@id": "https://www.pim-industrie.com/pages/industrie/lexan#page",
      url: "https://www.pim-industrie.com/pages/industrie/lexan",
      name: "Lexan® : claviers, faces avant et étiquettes | PIM Industrie",
      description: "Lexan® (polycarbonate) sérigraphié et découpé sur mesure : claviers Lexan, claviers à membrane, faces avant et étiquettes. Fabricant en Alsace depuis 1961.",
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
      primaryImageOfPage: "https://www.pim-industrie.com/img/clavier_plat_relegendable.jpg",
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
          name: "Lexan®",
          item: "https://www.pim-industrie.com/pages/industrie/lexan",
        },
      ],
    },
    {
      "@type": "Service",
      name: "Le Lexan®, pour vos claviers et faces avant",
      serviceType: "Transformation du Lexan® (polycarbonate)",
      description: "Lexan® (polycarbonate) sérigraphié et découpé sur mesure : claviers Lexan, claviers à membrane, faces avant et étiquettes. Fabricant en Alsace depuis 1961.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/lexan",
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.pim-industrie.com/pages/industrie/lexan#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "Qu’est-ce qu’un clavier Lexan ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "C’est le nom courant du clavier plat : un clavier à membrane dont la face décor est en polycarbonate (Lexan®). Fin et résistant, il s’adapte à presque tous les supports.",
          },
        },
        {
          "@type": "Question",
          name: "Fabriquez-vous des faces avant en Lexan® sur mesure ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui. Le film est sérigraphié, découpé à la forme et adhésivé au dos, avec fenêtres et reliefs si besoin. Forme, couleurs et marquage sont définis avec vous.",
          },
        },
        {
          "@type": "Question",
          name: "Quelle épaisseur pour un clavier en Lexan® ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nos claviers à membrane partent de 0,5 mm d’épaisseur ; une face avant seule peut partir de 150 µm. L’épaisseur finale dépend des couches et des options choisies.",
          },
        },
        {
          "@type": "Question",
          name: "Le clavier est-il étanche ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui, tous nos claviers à membrane sont conçus étanches, IP65 en standard. Voir le clavier étanche.",
          },
        },
        {
          "@type": "Question",
          name: "Faites-vous des prototypes et des petites séries ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui. Nous faisons un prototype, nous l’ajustons avec vous sur votre équipement, puis nous lançons la série, petite ou grande.",
          },
        },
        {
          "@type": "Question",
          name: "Que faut-il envoyer pour un devis ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Un plan ou un croquis coté (PDF, DXF, DWG, AI, JPG ou PNG), les quantités et l’usage prévu. Nous répondons sous 48 h ouvrées.",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Lexan®</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Industrie · Matières</T></p>
                <h1><T k="t7">Le Lexan®, pour vos claviers et faces avant</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Fabrication de clavier Lexan® : le Lexan® est un film en polycarbonate. Chez PIM, il devient face décor de clavier à membrane, face avant plastique ou étiquette, sérigraphié et découpé sur mesure à Marckolsheim.</T></p>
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
                <p className="copy"><T k="t11">Lexan® est une marque de film en polycarbonate. Dans l’industrie, le mot est passé dans le langage courant : on parle de « clavier Lexan » pour un</T>{" "}<Lien k="l4" className="link" href="/pages/industrie/claviers/clavier-plat"><T k="t12">clavier plat</T></Lien><T k="t13">, ou de « Lexan » pour la face décor sérigraphiée d’un appareil.</T></p>
                <p className="copy"><T k="t14">Le polycarbonate fait partie de nos matières de base, avec le polyester. Nos premières sérigraphies sur polyester datent de 1972, nos premiers claviers à membrane plats de 1980.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Ce que nous en faisons</T></p>
                <p className="copy"><strong><T k="t16">La face décor des claviers à membrane.</T></strong>{" "}<T k="t17">Sur un</T>{" "}<Lien k="l5" className="link" href="/pages/industrie/claviers/clavier-membrane"><T k="t18">clavier à membrane</T></Lien><T k="t19">, le film du dessus porte le décor, les symboles et les fenêtres. Il est en polycarbonate (Lexan®) ou en polyester, à partir de 0,5 mm d’épaisseur pour le clavier complet, étanche IP65 en standard.</T></p>
                <p className="copy"><strong><T k="t20">Les faces avant plastique.</T></strong>{" "}<T k="t21">Une</T>{" "}<Lien k="l6" className="link" href="/pages/industrie/face-avant-plastique"><T k="t22">face avant</T></Lien>{" "}<T k="t23">en polycarbonate est sérigraphiée, découpée à la forme et adhésivée au dos. Dès 150 µm, elle reçoit des reliefs (cloquage, guide-doigt) et des fenêtres pour un afficheur ou des voyants.</T></p>
                <p className="copy"><strong><T k="t24">Les étiquettes et les circuits.</T></strong>{" "}<T k="t25">Le polycarbonate sert aussi de support aux</T>{" "}<Lien k="l7" className="link" href="/pages/luxe/etiquette-plastique"><T k="t26">étiquettes plastique</T></Lien>{" "}<T k="t27">et, avec une encre argent, aux</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/circuit-souple"><T k="t28">circuits souples</T></Lien>{" "}<T k="t29">et à l’</T><Lien k="l9" className="link" href="/pages/industrie/electronique-imprimee"><T k="t30">électronique imprimée</T></Lien>.</p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t32">Lexan® ou polyester ?</T></p>
                <p className="copy"><T k="t33">Les deux films se sérigraphient et se découpent dans notre atelier. Le choix se fait selon votre cahier des charges : aspect et tenue de la façade, sollicitation des touches, produits de nettoyage, températures d’usage ou exposition à l’extérieur.</T></p>
                <p className="copy"><T k="t34">Nous faisons ce choix avec vous dès l’étape de conseil, puis nous le validons sur un prototype avant de lancer la série. Si le procédé n’est pas encore choisi, c’est justement le bon moment pour nous appeler.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/clavier-plat-realisation-pim-industrie.webp" srcSet="/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Clavier Lexan (clavier plat) sérigraphié, réalisation PIM Industrie" width="1600" height="898" /><Img k="i2" className="photo" src="/img/faces-avant-plastique-fabrication-pim-industrie.webp" srcSet="/img/faces-avant-plastique-fabrication-pim-industrie-800.webp 800w, /img/faces-avant-plastique-fabrication-pim-industrie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Face avant en polycarbonate sérigraphiée et découpée, PIM Industrie" loading="lazy" style={{ marginTop: "24px" }} width="1600" height="1600" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain tight">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t35">Comment nous le travaillons</T></p>
              <h2><T k="t36">Du film au décor fini.</T></h2>
            </div>
            <div>
              <p className="copy"><strong><T k="t37">Sérigraphie.</T></strong>{" "}<T k="t38">Les couleurs Pantone, RAL ou NCS sont mesurées au spectromètre, et les écrans sont faits sur place, sur notre CTS. La sérigraphie dépose une couche d’encre épaisse, qui tient dans le temps. Pour quelques pièces ou un décor à tester, l’</T><Lien k="l10" className="link" href="/pages/savoir-faire/impression-numerique"><T k="t39">impression numérique</T></Lien>{" "}<T k="t40">prend le relais.</T></p>
              <p className="copy"><strong><T k="t41">Découpe.</T></strong>{" "}<T k="t42">Nos lasers découpent le plastique avec une tolérance inférieure à ± 0,3 mm ; pour les séries, presses et outils prennent le relais.</T></p>
              <p className="copy"><strong><T k="t43">Relief et assemblage.</T></strong>{" "}<T k="t44">Gaufrage à chaud ou à froid, adhésifs, assemblage des couches du clavier, pose de LED ou de composants CMS.</T></p>
              <p className="copy"><strong><T k="t45">Contrôle.</T></strong>{" "}<T k="t46">Chaque clavier est testé électriquement puis contrôlé visuellement avant expédition, dans le cadre d’un système qualité certifié ISO 9001.</T>{" "}<Lien k="l11" className="link" href="/pages/entreprise/prestations"><T k="t47">Voir nos prestations</T></Lien>.</p>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t49">Spécifications</T></p>
              <h2><T k="t50">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t51">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t52">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l12" className="link" href="/pages/ressources/glossaire"><T k="t53">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l13" className="btn" href="/pages/contact/contact"><T k="t55">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t56">Matière</T></th><td><T k="t57">Film polycarbonate (Lexan®) ; polyester en alternative</T></td></tr>
                <tr><th scope="row"><T k="t58">Produits</T></th><td><T k="t59">Face décor de clavier, face avant, étiquette, circuit souple</T></td></tr>
                <tr><th scope="row"><T k="t60">Épaisseur</T></th><td><T k="t61">Face avant dès 150 µm ; clavier à membrane dès 0,5 mm</T></td></tr>
                <tr><th scope="row"><T k="t62">Impression</T></th><td><T k="t63">Sérigraphie (Pantone, RAL, NCS) ou impression numérique</T></td></tr>
                <tr><th scope="row"><T k="t64">Découpe</T></th><td><T k="t65">Laser, tolérance inférieure à ± 0,3 mm ; presses pour les séries</T></td></tr>
                <tr><th scope="row"><T k="t66">Options</T></th><td><T k="t67">Fenêtres, reliefs, guide-doigt, adhésif au dos</T></td></tr>
                <tr><th scope="row"><T k="t68">Séries</T></th><td><T k="t69">Prototype, puis petite ou grande série</T></td></tr>
                <tr><th scope="row"><T k="t70">Quantité minimale</T></th><td><T k="t71">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain tight" id="faq">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t72">Questions fréquentes</T></p>
                <h2><T k="t73">Le Lexan®, en pratique.</T></h2>
              </div>
              <p className="copy"><T k="t74">Les réponses aux questions qu’on nous pose le plus. Réponse à votre demande de devis sous 48 h ouvrées.</T></p>
            </div>
            <div className="acc">
              <details>
                <summary><T k="t75">Qu’est-ce qu’un clavier Lexan ?</T></summary>
                <div className="in solo">
                  <p><T k="t76">C’est le nom courant du</T>{" "}<Lien k="l14" className="link" href="/pages/industrie/claviers/clavier-plat"><T k="t77">clavier plat</T></Lien>{" "}<T k="t78">: un clavier à membrane dont la face décor est en polycarbonate (Lexan®). Fin et résistant, il s’adapte à presque tous les supports.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t79">Fabriquez-vous des faces avant en Lexan® sur mesure ?</T></summary>
                <div className="in solo">
                  <p><T k="t80">Oui. Le film est sérigraphié, découpé à la forme et adhésivé au dos, avec fenêtres et reliefs si besoin. Forme, couleurs et marquage sont définis avec vous.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t81">Quelle épaisseur pour un clavier en Lexan® ?</T></summary>
                <div className="in solo">
                  <p><T k="t82">Nos claviers à membrane partent de 0,5 mm d’épaisseur ; une face avant seule peut partir de 150 µm. L’épaisseur finale dépend des couches et des options choisies.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t83">Le clavier est-il étanche ?</T></summary>
                <div className="in solo">
                  <p><T k="t84">Oui, tous nos claviers à membrane sont conçus étanches, IP65 en standard. Voir le</T>{" "}<Lien k="l15" className="link" href="/pages/industrie/claviers/clavier-etanche"><T k="t85">clavier étanche</T></Lien>.</p>
                </div>
              </details>
              <details>
                <summary><T k="t87">Faites-vous des prototypes et des petites séries ?</T></summary>
                <div className="in solo">
                  <p><T k="t88">Oui. Nous faisons un prototype, nous l’ajustons avec vous sur votre équipement, puis nous lançons la série, petite ou grande.</T></p>
                </div>
              </details>
              <details>
                <summary><T k="t89">Que faut-il envoyer pour un devis ?</T></summary>
                <div className="in solo">
                  <p><T k="t90">Un plan ou un croquis coté (PDF, DXF, DWG, AI, JPG ou PNG), les quantités et l’usage prévu. Nous répondons sous 48 h ouvrées.</T></p>
                </div>
              </details>
            </div>
          </div>
        </section>
        </Bloc>
        <UsagesProduit route={ROUTE} items={[
          { id: "usage-medical", texte: "Le Lexan® forme une face lisse, résistante et simple à désinfecter.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Lexan, usage Médical" } },
          { id: "usage-automatisation", texte: "Il porte le décor du pupitre tout en restant fin et résistant aux rayures.", img: { src: "/img/faces-avant-plastique-fabrication-pim-industrie.webp", srcSet: "/img/faces-avant-plastique-fabrication-pim-industrie-800.webp 800w, /img/faces-avant-plastique-fabrication-pim-industrie.webp 1600w", width: 1600, height: 1600, alt: "Lexan, usage Automatisation" } },
          { id: "usage-machines", texte: "La face polycarbonate protège la commande de l’huile et des chocs.", img: { src: "/img/clavier-plat-realisation-pim-industrie.webp", srcSet: "/img/clavier-plat-realisation-pim-industrie-800.webp 800w, /img/clavier-plat-realisation-pim-industrie.webp 1600w", width: 1600, height: 898, alt: "Lexan, usage Machines-outils" } },
          { id: "usage-nautique", texte: "Le film résiste à l’humidité et aux UV sur un poste exposé.", img: { src: "/img/faces-avant-plastique-fabrication-pim-industrie.webp", srcSet: "/img/faces-avant-plastique-fabrication-pim-industrie-800.webp 800w, /img/faces-avant-plastique-fabrication-pim-industrie.webp 1600w", width: 1600, height: 1600, alt: "Lexan, usage Nautique" } },
        ]} />
        <Bloc id="b7">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t91">Pour aller plus loin</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l16" href="/pages/industrie/claviers/clavier-membrane"><T k="t92">Claviers à membrane</T></Lien><Lien k="l17" href="/pages/industrie/claviers/clavier-plat"><T k="t93">Clavier plat (clavier Lexan)</T></Lien><Lien k="l18" href="/pages/industrie/face-avant-plastique"><T k="t94">Faces avant plastique</T></Lien><Lien k="l19" href="/pages/luxe/etiquette-plastique"><T k="t95">Étiquette plastique</T></Lien><Lien k="l20" href="/pages/industrie/circuit-souple"><T k="t96">Circuits souples</T></Lien><Lien k="l21" href="/pages/ressources/guide-clavier-membrane"><T k="t97">Guide : choisir son clavier</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t98">Votre projet</T></p>
          <h2><T k="t99">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t100">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l22" className="btn white" href="/pages/contact/contact"><T k="t101">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
