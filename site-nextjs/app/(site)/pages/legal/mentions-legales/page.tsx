import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/legal/mentions-legales";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Mentions légales | PIM Industrie",
  },
  description: "Éditeur, hébergeur et informations légales du site PIM Industrie, fabricant à Marckolsheim (Bas-Rhin).",
  robots: "noindex, follow",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/legal/mentions-legales",
    languages: {
      fr: "https://www.pim-industrie.com/pages/legal/mentions-legales",
      "x-default": "https://www.pim-industrie.com/pages/legal/mentions-legales",
    },
  },
  openGraph: {
    title: "Mentions légales | PIM Industrie",
    description: "Éditeur, hébergeur et informations légales du site PIM Industrie, fabricant à Marckolsheim (Bas-Rhin).",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/legal/mentions-legales",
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
    title: "Mentions légales | PIM Industrie",
    description: "Éditeur, hébergeur et informations légales du site PIM Industrie, fabricant à Marckolsheim (Bas-Rhin).",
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
      "@id": "https://www.pim-industrie.com/pages/legal/mentions-legales#page",
      url: "https://www.pim-industrie.com/pages/legal/mentions-legales",
      name: "Mentions légales | PIM Industrie",
      description: "Éditeur, hébergeur et informations légales du site PIM Industrie, fabricant à Marckolsheim (Bas-Rhin).",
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
          name: "Mentions légales",
          item: "https://www.pim-industrie.com/pages/legal/mentions-legales",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Mentions légales</T></p>
            <h1 style={{ maxWidth: "820px" }}><T k="t4">Mentions légales</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <p className="lead" style={{ marginBottom: "24px" }}><T k="t5">Conformément à l’article 6 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN), voici les informations sur l’éditeur et l’hébergeur du site www.pim-industrie.com, ainsi que ses conditions d’utilisation.</T></p>
            <h2 id="editeur"><T k="t6">Éditeur du site</T></h2>
            <p><T k="t7">Le site www.pim-industrie.com est édité par</T>{" "}<strong><T k="t8">PIM Industrie</T></strong><T k="t9">, société par actions simplifiée (SAS) au capital de 112 500 €.</T></p>
            <ul>
              <li><T k="t10">Siège social : Impasse Kohlgaerten, 67390 Marckolsheim, France</T></li>
              <li><T k="t11">Immatriculation : RCS Colmar 800 998 437</T></li>
              <li><T k="t12">SIRET (siège) : 800 998 437 00019 · Code APE : 1812Z (autre imprimerie, labeur)</T></li>
              <li><T k="t13">N° de TVA intracommunautaire : FR 64 800 998 437</T></li>
              <li><T k="t14">Téléphone :</T>{" "}<a className="link" href="tel:+33388586200">03 88 58 62 00</a></li>
              <li><T k="t15">E-mail :</T>{" "}<a className="link" href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a></li>
              <li><T k="t16">Présidente : la société Tolmo, SARL immatriculée au RCS de Colmar sous le numéro 900 914 227</T></li>
            </ul>
            <h2 id="directeur-publication"><T k="t17">Directeur de la publication</T></h2>
            <p><T k="t18">Jean-Marc Sayer, gérant de la société Tolmo, présidente de PIM Industrie. Contact :</T>{" "}<a className="link" href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a>.</p>
            <h2 id="hebergeur"><T k="t20">Hébergeur</T></h2>
            <p><T k="t21">OVH SAS, société par actions simplifiée au capital de 50 000 000 €, RCS Lille Métropole 424 761 419.</T><br /><T k="t22">2 rue Kellermann, 59100 Roubaix, France.</T><br /><T k="t23">Téléphone : 1007 depuis la France, +33 9 72 10 10 07 depuis l’étranger · Site :</T>{" "}<Lien k="l2" className="link" href="https://www.ovhcloud.com/fr/" rel="noopener" target="_blank"><T k="t24">www.ovhcloud.com</T></Lien></p>
            <h2 id="propriete-intellectuelle"><T k="t25">Propriété intellectuelle</T></h2>
            <p><T k="t26">L’ensemble du site, notamment les textes, photographies, illustrations, logos, marques, vidéos et la mise en page, est la propriété de PIM Industrie ou fait l’objet d’une autorisation d’utilisation. Ces éléments sont protégés par le Code de la propriété intellectuelle.</T></p>
            <p><T k="t27">Toute reproduction, représentation, modification ou diffusion, totale ou partielle, par quelque procédé que ce soit, est interdite sans l’accord écrit préalable de PIM Industrie. Toute utilisation non autorisée constitue une contrefaçon sanctionnée par les articles L.335-2 et suivants du Code de la propriété intellectuelle.</T></p>
            <p><T k="t28">Les marques citées sur le site (par exemple Lexan®) appartiennent à leurs titulaires respectifs.</T></p>
            <h2 id="responsabilite"><T k="t29">Responsabilité</T></h2>
            <p><T k="t30">PIM Industrie s’efforce de publier des informations exactes et à jour, mais ne peut garantir qu’elles soient complètes ni exemptes d’erreurs ou d’omissions. Les informations, photographies et caractéristiques présentées sont données à titre indicatif et ne constituent pas une offre contractuelle : seuls nos devis, nos confirmations de commande et nos</T>{" "}<Lien k="l3" className="link" href="/pages/legal/cgv"><T k="t31">conditions générales de vente</T></Lien>{" "}<T k="t32">nous engagent.</T></p>
            <p><T k="t33">Si vous constatez une erreur ou un dysfonctionnement, merci de nous le signaler à</T>{" "}<a className="link" href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a><T k="t34">. PIM Industrie ne pourra être tenue responsable des dommages directs ou indirects résultant de l’utilisation du site ou de l’impossibilité d’y accéder, notamment en cas d’interruption pour maintenance, de panne ou d’intrusion. Il appartient à chaque visiteur d’utiliser un matériel et un navigateur à jour, protégés contre les virus.</T></p>
            <h2 id="liens"><T k="t35">Liens hypertextes</T></h2>
            <p><T k="t36">Le site peut contenir des liens vers d’autres sites (par exemple notre page LinkedIn). PIM Industrie n’exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu, leur disponibilité ou leurs pratiques en matière de données personnelles.</T></p>
            <p><T k="t37">Un lien simple vers la page d’accueil du site est autorisé, à condition de ne pas porter atteinte à l’image de PIM Industrie. Tout autre lien, et notamment l’affichage de nos pages à l’intérieur d’un autre site (cadre ou « iframe »), nécessite notre accord préalable.</T></p>
            <h2 id="donnees-personnelles"><T k="t38">Données personnelles</T></h2>
            <p><T k="t39">Les informations que vous nous transmettez, notamment par le formulaire de contact, sont traitées par PIM Industrie, responsable du traitement, dans le respect du règlement (UE) 2016/679 (RGPD) et de la loi n° 78-17 du 6 janvier 1978 modifiée « Informatique et Libertés ». Elles servent uniquement à répondre à votre demande et ne sont ni vendues ni cédées.</T></p>
            <p><T k="t40">Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Pour l’exercer, écrivez à</T>{" "}<a className="link" href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a>{" "}<T k="t41">ou par courrier au siège social. Vous pouvez aussi adresser une réclamation à la CNIL (</T><Lien k="l4" className="link" href="https://www.cnil.fr" rel="noopener" target="_blank"><T k="t42">www.cnil.fr</T></Lien>).</p>
            <p><T k="t44">Tous les détails (données recueillies, finalités, durées de conservation, sécurité du formulaire) figurent sur la page</T>{" "}<Lien k="l5" className="link" href="/pages/legal/confidentialite"><T k="t45">Protection des données</T></Lien>.</p>
            <h2 id="cookies"><T k="t47">Cookies</T></h2>
            <p><T k="t48">Le site ne dépose aucun cookie publicitaire ni de mesure d’audience. Seul le formulaire de contact dépose un cookie technique de sécurité (« pim_cf »), valable deux heures, qui sert uniquement à bloquer les envois automatiques. Strictement nécessaire au fonctionnement du formulaire, il est dispensé de consentement (article 82 de la loi « Informatique et Libertés »).</T></p>
            <p><T k="t49">Les statistiques de visite sont mesurées sans cookie, et les polices de caractères sont hébergées sur le serveur du site : aucun service extérieur n’est contacté lors de votre visite (détails sur la page Protection des données). Vous pouvez à tout moment supprimer ou bloquer les cookies dans les réglages de votre navigateur.</T></p>
            <h2 id="droit-applicable"><T k="t50">Droit applicable et litiges</T></h2>
            <p><T k="t51">Les présentes mentions légales sont régies par le droit français. En cas de litige, et à défaut d’accord amiable, les tribunaux compétents seront ceux du ressort du siège social de PIM Industrie, sauf disposition légale impérative contraire. La langue de référence est le français.</T></p>
            <h2 id="credits"><T k="t52">Crédits</T></h2>
            <ul>
              <li><T k="t53">Conception et réalisation du site : PIM Industrie</T></li>
              <li><T k="t54">Photographies : PIM Industrie</T></li>
              <li><T k="t55">Polices de caractères : Roboto et Roboto Mono (licence libre), hébergées sur le site</T></li>
            </ul>
            <p className="muted" style={{ marginTop: "32px", fontSize: "14px" }}><T k="t56">Dernière mise à jour : 23 novembre 2026.</T></p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
    </>
  );
}
