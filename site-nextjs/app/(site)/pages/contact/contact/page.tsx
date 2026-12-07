import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import JsonLd, { type Json } from "@/components/JsonLd";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/contact/contact";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Contact et devis | PIM Industrie, Marckolsheim",
  },
  description: "Demande de devis ou question : écrivez-nous, réponse sous 48 h ouvrées. Téléphone, e-mail, horaires et accès à l’atelier PIM Industrie de Marckolsheim.",
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  alternates: {
    canonical: "https://www.pim-industrie.com/pages/contact/contact",
    languages: {
      fr: "https://www.pim-industrie.com/pages/contact/contact",
      "x-default": "https://www.pim-industrie.com/pages/contact/contact",
    },
  },
  openGraph: {
    title: "Contact et devis | PIM Industrie, Marckolsheim",
    description: "Demande de devis ou question : écrivez-nous, réponse sous 48 h ouvrées. Téléphone, e-mail, horaires et accès à l’atelier PIM Industrie de Marckolsheim.",
    type: "website",
    locale: "fr_FR",
    url: "https://www.pim-industrie.com/pages/contact/contact",
    siteName: "PIM Industrie",
    images: [
      {
        url: "https://www.pim-industrie.com/img/facade-pim-accueil.jpg",
        width: 2560,
        height: 1336,
        alt: "Nous contacter – PIM Industrie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact et devis | PIM Industrie, Marckolsheim",
    description: "Demande de devis ou question : écrivez-nous, réponse sous 48 h ouvrées. Téléphone, e-mail, horaires et accès à l’atelier PIM Industrie de Marckolsheim.",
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
      "@type": "ContactPage",
      "@id": "https://www.pim-industrie.com/pages/contact/contact#page",
      url: "https://www.pim-industrie.com/pages/contact/contact",
      name: "Contact et devis | PIM Industrie, Marckolsheim",
      description: "Demande de devis ou question : écrivez-nous, réponse sous 48 h ouvrées. Téléphone, e-mail, horaires et accès à l’atelier PIM Industrie de Marckolsheim.",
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
          name: "Nous contacter",
          item: "https://www.pim-industrie.com/pages/contact/contact",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Nous contacter</T></p>
            <div className="split">
              <div>
                <p className="k"><T k="t4">Parlons de votre pièce</T></p>
                <h1><T k="t5">Nous contacter</T></h1>
              </div>
              <div>
                <p className="lead"><T k="t6">Une question, un projet ou simplement une idée : écrivez-nous, même si le procédé n’est pas encore choisi. Pour un devis de clavier à membrane, de face avant, de plaque constructeur ou d’étiquette, décrivez la pièce avec ce que vous savez déjà : usage, matière, quantité. Un plan ou un croquis aide beaucoup : vous pourrez nous l’envoyer par e-mail à</T>{" "}<a className="link" href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a>.</p>
              </div>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b3">
        <section className="plain" id="formulaire" style={{ paddingTop: "56px" }}>
          <div className="wrap contact-grid">
            <aside className="contact-card">
              <p className="ch"><T k="t8">PIM Industrie</T></p>
              <p><T k="t9">Impasse Kohlgaerten</T><br /><T k="t10">67390 Marckolsheim, France</T></p>
              <p className="ch"><T k="t11">Téléphone</T></p>
              <p><a className="phone" href="tel:+33388586200">03 88 58 62 00</a></p>
              <p className="ch"><T k="t12">E-mail</T></p>
              <p><a href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a></p>
              <p className="ch"><T k="t13">Horaires</T></p>
              <p><T k="t14">Du lundi au vendredi</T><br /><T k="t15">8 h – 12 h et 13 h – 16 h</T><br /><T k="t16">Visites sur rendez-vous</T></p>
              <p className="ch"><T k="t17">Délai de réponse</T></p>
              <p><T k="t18">Sous 48 h ouvrées</T></p>
              <p className="ch"><T k="t19">Interlocuteur</T></p>
              <p><T k="t20">Le service commercial</T></p>
              <p className="ch" id="particulier"><T k="t21">Vous êtes un particulier ?</T></p>
              <p><T k="t22">Nous étudions aussi les demandes à l’unité, au cas par cas. Laissez simplement le champ Société vide.</T></p>
            </aside>
            <div>
              <p className="form-ok" role="status" hidden><T k="t23">Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées.</T></p>
              <p className="form-err" role="alert" hidden />
              <noscript><p className="form-err"><T k="t24">JavaScript est désactivé : le formulaire ne peut pas être envoyé (protection anti-robot). Écrivez-nous à</T>{" "}<a href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a>{" "}<T k="t25">ou appelez le 03 88 58 62 00.</T></p></noscript>
              <form className="form" data-contact="" action="/contact-envoi.php" method="post" acceptCharset="UTF-8">
                <input type="hidden" name="jeton" defaultValue="" />
                <div className="hp" aria-hidden="true">
                  <label htmlFor="f-website">Ne pas remplir ce champ</label>
                  <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="fld">
                  <label htmlFor="f-name">Nom et prénom *</label>
                  <input id="f-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} />
                </div>
                <div className="fld">
                  <label htmlFor="f-company">Société</label>
                  <input id="f-company" name="company" type="text" autoComplete="organization" maxLength={120} />
                </div>
                <div className="fld">
                  <label htmlFor="f-mail">E-mail *</label>
                  <input id="f-mail" name="email" type="email" autoComplete="email" required maxLength={254} />
                </div>
                <div className="fld">
                  <label htmlFor="f-tel">Téléphone *</label>
                  <input id="f-tel" name="tel" type="tel" inputMode="tel" autoComplete="tel" required minLength={8} maxLength={30} pattern={"\\+?[0-9 .\\(\\)\\/\\-]{8,29}"} placeholder="Ex. 06 12 34 56 78" title="Numéro français (10 chiffres) ou international (+ indicatif)" />
                </div>
                <div className="fld full">
                  <label htmlFor="f-world">Votre projet concerne</label>
                  <select id="f-world" name="world"><option value="industrie">Industrie : clavier, circuit, face avant, plaque métal</option><option value="luxe-plv">{"Luxe & PLV : étiquette, insert, présentoir"}</option><option value="particulier">Une demande de particulier</option><option value="candidature">Une candidature</option><option value="autre">Autre demande</option></select>
                </div>
                <div className="fld full">
                  <label htmlFor="f-msg">Votre message *</label>
                  <textarea id="f-msg" name="message" required minLength={10} maxLength={5000} placeholder="Décrivez la pièce, l’usage, la quantité, ou simplement votre question." />
                </div>
                {/* Vérification anti-robot : fenêtre ouverte au clic sur « Envoyer » (lib/client/contact.ts, lib/client/puzzle.ts) */}
                <div className="pz-fenetre" data-captcha-fenetre="" hidden>
                  <div className="pz-voile-fenetre" data-fermer="" />
                  <div className="pz-zone" data-captcha="" data-etat="chargement" role="dialog" aria-modal="true" aria-labelledby="pz-titre" aria-describedby="pz-consigne">
                    <div className="pz-tete">
                      <p className="pz-titre" id="pz-titre">Vérifiez pour continuer :</p>
                      <button className="pz-fermer" type="button" data-fermer="" aria-label="Fermer la vérification">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                      </button>
                    </div>
                    <p className="pz-cache" id="pz-consigne">Faites glisser la pièce jusqu’à son emplacement dans la photo. Au clavier : flèches gauche et droite pour déplacer la pièce, puis Entrée pour valider.</p>
                    <div className="pz-scene">
                      <img className="pz-fond" alt="" draggable={false} hidden />{" "}
                      <img className="pz-piece" alt="" draggable={false} hidden />
                      <div className="pz-voile" aria-hidden="true"><span className="pz-coche">
                          <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                        </span><span>Vérification réussie</span></div>
                      <div className="pz-etat" role="status" aria-live="polite">{" "}<span className="pz-icone" aria-hidden="true" />{" "}<span className="pz-texte">Chargement du puzzle…</span>{" "}<button className="pz-reessayer" type="button" hidden>Réessayer</button>{" "}</div>
                    </div>
                    <div className="pz-piste">
                      <div className="pz-remplissage" aria-hidden="true" />
                      <span className="pz-piste-texte" aria-hidden="true">Faites glisser la pièce du puzzle au bon endroit</span>
                      <div className="pz-poignee" role="slider" tabIndex={-1} aria-label="Position de la pièce du puzzle" aria-describedby="pz-consigne" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-disabled="true">
                        <svg className="pz-fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h9V5l7 7-7 7v-4.5H4z" /></svg>
                        <svg className="pz-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                      </div>
                    </div>
                    <p className="pz-msg" role="alert" hidden />
                    <div className="pz-pied">
                      <button className="pz-recharger" type="button" disabled title="Nouvelle image" aria-label="Nouvelle image">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
                      </button>
                      <a className="pz-signaler" href="mailto:info@pim-industrie.fr?subject=Probl%C3%A8me%20avec%20la%20v%C3%A9rification%20anti-robot" title="Signaler un problème" aria-label="Signaler un problème avec la vérification">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4" /><path d="M5 4h12l-2.5 4L17 12H5" /></svg>
                      </a>
                      <span className="pz-id" title="Identifiant de l’image (à citer en cas de problème)" />
                    </div>
                  </div>
                </div>
                <p className="note full">* Champs obligatoires. Vos informations servent uniquement à répondre à votre demande.{" "}<Link className="link" href="/pages/legal/confidentialite">Protection des données</Link></p>
                <div className="full"><button className="btn" type="submit">Envoyer le message</button></div>
              </form>
            </div>
          </div>
        </section>
        </Bloc>
        <Bloc id="b4">
        <section className="band" id="acces">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t26">Accès</T></p>
                <h2><T k="t27">Venir chez PIM Industrie</T></h2>
              </div>
              <p className="copy"><T k="t28">Impasse Kohlgaerten, 67390 Marckolsheim. Au cœur de l’Alsace, entre Strasbourg, Colmar et Bâle.</T></p>
            </div>
            <div className="travel">
              <article className="card">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" /></svg>
                </span>
                <h3><T k="t29">En avion</T></h3>
                <p><T k="t30">Aéroport de Strasbourg-Entzheim : environ 1 h</T><br /><T k="t31">EuroAirport Bâle-Mulhouse : environ 1 h</T></p>
              </article>
              <article className="card">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="13" rx="3" /><path d="M4 11h16" /><path d="M12 3v8" /><path d="m8 19-2 3" /><path d="m18 22-2-3" /><path d="M8 15h.01" /><path d="M16 15h.01" /></svg>
                </span>
                <h3><T k="t32">En train</T></h3>
                <p><T k="t33">Gare de Sélestat : environ 20 min</T><br /><T k="t34">Gare de Colmar : environ 30 min</T><br /><T k="t35">Gare de Strasbourg (TGV) : environ 45 min</T></p>
              </article>
              <article className="card">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" /><circle cx="7" cy="17" r="2" /><path d="M9 17h6" /><circle cx="17" cy="17" r="2" /></svg>
                </span>
                <h3><T k="t36">En voiture</T></h3>
                <p><T k="t37">Autoroute A35, sortie Sélestat, puis direction Marckolsheim.</T></p>
              </article>
            </div>
            <p className="note"><T k="t38">Temps estimés en voiture, depuis chaque aéroport ou gare jusqu’à l’atelier.</T></p>
          </div>
        </section>
        </Bloc>
        <Bloc id="b5">
        <section className="plain" id="acheteurs">
          <div className="wrap">
            <div className="split head">
              <div>
                <p className="k"><T k="t39">Pour les acheteurs</T></p>
                <h2><T k="t40">Ce qu’il faut savoir pour nous référencer.</T></h2>
              </div>
              <p className="copy"><T k="t41">Les informations clés pour votre dossier fournisseur. Les données légales (SIRET, TVA, RCS) sont dans les</T>{" "}<Lien k="l2" className="link" href="/pages/legal/mentions-legales"><T k="t42">mentions légales</T></Lien>.</p>
            </div>
            <div className="labels six">
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
                </span>
                <div>
                  <b><T k="t44">ISO 9001 depuis 2000</T></b>
                  <p><T k="t45">Système qualité certifié, traçabilité de chaque série.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M8.2 13.6 7 22l5-3 5 3-1.2-8.4" /></svg>
                </span>
                <div>
                  <b><T k="t46">EcoVadis Silver depuis 2018</T></b>
                  <p><T k="t47">Démarche RSE évaluée, membre fondateur d’AC:Tions en Centre Alsace.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4" /><path d="M12 11v10" /></svg>
                </span>
                <div>
                  <b><T k="t48">543 000 pièces par an</T></b>
                  <p><T k="t49">Dans un atelier de 4 500 m² à Marckolsheim, de la petite à la grande série.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="m8 11 2 2 4-4" /><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                </span>
                <div>
                  <b><T k="t50">100 % des pièces contrôlées</T></b>
                  <p><T k="t51">Test électrique et contrôle visuel avant chaque expédition.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.7a1 1 0 0 0-.2-.6l-3.5-4.3A1 1 0 0 0 17.5 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>
                </span>
                <div>
                  <b><T k="t52">Conditionnement adapté</T></b>
                  <p><T k="t53">Vrac, plateau thermoformé ou chargeur prêt pour votre chaîne de montage.</T></p>
                </div>
              </div>
              <div className="label">
                <span className="ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8" /></svg>
                </span>
                <div>
                  <b><T k="t54">Un service commercial</T></b>
                  <p><T k="t55">Réponse aux demandes de devis sous 48 h ouvrées, au 03 88 58 62 00 ou à info@pim-industrie.fr.</T></p>
                </div>
              </div>
            </div>
            <div className="actions"><Lien k="l3" className="btn" href="/pages/contact/contact"><T k="t56">Nous contacter</T></Lien><Lien k="l4" className="btn line" href="/pages/entreprise/prestations#parc"><T k="t57">Voir le parc machines</T></Lien></div>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
      <Bloc id="b1">
      <section className="closing">
        <div className="wrap">
          <p className="k"><T k="t58">Votre projet</T></p>
          <h2><T k="t59">Et si vous ajoutiez une touche d’exception ?</T></h2>
          <p><T k="t60">Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.</T></p>
          <div className="actions">{" "}<Lien k="l5" className="btn white" href="/pages/contact/contact"><T k="t61">Nous contacter</T></Lien>{" "}<a className="btn ghost" href="tel:+33388586200">03 88 58 62 00</a>{" "}</div>
        </div>
      </section>
      </Bloc>
    </>
  );
}
