import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/legal/cgv";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Conditions générales de vente | PIM Industrie",
  },
  description: "Conditions générales de vente applicables aux commandes passées à PIM Industrie, fabricant à Marckolsheim.",
  robots: "noindex, follow",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/legal/cgv",
    languages: {
      fr: "https://www.pim-industrie.com/pages/legal/cgv",
      "x-default": "https://www.pim-industrie.com/pages/legal/cgv",
    },
  },
  openGraph: {
    title: "Conditions générales de vente | PIM Industrie",
    description: "Conditions générales de vente applicables aux commandes passées à PIM Industrie, fabricant à Marckolsheim.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/legal/cgv",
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
    title: "Conditions générales de vente | PIM Industrie",
    description: "Conditions générales de vente applicables aux commandes passées à PIM Industrie, fabricant à Marckolsheim.",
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
      "@id": "https://www.pim-industrie.com/pages/legal/cgv#page",
      url: "https://www.pim-industrie.com/pages/legal/cgv",
      name: "Conditions générales de vente | PIM Industrie",
      description: "Conditions générales de vente applicables aux commandes passées à PIM Industrie, fabricant à Marckolsheim.",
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
          name: "CGV",
          item: "https://www.pim-industrie.com/pages/legal/cgv",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">CGV</T></p>
            <h1 style={{ maxWidth: "820px" }}><T k="t4">Conditions générales de vente</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <ol>
              <li><T k="t5">Les prix, délais, modes d’expédition et de paiement donnés par les agents ou représentants ne valent qu’après confirmation par PIM.</T></li>
              <li><T k="t6">Les prix sont remis sous réserve de hausse justifiée intervenant avant la livraison.</T></li>
              <li><T k="t7">Les délais sont indicatifs. Leur dépassement, y compris en cas de grève, n’ouvre droit ni à annulation ni à dommages-intérêts, sauf accord formel. Un manque de pièces doit être signalé à la direction au moins 5 jours avant le montage. Sont exclus : la force majeure, le cas fortuit et le fait d’un tiers, notamment sur l’aluminium.</T></li>
              <li><T k="t8">L’acceptation de l’épreuve vaut bon à tirer. Les réclamations sur les confirmations de commande se font sous 48 heures.</T></li>
              <li><T k="t9">Toute suspension ou annulation en cours de fabrication entraîne l’indemnisation des marchandises, outillages, matières spécifiques et travaux déjà réalisés, ainsi que de la perte de marché, cette dernière à hauteur de 50 % de la valeur du marché.</T></li>
              <li><T k="t10">Tolérance de livraison : 10 % en plus ou en moins.</T></li>
              <li><T k="t11">Les dessins, maquettes, clichés et outillages réalisés dans nos ateliers restent la propriété de PIM, même en cas de participation du client.</T></li>
              <li><T k="t12">Paiement à Marckolsheim, sauf stipulation contraire. Pénalité de retard : une fois et demie le taux d’intérêt légal, sans mise en demeure. Escompte de 1 % par mois pour paiement anticipé. Une garantie de règlement et des envois contre remboursement sont possibles.</T></li>
              <li><T k="t13">La responsabilité de PIM est limitée à l’application des directives communautaires en vigueur.</T></li>
              <li><T k="t14">Les réclamations se font sous 8 jours après réception. Les défauts de fabrication sont remplacés en usine.</T></li>
              <li><T k="t15">Les emballages ne sont pas repris, sauf spécification pour les emballages spéciaux.</T></li>
              <li><T k="t16">Aucun retour n’est accepté sans accord, ni au-delà d’un an après la fabrication.</T></li>
              <li><T k="t17">Ces conditions priment, sauf accord formel. En cas de litige, les juridictions de Colmar sont compétentes et la loi française s’applique. PIM peut aussi assigner devant le tribunal du défendeur.</T></li>
              <li><T k="t18">Réserve de propriété jusqu’au paiement intégral (loi n° 80-335 du 12 mai 1980).</T></li>
            </ol>
            <p><T k="t19">En cas de divergence avec une traduction, la version française prime.</T></p>
            <p className="note"><T k="t20">Texte repris de l’ancien site et remis en forme (numérotation continue). Relecture juridique conseillée avant mise en ligne.</T></p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
    </>
  );
}
