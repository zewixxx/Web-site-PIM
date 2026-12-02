import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/legal/confidentialite";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Protection des données | PIM Industrie",
  },
  description: "Comment PIM Industrie utilise et protège les données personnelles transmises par les formulaires du site.",
  robots: "noindex, follow",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/legal/confidentialite",
    languages: {
      fr: "https://www.pim-industrie.com/pages/legal/confidentialite",
      "x-default": "https://www.pim-industrie.com/pages/legal/confidentialite",
    },
  },
  openGraph: {
    title: "Protection des données | PIM Industrie",
    description: "Comment PIM Industrie utilise et protège les données personnelles transmises par les formulaires du site.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/legal/confidentialite",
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
    title: "Protection des données | PIM Industrie",
    description: "Comment PIM Industrie utilise et protège les données personnelles transmises par les formulaires du site.",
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
      "@id": "https://www.pim-industrie.com/pages/legal/confidentialite#page",
      url: "https://www.pim-industrie.com/pages/legal/confidentialite",
      name: "Protection des données | PIM Industrie",
      description: "Comment PIM Industrie utilise et protège les données personnelles transmises par les formulaires du site.",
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
          name: "Protection des données",
          item: "https://www.pim-industrie.com/pages/legal/confidentialite",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Protection des données</T></p>
            <h1 style={{ maxWidth: "820px" }}><T k="t4">Protection des données</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <p className="lead" style={{ marginBottom: "24px" }}><T k="t5">Comment PIM Industrie utilise les informations que vous lui confiez.</T></p>
            <h2><T k="t6">Qui est responsable</T></h2>
            <p><T k="t7">PIM Industrie, Impasse Kohlgaerten, 67390 Marckolsheim. Contact : info@pim-industrie.fr.</T></p>
            <h2><T k="t8">Les données recueillies</T></h2>
            <p><T k="t9">Par le formulaire de contact : nom, société (facultative), e-mail, téléphone, type de projet et votre message, avec les fichiers que vous choisissez de nous envoyer ensuite par e-mail.</T></p>
            <h2><T k="t10">Pourquoi</T></h2>
            <p><T k="t11">Pour répondre à votre demande, préparer une étude ou une offre. Base légale : les mesures précontractuelles prises à votre demande et notre intérêt légitime à répondre aux personnes qui nous contactent (article 6 du RGPD).</T></p>
            <h2><T k="t12">Qui les reçoit</T></h2>
            <p><T k="t13">Vos informations sont destinées à PIM Industrie, à des fins strictement professionnelles. Elles ne sont ni vendues ni cédées. Le site et la messagerie sont hébergés en France par OVH SAS (Roubaix), qui agit comme sous-traitant technique : aucune donnée n’est transférée hors de l’Union européenne.</T></p>
            <h2><T k="t14">Combien de temps</T></h2>
            <p><T k="t15">Les demandes reçues par le formulaire ou par e-mail sont conservées le temps de les traiter. Si elles ne donnent pas lieu à une commande, elles sont supprimées au plus tard trois ans après votre dernier contact avec nous.</T></p>
            <p><T k="t16">Si vous devenez client, vos données sont conservées pendant toute la relation commerciale, puis trois ans après sa fin. Les factures et pièces comptables sont gardées pendant la durée imposée par la loi.</T></p>
            <p><T k="t17">Les candidatures non retenues sont conservées deux ans au plus après le dernier contact, sauf si vous demandez leur suppression avant.</T></p>
            <h2><T k="t18">Vos droits</T></h2>
            <p><T k="t19">Vous pouvez accéder à vos données, les corriger, les faire supprimer ou vous opposer à leur utilisation en écrivant à info@pim-industrie.fr, ou par courrier à l’adresse ci-dessus. Vous pouvez aussi adresser une réclamation à la CNIL (www.cnil.fr).</T></p>
            <h2><T k="t20">Cookies</T></h2>
            <p><T k="t21">Le site ne dépose aucun cookie publicitaire ni de mesure d’audience : c’est pourquoi aucun bandeau de consentement ne s’affiche. Seul le formulaire de contact dépose un cookie technique de sécurité, décrit ci-dessous. Les statistiques de visite sont établies sans cookie : pour chaque page vue, le site enregistre l’adresse de la page, le site d’où vous venez et une empreinte chiffrée de votre adresse IP et de votre navigateur (jamais l’adresse elle-même), effacée chaque jour. Seuls des totaux anonymes sont conservés, 13 mois au plus. Aucune statistique n’est enregistrée si votre navigateur demande de ne pas être suivi. Les polices de caractères sont hébergées sur le serveur du site : aucun service extérieur n’est contacté lors de votre visite.</T></p>
            <h2 id="securite-formulaire"><T k="t22">Sécurité du formulaire de contact</T></h2>
            <p><T k="t23">Votre message nous est transmis par e-mail ; il n’est pas enregistré sur le serveur du site. Pour bloquer les envois automatiques (spam), le formulaire dépose un cookie technique de sécurité, valable deux heures, et utilise une empreinte chiffrée de votre adresse IP (jamais l’adresse elle-même), gardée 24 heures pour limiter le nombre d’envois et pour une durée limitée dans un journal technique de sécurité. Ce cookie, strictement nécessaire au fonctionnement du formulaire, ne demande pas votre consentement.</T></p>
            <p><T k="t24">Pour vérifier que les messages ne sont pas envoyés par des robots, la page Contact vous demande de faire glisser une pièce de puzzle à sa place sur une photo de notre atelier. Ce contrôle est entièrement hébergé sur le serveur du site : aucun service extérieur n’intervient et aucun cookie supplémentaire n’est déposé. Seuls la position de la pièce et le déroulé du geste (durée et trajectoire du glissement) sont transmis au serveur, pour la seule vérification, puis effacés ; l’image proposée est conservée au plus cinq minutes, avec l’empreinte chiffrée de votre adresse IP.</T></p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
    </>
  );
}
