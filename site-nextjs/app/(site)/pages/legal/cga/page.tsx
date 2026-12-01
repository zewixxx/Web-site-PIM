import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/legal/cga";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Conditions générales d’achat | PIM Industrie",
  },
  description: "Conditions générales d’achat applicables aux commandes passées par PIM Industrie à ses fournisseurs.",
  robots: "noindex, follow",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/legal/cga",
    languages: {
      fr: "https://www.pim-industrie.com/pages/legal/cga",
      "x-default": "https://www.pim-industrie.com/pages/legal/cga",
    },
  },
  openGraph: {
    title: "Conditions générales d’achat | PIM Industrie",
    description: "Conditions générales d’achat applicables aux commandes passées par PIM Industrie à ses fournisseurs.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/legal/cga",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "PIM Industrie – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Conditions générales d’achat | PIM Industrie",
    description: "Conditions générales d’achat applicables aux commandes passées par PIM Industrie à ses fournisseurs.",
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
      "@id": "https://www.pim-industrie.com/pages/legal/cga#page",
      url: "https://www.pim-industrie.com/pages/legal/cga",
      name: "Conditions générales d’achat | PIM Industrie",
      description: "Conditions générales d’achat applicables aux commandes passées par PIM Industrie à ses fournisseurs.",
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
          name: "CGA",
          item: "https://www.pim-industrie.com/pages/legal/cga",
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
        <Bloc id="b1" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">CGA</T></p>
            <h1 style={{ maxWidth: "820px" }}><T k="t4">Conditions générales d’achat</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <p><T k="t5">Les conditions contraires figurant sur les accusés de réception des fournisseurs sont nulles. La commande est le premier document émis : les conditions de PIM priment.</T></p>
            <h2><T k="t6">Prix</T></h2>
            <p><T k="t7">Les prix sont ceux connus de l’acheteur au moment de la commande. Toute variation est soumise par écrit, acceptée puis confirmée. Les tarifs d’un marché sont fermes pour la durée du contrat.</T></p>
            <h2><T k="t8">Délais</T></h2>
            <p><T k="t9">Les délais sont fixes. Au-delà d’une semaine de retard, et après une lettre recommandée restée sans effet pendant 5 jours, l’acheteur peut demander la réparation du préjudice, la livraison immédiate, ou résilier et se réapprovisionner aux frais du fournisseur. En commande-marché, un retard ne se rattrape pas par une livraison groupée. Un manque d’information engage le vendeur. Un retard de tranche supérieur à 10 jours ouvrables permet l’annulation totale ou partielle, ou le report de cadence.</T></p>
            <h2><T k="t10">Spécifications</T></h2>
            <p><T k="t11">Les matériaux sont réputés conformes aux offres et aux échantillons. Tout écart fait l’objet d’une réclamation écrite. Le litige doit être réglé sous 4 semaines, faute de quoi la marchandise peut être retournée sans règlement.</T></p>
            <h2><T k="t12">Règlement</T></h2>
            <p><T k="t13">30 jours fin de mois le 15, par tout moyen choisi par l’acheteur, sauf stipulation contraire ratifiée.</T></p>
            <h2><T k="t14">Juridiction</T></h2>
            <p><T k="t15">Tribunal de commerce de Colmar (68000).</T></p>
            <h2><T k="t16">Important</T></h2>
            <p><T k="t17">Toute marchandise enregistrée en magasin entre le 25 et la fin du mois est réputée reçue le mois suivant, et la facture prend la valeur de ce mois, sauf délai expressément demandé dans cette période.</T></p>
            <p className="note"><T k="t18">Texte repris de l’ancien site et remis en forme. Relecture juridique conseillée avant mise en ligne.</T></p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
    </>
  );
}
