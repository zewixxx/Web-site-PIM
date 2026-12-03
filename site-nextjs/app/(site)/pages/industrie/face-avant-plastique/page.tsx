import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import ServicesProduit from "@/components/ServicesProduit";
import VoletsDomaines from "@/components/VoletsDomaines";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/industrie/face-avant-plastique";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Face avant plastique sur mesure | PIM Industrie",
  },
  description: "Face avant plastique sur mesure (insert plastique) : décor sérigraphié polyester ou polycarbonate, fenêtres, reliefs et adhésif. Fabrication PIM en Alsace.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
    languages: {
      fr: "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
      "x-default": "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
    },
  },
  openGraph: {
    title: "Face avant plastique sur mesure | PIM Industrie",
    description: "Face avant plastique sur mesure (insert plastique) : décor sérigraphié polyester ou polycarbonate, fenêtres, reliefs et adhésif. Fabrication PIM en Alsace.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/dsc_0628.jpg",
        width: 1600,
        height: 1600,
        alt: "La face avant plastique – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Face avant plastique sur mesure | PIM Industrie",
    description: "Face avant plastique sur mesure (insert plastique) : décor sérigraphié polyester ou polycarbonate, fenêtres, reliefs et adhésif. Fabrication PIM en Alsace.",
    images: ["https://www.pim-industrie.com/img/dsc_0628.jpg"],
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
      "@id": "https://www.pim-industrie.com/pages/industrie/face-avant-plastique#page",
      url: "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
      name: "Face avant plastique sur mesure | PIM Industrie",
      description: "Face avant plastique sur mesure (insert plastique) : décor sérigraphié polyester ou polycarbonate, fenêtres, reliefs et adhésif. Fabrication PIM en Alsace.",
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
          name: "Faces avant plastique",
          item: "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
        },
      ],
    },
    {
      "@type": "Service",
      name: "La face avant plastique",
      description: "Face avant plastique sur mesure (insert plastique) : décor sérigraphié polyester ou polycarbonate, fenêtres, reliefs et adhésif. Fabrication PIM en Alsace.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/industrie/face-avant-plastique",
      serviceType: "La face avant plastique",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><Lien k="l2" href="/pages/industrie/industrie"><T k="t3">Industrie</T></Lien><span>/</span><T k="t5">Faces avant plastique</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t6">Industrie · Interfaces</T></p>
                <h1><T k="t7">La face avant plastique</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t8">Le décor qui habille, informe et protège votre produit. On l’appelle aussi insert plastique.</T></p>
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
                <p className="copy"><T k="t11">Un film polyester ou polycarbonate (</T><Lien k="l4" className="link" href="/pages/industrie/lexan"><T k="t12">Lexan®</T></Lien><T k="t13">) est sérigraphié, puis découpé à la forme. Un adhésif au dos permet de le poser sur tout support.</T></p>
                <p className="copy"><T k="t14">Dès 150 µm d’épaisseur, il peut recevoir des reliefs (cloquage, guide-doigt) et des fenêtres pour un afficheur ou des voyants.</T></p>
              </div>
              <div style={{ marginTop: "36px" }}>
                <p className="k"><T k="t15">Pourquoi le choisir</T></p>
                <p className="copy"><T k="t16">Elle donne au produit son identité, porte les informations utiles et protège le support.</T></p>
                <p className="copy"><T k="t17">Elle reste simple à poser sur votre ligne de montage.</T></p>
              </div>
            </div>
            <div><Img k="i1" className="photo tall" src="/img/creations/IMG_1663-facade-de-commande-esthetique.webp" srcSet="/img/creations/IMG_1663-facade-de-commande-esthetique-800.webp 800w, /img/creations/IMG_1663-facade-de-commande-esthetique.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Face avant plastique de commande, PIM Industrie" width="1448" height="1086" /><Img k="i2" className="photo" src="/img/creations/IMG_1664-facade-de-commande-efoy.webp" srcSet="/img/creations/IMG_1664-facade-de-commande-efoy-800.webp 800w, /img/creations/IMG_1664-facade-de-commande-efoy.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Façade de commande EFOY, PIM Industrie" loading="lazy" width="1448" height="1086" /><Img k="i7" className="photo" src="/img/creations/IMG_1666-boitier-alerte-cmt-sncf-reseau.webp" srcSet="/img/creations/IMG_1666-boitier-alerte-cmt-sncf-reseau-800.webp 800w, /img/creations/IMG_1666-boitier-alerte-cmt-sncf-reseau.webp 1448w" sizes="(max-width: 900px) 100vw, 50vw" alt="Face avant du boîtier d’alerte SNCF Réseau, PIM Industrie" loading="lazy" width="1448" height="1086" /><Img k="i8" className="photo" src="/img/creations/IMG_1676-pupitre-modicon-magelis.webp" srcSet="/img/creations/IMG_1676-pupitre-modicon-magelis-800.webp 800w, /img/creations/IMG_1676-pupitre-modicon-magelis.webp 1086w" sizes="(max-width: 900px) 100vw, 50vw" alt="Pupitre Modicon Magelis, façade plastique PIM Industrie" loading="lazy" width="1086" height="1448" /></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band tight" id="specifications">
          <div className="wrap split start">
            <div>
              <p className="k"><T k="t18">Spécifications</T></p>
              <h2><T k="t19">En bref</T></h2>
              <p className="copy" style={{ marginTop: "16px" }}><T k="t20">Quantités et délais sont précisés au devis, selon la pièce et la série.</T></p>
              <p className="note"><T k="t21">Fichiers acceptés avec la demande : PDF, DXF, DWG, AI, JPG ou PNG. Un mot technique vous échappe ?</T>{" "}<Lien k="l5" className="link" href="/pages/ressources/glossaire"><T k="t22">Le glossaire</T></Lien>.</p>
              <div className="actions"><Lien k="l6" className="btn" href="/pages/contact/contact"><T k="t24">Nous contacter</T></Lien></div>
            </div>
            <table className="spec">
              <tbody>
                <tr><th scope="row"><T k="t25">Matériaux</T></th><td><T k="t26">Polyester ou polycarbonate sérigraphié</T></td></tr>
                <tr><th scope="row"><T k="t27">Épaisseur</T></th><td><T k="t28">À partir de 150 µm</T></td></tr>
                <tr><th scope="row"><T k="t29">Fixation</T></th><td><T k="t30">Adhésif au dos</T></td></tr>
                <tr><th scope="row"><T k="t31">Options</T></th><td><T k="t32">Reliefs (cloquage, guide-doigt) et fenêtres</T></td></tr>
                <tr><th scope="row"><T k="t33">Séries</T></th><td><T k="t34">De la petite à la grande série</T></td></tr>
                <tr><th scope="row"><T k="t35">Quantité minimale</T></th><td><T k="t36">Sur devis</T></td></tr>
                <tr><th scope="row"><T k="t37">Délai de prototype</T></th><td><T k="t38">Sur devis</T></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain tight" id="usages">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t39">Selon votre domaine</T></p>
                <h2><T k="t40">Ce produit chez vous.</T></h2>
              </div>
              <p className="copy"><T k="t41">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</T></p>
            </div>
            <div className="acc">
              <details id="usage-medical">
                <summary><T k="t42">Médical</T></summary>
                <div className="in">
                  <Img k="i3" src="/img/faces-avant-plastique-usage-medical.webp" srcSet="/img/faces-avant-plastique-usage-medical-800.webp 800w, /img/faces-avant-plastique-usage-medical.webp 1280w" sizes="(max-width: 900px) 480px, 300px" alt="Faces avant plastique, usage Médical" loading="lazy" width="1280" height="720" />
                  <p><T k="t43">La face avant ferme l’appareil, porte le décor et laisse passer affichage et commandes.</T>{" "}<Lien k="l7" className="link" href="/pages/industrie/domaines/domaine-medical"><T k="t44">Le domaine médical</T></Lien></p>
                </div>
              </details>
              <details id="usage-automobile">
                <summary><T k="t45">Automobile</T></summary>
                <div className="in">
                  <Img k="i4" src="/img/face-avant-plastique-engin-de-chantier.webp" srcSet="/img/face-avant-plastique-engin-de-chantier-800.webp 800w, /img/face-avant-plastique-engin-de-chantier.webp 1600w" sizes="(max-width: 900px) 480px, 300px" alt="Face avant plastique découpée pour la commande d’un engin de chantier, réalisation PIM Industrie" loading="lazy" width="1600" height="1200" />
                  <p><T k="t46">Habillage plastique d’une commande : forme, couleur et marquage sur mesure.</T>{" "}<Lien k="l8" className="link" href="/pages/industrie/domaines/domaine-automobile"><T k="t47">Le domaine automobile</T></Lien></p>
                </div>
              </details>
              <details id="usage-automatisation">
                <summary><T k="t48">Automatisation</T></summary>
                <div className="in">
                  <Img k="i5" src="/img/faces-avant-plastique-usage-automatisation.webp" srcSet="/img/faces-avant-plastique-usage-automatisation-800.webp 800w, /img/faces-avant-plastique-usage-automatisation.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Faces avant plastique, usage Automatisation" loading="lazy" width="1152" height="864" />
                  <p><T k="t49">La face avant du pupitre aligne touches, voyants et fenêtre d’afficheur.</T>{" "}<Lien k="l9" className="link" href="/pages/industrie/domaines/domaine-automatisation"><T k="t50">Le domaine automatisation</T></Lien></p>
                </div>
              </details>
              <details id="usage-transports">
                <summary><T k="t51">Transports</T></summary>
                <div className="in">
                  <Img k="i6" src="/img/faces-avant-plastique-usage-transports.webp" srcSet="/img/faces-avant-plastique-usage-transports-800.webp 800w, /img/faces-avant-plastique-usage-transports.webp 1152w" sizes="(max-width: 900px) 480px, 300px" alt="Faces avant plastique, usage Transports" loading="lazy" width="1152" height="864" />
                  <p><T k="t52">Une face avant résistante, avec le marquage utile à l’opérateur.</T>{" "}<Lien k="l10" className="link" href="/pages/industrie/domaines/domaine-transports"><T k="t53">Le domaine transports</T></Lien></p>
                </div>
              </details>
              <VoletsDomaines route={ROUTE} />
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain tight">
          <div className="wrap">
            <p className="k"><T k="t54">Dans la même gamme</T></p>
            <div className="pills" style={{ marginTop: "8px" }}><Lien k="l11" href="/pages/luxe/etiquette-plastique"><T k="t55">Étiquette plastique</T></Lien><Lien k="l12" href="/pages/industrie/claviers/clavier-plat"><T k="t56">Clavier plat</T></Lien><Lien k="l13" href="/pages/industrie/facade-metal"><T k="t57">Façades et plaques métal</T></Lien><Lien k="l14" href="/pages/industrie/lexan"><T k="t58">Le Lexan® (polycarbonate)</T></Lien><Lien k="l15" href="/pages/industrie/plaque-constructeur"><T k="t59">Plaque constructeur</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
            <ServicesProduit route={ROUTE} />
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t60">Votre projet</T></p>
          <h2><T k="t61">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t62">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l16" className="btn white" href="/pages/contact/contact"><T k="t63">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
