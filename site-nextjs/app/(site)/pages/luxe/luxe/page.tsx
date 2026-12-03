import type { Metadata } from "next";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/luxe/luxe";
const { T, Img, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Étiquettes métal, dômage et PLV pour le luxe | PIM Industrie",
  },
  description: "Étiquettes et médaillons métal, encres miroir, dômage résine, PLV lumineuse et présentoirs pour les vins, spiritueux, parfums et cosmétiques.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/luxe/luxe",
    languages: {
      fr: "https://www.pim-industrie.com/pages/luxe/luxe",
      "x-default": "https://www.pim-industrie.com/pages/luxe/luxe",
    },
  },
  openGraph: {
    title: "Étiquettes métal, dômage et PLV pour le luxe | PIM Industrie",
    description: "Étiquettes et médaillons métal, encres miroir, dômage résine, PLV lumineuse et présentoirs pour les vins, spiritueux, parfums et cosmétiques.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/luxe/luxe",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp",
        width: 1448,
        height: 1086,
        alt: "L’exception, en série. – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Étiquettes métal, dômage et PLV pour le luxe | PIM Industrie",
    description: "Étiquettes et médaillons métal, encres miroir, dômage résine, PLV lumineuse et présentoirs pour les vins, spiritueux, parfums et cosmétiques.",
    images: ["https://www.pim-industrie.com/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp"],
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
      "@id": "https://www.pim-industrie.com/pages/luxe/luxe#page",
      url: "https://www.pim-industrie.com/pages/luxe/luxe",
      name: "Étiquettes métal, dômage et PLV pour le luxe | PIM Industrie",
      description: "Étiquettes et médaillons métal, encres miroir, dômage résine, PLV lumineuse et présentoirs pour les vins, spiritueux, parfums et cosmétiques.",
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
          name: "Luxe & PLV",
          item: "https://www.pim-industrie.com/pages/luxe/luxe",
        },
      ],
    },
    {
      "@type": "Service",
      name: "L’exception, en série.",
      description: "Étiquettes et médaillons métal, encres miroir, dômage résine, PLV lumineuse et présentoirs pour les vins, spiritueux, parfums et cosmétiques.",
      provider: {
        "@id": "https://www.pim-industrie.com/#organisation",
      },
      areaServed: "FR",
      url: "https://www.pim-industrie.com/pages/luxe/luxe",
      serviceType: "L’exception, en série.",
    },
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd route={ROUTE} meta={metadata} data={jsonLd} />
      <Header actif="luxe" />
      <main id="main">
        <Blocs>
        <Bloc id="b2" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">{"Luxe & PLV"}</T></p>
            <div className="split start">
              <div>
                <p className="k"><T k="t4">{"Luxe & PLV"}</T></p>
                <h1><T k="t5">L’exception, en série.</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Étiquettes et médaillons métal, inserts, dômage résine, PLV et présentoirs pour les maisons de vins, de spiritueux, de parfums et de cosmétiques. Chaque pièce est contrôlée une à une, pour que la centième soit aussi juste que la première.</T></p>
                <div className="actions"><Lien k="l2" className="btn" href="/pages/contact/contact"><T k="t7">Nous contacter</T></Lien><Lien k="l20" className="btn line" href="/pages/entreprise/references#luxe"><T k="t81">Voir nos réalisations</T></Lien></div>
              </div>
            </div>
            <Img k="i1" className="photo hero-img" src="/img/pieces-de-luxe-etiquettes-flacons-coffrets.webp" srcSet="/img/pieces-de-luxe-etiquettes-flacons-coffrets-800.webp 800w, /img/pieces-de-luxe-etiquettes-flacons-coffrets.webp 1600w" sizes="(max-width: 1168px) calc(100vw - 48px), 1120px" alt="Pièces de luxe : étiquettes, flacons, coffrets" fetchPriority="high" width="1600" height="1000" />
            <div className="stats">
              <div><b><T k="t82">1961</T></b><span><T k="t83">un savoir-faire alsacien, à Marckolsheim</T></span></div>
              <div><b><T k="t84">100 %</T></b><span><T k="t85">des pièces contrôlées avant expédition</T></span></div>
              <div><b><T k="t86">± 0,3 mm</T></b><span><T k="t87">de tolérance en découpe laser</T></span></div>
              <div><b><T k="t88">48 h</T></b><span><T k="t89">pour répondre à votre demande, en jours ouvrés</T></span></div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="band" id="approche">
          <div className="wrap split mid">
            <div>
              <p className="k"><T k="t8">Notre approche</T></p>
              <h2><T k="t9">Une précision d’atelier, au service de votre marque.</T></h2>
            </div>
            <div>
              <p className="copy"><T k="t10">Une teinte qui ne bouge pas d’une série à l’autre, une découpe nette, un contrôle pièce par pièce : c’est cette exigence que nous mettons au service de votre marque, de la première maquette à la série.</T></p>
              <p className="copy"><T k="t11">Nous travaillons avec votre agence ou votre service packaging, sur échantillon, jusqu’à trouver la finition qui sert la marque.</T></p>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="plain" id="creations">
          <div className="wrap">
            <article className="feature split mid" id="vins">
              <Img k="i2" className="photo tall" src="/img/vins-et-spiritueux-realisation-pim-industrie.webp" srcSet="/img/vins-et-spiritueux-realisation-pim-industrie-800.webp 800w, /img/vins-et-spiritueux-realisation-pim-industrie.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Étiquette métal pour un cognac" loading="lazy" width="1600" height="900" />
              <div>
                <p className="k"><T k="t12">01 · Vins et spiritueux</T></p>
                <h2><T k="t13">L’étiquette qui fait la différence.</T></h2>
                <p className="copy"><T k="t14">Étiquettes alu pour le champagne ou le cognac, médaillons, inserts de coffret : un métal souple ou rigide, imprimé en sérigraphie puis découpé au laser.</T></p>
                <p className="copy"><T k="t15">Les encres couleur et miroir jouent avec la lumière, et la pièce se reconnaît au premier regard.</T></p>
                <div className="actions"><Lien k="l3" className="btn line" href="/pages/luxe/etiquette-vins-spiritueux"><T k="t16">Vins et spiritueux</T></Lien></div>
              </div>
            </article>
            <article className="feature split mid rev" id="parfums">
              <Img k="i3" className="photo tall" src="/img/pieces-metal-pour-le-luxe.webp" srcSet="/img/pieces-metal-pour-le-luxe-800.webp 800w, /img/pieces-metal-pour-le-luxe.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" alt="Pièces métal pour flacons de parfum" loading="lazy" width="1600" height="900" />
              <div>
                <p className="k"><T k="t17">02 · Parfums et cosmétiques</T></p>
                <h2><T k="t18">Le détail qui habille un flacon.</T></h2>
                <p className="copy"><T k="t19">Un insert métal sur un flacon ou un coffret, avec ou sans dômage résine pour lui donner du volume et de la brillance.</T></p>
                <p className="copy"><T k="t20">La finition se choisit avec vous, sur échantillon, avant de lancer la série.</T></p>
                <div className="pills"><Lien k="l4" href="/pages/luxe/insert-parfum-cosmetique"><T k="t21">Parfums et cosmétiques</T></Lien><Lien k="l5" href="/pages/luxe/domage-resine"><T k="t22">Dômage résine</T></Lien><Lien k="l6" href="/pages/luxe/etiquette-plastique"><T k="t23">Étiquette plastique</T></Lien></div>
              </div>
            </article>
            <article className="feature split mid" id="lieu-de-vente">
              <Img k="i4" className="photo tall" src="/img/plv-lumineuse-pour-une-bouteille.webp" srcSet="/img/plv-lumineuse-pour-une-bouteille-800.webp 800w, /img/plv-lumineuse-pour-une-bouteille.webp 1011w" sizes="(max-width: 900px) 100vw, 50vw" alt="PLV lumineuse" loading="lazy" width="1011" height="1600" />
              <div>
                <p className="k"><T k="t24">03 · Lieu de vente</T></p>
                <h2><T k="t25">Mettre le produit en scène.</T></h2>
                <p className="copy"><T k="t26">Présentoirs, chevalets, fourreaux : la PLV crée l’écrin qui révèle le produit, en boutique comme en salon.</T></p>
                <p className="copy"><T k="t27">Avec nos circuits souples lumineux, la lumière semble sortir du coffret. Couleur des LED, intensité, matières et lettrage sont choisis avec vous.</T></p>
                <div className="pills"><Lien k="l7" href="/pages/luxe/plv"><T k="t28">PLV</T></Lien><Lien k="l8" href="/pages/luxe/plv-lumineuse"><T k="t29">PLV lumineuse</T></Lien><Lien k="l9" href="/pages/luxe/presentoir-plexiglas"><T k="t30">Présentoir plexiglas</T></Lien></div>
              </div>
            </article>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="dark motto">
          <div className="wrap">
            <p className="k"><T k="t31">Notre signature</T></p>
            <p className="big"><T k="t32">Et si vous ajoutiez une touche d’exception ?</T></p>
            <p className="copy"><T k="t33">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b6">
        <section className="plain" id="finitions">
          <div className="wrap">
            <p className="k"><T k="t34">Nos finitions</T></p>
            <h2 style={{ marginBottom: "40px" }}><T k="t35">Quatre façons de faire briller une marque.</T></h2>
            <div className="values">
              <article>
                <p className="num"><T k="t36">01</T></p>
                <h3><T k="t37">L’encre miroir</T></h3>
                <p><T k="t38">Un reflet métallique déposé en sérigraphie, qui accroche la lumière comme le verre du flacon.</T></p>
              </article>
              <article>
                <p className="num"><T k="t39">02</T></p>
                <h3><T k="t40">Le métal</T></h3>
                <p><T k="t41">Souple ou rigide, découpé au laser, embossé si besoin : la matière se sent sous les doigts.</T></p>
              </article>
              <article>
                <p className="num"><T k="t42">03</T></p>
                <h3><T k="t43">La résine</T></h3>
                <p><T k="t44">Le dômage donne du volume et de la brillance à un logo, et le protège des chocs et des rayures.</T></p>
              </article>
              <article>
                <p className="num"><T k="t45">04</T></p>
                <h3><T k="t46">La lumière</T></h3>
                <p><T k="t47">Des LED intégrées dans un circuit souple, pour une PLV qui se voit de loin.</T></p>
              </article>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b7">
        <section className="band" id="galerie">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t48">Galerie</T></p>
                <h2><T k="t49">Des pièces sorties de notre atelier.</T></h2>
              </div>
              <p className="copy"><T k="t50">Chaque visuel mène à la fiche du produit correspondant.</T></p>
            </div>
            <div className="gal"><Lien k="l10" className="gal-i big" href="/pages/luxe/etiquette-vins-spiritueux"><Img k="i5" src="/img/creations/IMG_1659-nicolas-feuillatte-detail.webp" srcSet="/img/creations/IMG_1659-nicolas-feuillatte-detail-800.webp 800w, /img/creations/IMG_1659-nicolas-feuillatte-detail.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Étiquette métal Nicolas Feuillatte, réalisation PIM Industrie" loading="lazy" width="1086" height="1448" /><span><T k="t51">Étiquette métal pour un cognac</T></span></Lien><Lien k="l11" className="gal-i " href="/pages/luxe/etiquette-vins-spiritueux"><Img k="i6" src="/img/creations/IMG_1672-medaillon-the-real-blue-gin.webp" srcSet="/img/creations/IMG_1672-medaillon-the-real-blue-gin-800.webp 800w, /img/creations/IMG_1672-medaillon-the-real-blue-gin.webp 1086w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Médaillon métal sur un flacon de gin, réalisation PIM Industrie" loading="lazy" width="1086" height="1448" /><span><T k="t52">Médaillon métal embossé</T></span></Lien><Lien k="l12" className="gal-i " href="/pages/luxe/domage-resine"><Img k="i7" src="/img/domage-resine-realisation-pim-industrie.webp" alt="Dômage résine sur étiquette, réalisation PIM Industrie" loading="lazy" width="900" height="900" /><span><T k="t53">Dômage résine sur étiquette</T></span></Lien><Lien k="l13" className="gal-i " href="/pages/luxe/etiquette-plastique"><Img k="i8" src="/img/etiquette-plastique-decoupe.webp" srcSet="/img/etiquette-plastique-decoupe-800.webp 800w, /img/etiquette-plastique-decoupe.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Étiquette plastique imprimée et découpée, réalisation PIM Industrie" loading="lazy" width="1600" height="1456" /><span><T k="t54">Étiquette plastique sérigraphiée</T></span></Lien><Lien k="l14" className="gal-i " href="/pages/luxe/plv-lumineuse"><Img k="i9" src="/img/coffret-eclaire-realisation-pim-industrie.webp" srcSet="/img/coffret-eclaire-realisation-pim-industrie-800.webp 800w, /img/coffret-eclaire-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Coffret éclairé, réalisation PIM Industrie" loading="lazy" width="1600" height="900" /><span><T k="t55">Coffret éclairé</T></span></Lien><Lien k="l15" className="gal-i " href="/pages/luxe/plv"><Img k="i10" src="/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp" srcSet="/img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges-800.webp 800w, /img/creations/IMG_1662-presentoir-de-parfumerie-a-rideaux-rouges.webp 1448w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Présentoir de parfumerie, réalisation PIM Industrie" loading="lazy" width="1448" height="1086" /><span><T k="t56">Présentoir PLV</T></span></Lien><Lien k="l16" className="gal-i " href="/pages/luxe/presentoir-plexiglas"><Img k="i11" src="/img/presentoir-en-plexiglas-realisation-pim-industrie.webp" srcSet="/img/presentoir-en-plexiglas-realisation-pim-industrie-800.webp 800w, /img/presentoir-en-plexiglas-realisation-pim-industrie.webp 1600w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt="Présentoir en plexiglas, réalisation PIM Industrie" loading="lazy" width="1600" height="1068" /><span><T k="t57">Présentoir en plexiglas</T></span></Lien></div>
            <div className="actions"><Lien k="l17" className="btn line" href="/pages/entreprise/references#luxe"><T k="t58">Toutes les réalisations luxe</T></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b8">
        <section className="plain" id="votre-projet">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t59">Votre projet</T></p>
                <h2><T k="t60">Du brief à la série, en toute discrétion.</T></h2>
              </div>
              <p className="copy"><T k="t61">Réponse à votre demande sous 48 h ouvrées, par notre service commercial.</T></p>
            </div>
            <div className="values">
              <article>
                <p className="num"><T k="t62">01</T></p>
                <h3><T k="t63">Le brief</T></h3>
                <p><T k="t64">Nous travaillons avec votre agence ou votre service packaging, à partir de vos maquettes et de vos contraintes.</T></p>
              </article>
              <article>
                <p className="num"><T k="t65">02</T></p>
                <h3><T k="t66">La confidentialité</T></h3>
                <p><T k="t67">Accord de confidentialité signé sur demande, avant tout envoi de maquette.</T></p>
              </article>
              <article>
                <p className="num"><T k="t68">03</T></p>
                <h3><T k="t69">La finition sur échantillon</T></h3>
                <p><T k="t70">Encre miroir, métal, résine ou lumière : la finition se choisit avec vous, sur échantillon, avant de lancer la série.</T></p>
              </article>
              <article>
                <p className="num"><T k="t71">04</T></p>
                <h3><T k="t72">La série contrôlée</T></h3>
                <p><T k="t73">Fabriquée à Marckolsheim et contrôlée pièce par pièce, pour que la centième soit identique à la première.</T></p>
              </article>
            </div>
            <div className="actions"><Lien k="l18" className="btn" href="/pages/contact/contact"><T k="t74">Nous contacter</T></Lien></div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b9">
        <section className="band">
          <div className="wrap">
            <div className="head-center">
              <p className="k"><T k="t75">Références</T></p>
              <h2><T k="t76">Les maisons qui nous font confiance</T></h2>
            </div>
            <div className="logos">
              <div><Img k="i12" src="/img/logos/logo-chanel.webp" alt="Chanel" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i13" src="/img/logos/logo-guerlain.webp" alt="Guerlain" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i14" src="/img/logos/logo-hennessy.webp" alt="Hennessy" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i15" src="/img/logos/logo-devaux.webp" alt="Devaux" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i16" src="/img/logos/logo-pere-magloire.webp" alt="Père Magloire" loading="lazy" width="640" height="320" /></div>
              <div><Img k="i17" src="/img/logos/logo-calvados-boulard.webp" alt="Calvados Boulard" loading="lazy" width="640" height="320" /></div>
            </div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t77">Votre projet</T></p>
          <h2><T k="t78">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t79">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l19" className="btn white" href="/pages/contact/contact"><T k="t80">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
