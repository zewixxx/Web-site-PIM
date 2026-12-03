import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/ressources/glossaire";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Glossaire du clavier à membrane | PIM Industrie",
  },
  description: "IP65, coupelle, limande, Lexan, dômage, sérigraphie : les termes du clavier à membrane et de l’impression industrielle, expliqués simplement.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/ressources/glossaire",
    languages: {
      fr: "https://www.pim-industrie.com/pages/ressources/glossaire",
      "x-default": "https://www.pim-industrie.com/pages/ressources/glossaire",
    },
  },
  openGraph: {
    title: "Glossaire du clavier à membrane | PIM Industrie",
    description: "IP65, coupelle, limande, Lexan, dômage, sérigraphie : les termes du clavier à membrane et de l’impression industrielle, expliqués simplement.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/ressources/glossaire",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "Les mots du métier – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Glossaire du clavier à membrane | PIM Industrie",
    description: "IP65, coupelle, limande, Lexan, dômage, sérigraphie : les termes du clavier à membrane et de l’impression industrielle, expliqués simplement.",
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
      "@id": "https://www.pim-industrie.com/pages/ressources/glossaire#page",
      url: "https://www.pim-industrie.com/pages/ressources/glossaire",
      name: "Glossaire du clavier à membrane | PIM Industrie",
      description: "IP65, coupelle, limande, Lexan, dômage, sérigraphie : les termes du clavier à membrane et de l’impression industrielle, expliqués simplement.",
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
          name: "Glossaire",
          item: "https://www.pim-industrie.com/pages/ressources/glossaire",
        },
      ],
    },
    {
      "@type": "DefinedTermSet",
      "@id": "https://www.pim-industrie.com/pages/ressources/glossaire#glossaire",
      name: "Glossaire PIM Industrie",
      hasDefinedTerm: [
        {
          "@type": "DefinedTerm",
          name: "Afficheur 7 segments",
          description: "Sept segments lumineux, chacun relié à une LED, pour former des chiffres, des lettres et des caractères simples.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-afficheur-7-segments",
        },
        {
          "@type": "DefinedTerm",
          name: "Clavier à membrane",
          description: "Assemblage de films (polyester ou polycarbonate) et d’adhésifs, relié à l’équipement par une limande.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
        },
        {
          "@type": "DefinedTerm",
          name: "CMS",
          description: "Composant monté en surface, posé par robot sur le circuit du clavier.",
          url: "https://www.pim-industrie.com/pages/industrie/electronique-imprimee",
        },
        {
          "@type": "DefinedTerm",
          name: "Coupelle",
          description: "Petit dôme métallique placé sous la touche : il donne le clic et confirme l’appui.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-coupelles",
        },
        {
          "@type": "DefinedTerm",
          name: "Dômage",
          description: "Résine transparente déposée sur une étiquette pour lui donner du volume. Aussi appelé doming ou étiquette 3D.",
          url: "https://www.pim-industrie.com/pages/luxe/domage-resine",
        },
        {
          "@type": "DefinedTerm",
          name: "Électroluminescence",
          description: "Lampe imprimée qui produit une lumière froide et uniforme, intégrée au clavier.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-electroluminescent",
        },
        {
          "@type": "DefinedTerm",
          name: "Encre conductrice",
          description: "Encre chargée (souvent en argent) qui conduit le courant : elle forme les pistes des circuits souples.",
          url: "https://www.pim-industrie.com/pages/industrie/circuit-souple",
        },
        {
          "@type": "DefinedTerm",
          name: "Gaufrage",
          description: "Mise en relief des touches ou du décor par une presse, à chaud ou à froid.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-gaufre",
        },
        {
          "@type": "DefinedTerm",
          name: "IP65",
          description: "Indice de protection : étanche à la poussière et protégé contre les jets d’eau venant de toutes les directions.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-etanche",
        },
        {
          "@type": "DefinedTerm",
          name: "Lexan®",
          description: "Marque de film en polycarbonate, utilisé comme face décor. Le clavier plat est aussi appelé clavier Lexan.",
          url: "https://www.pim-industrie.com/pages/industrie/lexan",
        },
        {
          "@type": "DefinedTerm",
          name: "Limande",
          description: "Languette souple qui relie le clavier ou le circuit à l’équipement électronique.",
          url: "https://www.pim-industrie.com/pages/industrie/claviers/clavier-membrane",
        },
        {
          "@type": "DefinedTerm",
          name: "PLV",
          description: "Publicité sur le lieu de vente : présentoir, chevalet, fourreau, packaging.",
          url: "https://www.pim-industrie.com/pages/luxe/plv",
        },
        {
          "@type": "DefinedTerm",
          name: "PMMA",
          description: "Le plexiglas, aussi appelé Altuglas, méthacrylate ou verre acrylique.",
          url: "https://www.pim-industrie.com/pages/luxe/presentoir-plexiglas",
        },
        {
          "@type": "DefinedTerm",
          name: "Sérigraphie",
          description: "Impression à travers un écran tendu, qui dépose une couche d’encre épaisse : couleurs intenses, opaques et durables, sur plastique, métal, verre ou bois.",
          url: "https://www.pim-industrie.com/pages/entreprise/prestations#serigraphie",
        },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Glossaire</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t4">Glossaire</T></p>
                <h1><T k="t5">Les mots du métier</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Les termes que nous employons, expliqués simplement.</T></p>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain">
          <div className="wrap">
            <h2 className="sr"><T k="t7">Les définitions</T></h2>
            <div className="gloss">
              <article>
                <h3><T k="t8">Afficheur 7 segments</T></h3>
                <p><T k="t9">Sept segments lumineux, chacun relié à une LED, pour former des chiffres, des lettres et des caractères simples.</T></p>
                <Lien k="l2" className="more" href="/pages/industrie/claviers/clavier-afficheur-7-segments"><T k="t10">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t11">Clavier à membrane</T></h3>
                <p><T k="t12">Assemblage de films (polyester ou polycarbonate) et d’adhésifs, relié à l’équipement par une limande.</T></p>
                <Lien k="l3" className="more" href="/pages/industrie/claviers/clavier-membrane"><T k="t13">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t14">CMS</T></h3>
                <p><T k="t15">Composant monté en surface, posé par robot sur le circuit du clavier.</T></p>
                <Lien k="l4" className="more" href="/pages/industrie/electronique-imprimee"><T k="t16">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t17">Coupelle</T></h3>
                <p><T k="t18">Petit dôme métallique placé sous la touche : il donne le clic et confirme l’appui.</T></p>
                <Lien k="l5" className="more" href="/pages/industrie/claviers/clavier-coupelles"><T k="t19">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t20">Dômage</T></h3>
                <p><T k="t21">Résine transparente déposée sur une étiquette pour lui donner du volume. Aussi appelé doming ou étiquette 3D.</T></p>
                <Lien k="l6" className="more" href="/pages/luxe/domage-resine"><T k="t22">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t23">Électroluminescence</T></h3>
                <p><T k="t24">Lampe imprimée qui produit une lumière froide et uniforme, intégrée au clavier.</T></p>
                <Lien k="l7" className="more" href="/pages/industrie/claviers/clavier-electroluminescent"><T k="t25">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t26">Encre conductrice</T></h3>
                <p><T k="t27">Encre chargée (souvent en argent) qui conduit le courant : elle forme les pistes des circuits souples.</T></p>
                <Lien k="l8" className="more" href="/pages/industrie/circuit-souple"><T k="t28">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t29">Gaufrage</T></h3>
                <p><T k="t30">Mise en relief des touches ou du décor par une presse, à chaud ou à froid.</T></p>
                <Lien k="l9" className="more" href="/pages/industrie/claviers/clavier-gaufre"><T k="t31">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t32">IP65</T></h3>
                <p><T k="t33">Indice de protection : étanche à la poussière et protégé contre les jets d’eau venant de toutes les directions.</T></p>
                <Lien k="l10" className="more" href="/pages/industrie/claviers/clavier-etanche"><T k="t34">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t35">Lexan®</T></h3>
                <p><T k="t36">Marque de film en polycarbonate, utilisé comme face décor. Le clavier plat est aussi appelé clavier Lexan.</T></p>
                <Lien k="l11" className="more" href="/pages/industrie/lexan"><T k="t37">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t38">Limande</T></h3>
                <p><T k="t39">Languette souple qui relie le clavier ou le circuit à l’équipement électronique.</T></p>
                <Lien k="l12" className="more" href="/pages/industrie/claviers/clavier-membrane"><T k="t40">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t41">PLV</T></h3>
                <p><T k="t42">Publicité sur le lieu de vente : présentoir, chevalet, fourreau, packaging.</T></p>
                <Lien k="l13" className="more" href="/pages/luxe/plv"><T k="t43">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t44">PMMA</T></h3>
                <p><T k="t45">Le plexiglas, aussi appelé Altuglas, méthacrylate ou verre acrylique.</T></p>
                <Lien k="l14" className="more" href="/pages/luxe/presentoir-plexiglas"><T k="t46">En savoir plus</T></Lien>
              </article>
              <article>
                <h3><T k="t47">Sérigraphie</T></h3>
                <p><T k="t48">Impression à travers un écran tendu, qui dépose une couche d’encre épaisse : couleurs intenses, opaques et durables, sur plastique, métal, verre ou bois.</T></p>
                <Lien k="l15" className="more" href="/pages/entreprise/prestations#serigraphie"><T k="t49">En savoir plus</T></Lien>
              </article>
            </div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t50">Votre projet</T></p>
          <h2><T k="t51">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t52">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l16" className="btn white" href="/pages/contact/contact"><T k="t53">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
