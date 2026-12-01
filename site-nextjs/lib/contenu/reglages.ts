/* Réglages du site modifiables dans l'administration : menu de l'en-tête, pied de page, couleur et logo.
   Les valeurs d'origine (celles du site d'avant l'administration) sont ici ; seules les différences sont enregistrées. */

export interface LienMenu {
  texte: string;
  href: string;
}

export interface ItemMenu extends LienMenu {
  /** repère de l'onglet allumé sur les pages codées (accueil, industrie, luxe…) */
  actif?: string;
  /** sous-menu déroulant */
  enfants?: LienMenu[];
}

export interface ColonnePied {
  titre: string;
  liens: LienMenu[];
}

export interface Reglages {
  entete?: {
    menu?: ItemMenu[];
    bouton?: LienMenu;
    telephone?: LienMenu;
    logo?: string;
  };
  pied?: {
    logo?: string;
    adresse?: string[];
    contacts?: LienMenu[];
    colonnes?: ColonnePied[];
    signature?: string;
    copyright?: string;
    legaux?: LienMenu[];
  };
  theme?: {
    /** couleur principale, « #rrggbb » */
    couleur?: string;
  };
}

export interface ReglagesEffectifs {
  entete: { menu: ItemMenu[]; bouton: LienMenu; telephone: LienMenu; logo: string };
  pied: { logo: string; adresse: string[]; contacts: LienMenu[]; colonnes: ColonnePied[]; signature: string; copyright: string; legaux: LienMenu[] };
  theme: { couleur: string };
}

export const COULEUR_ORIGINE = "#970232";
export const LOGO_ORIGINE = "/img/logo-pim-industrie.webp";

export const REGLAGES_ORIGINE: ReglagesEffectifs = {
  entete: {
    menu: [
      { texte: "Accueil", href: "/", actif: "accueil" },
      { texte: "À propos", href: "/pages/entreprise/a-propos", actif: "a-propos" },
      { texte: "Nos prestations", href: "/pages/entreprise/prestations", actif: "prestations" },
      { texte: "Industrie", href: "/pages/industrie/industrie", actif: "industrie" },
      { texte: "Luxe", href: "/pages/luxe/luxe", actif: "luxe" },
      { texte: "Réalisations", href: "/pages/entreprise/references", actif: "realisations" },
    ],
    bouton: { texte: "Nous contacter", href: "/pages/contact/contact" },
    telephone: { texte: "03 88 58 62 00", href: "tel:+33388586200" },
    logo: LOGO_ORIGINE,
  },
  pied: {
    logo: LOGO_ORIGINE,
    adresse: ["Impasse Kohlgaerten", "67390 Marckolsheim, France"],
    contacts: [
      { texte: "03 88 58 62 00", href: "tel:+33388586200" },
      { texte: "info@pim-industrie.fr", href: "mailto:info@pim-industrie.fr" },
      { texte: "Comment venir", href: "/pages/contact/contact#acces" },
      { texte: "LinkedIn", href: "https://www.linkedin.com/company/pim-industrie.com/" },
    ],
    colonnes: [
      {
        titre: "Industrie",
        liens: [
          { texte: "Claviers à membrane", href: "/pages/industrie/claviers/clavier-membrane" },
          { texte: "Circuits souples", href: "/pages/industrie/circuit-souple" },
          { texte: "Faces avant plastique", href: "/pages/industrie/face-avant-plastique" },
          { texte: "Façades et plaques métal", href: "/pages/industrie/facade-metal" },
          { texte: "Plaques constructeur", href: "/pages/industrie/plaque-constructeur" },
          { texte: "Le Lexan®", href: "/pages/industrie/lexan" },
          { texte: "Électronique imprimée", href: "/pages/industrie/electronique-imprimee" },
          { texte: "Domaines", href: "/pages/industrie/industrie#domaines" },
        ],
      },
      {
        titre: "Luxe & PLV",
        liens: [
          { texte: "Vins et spiritueux", href: "/pages/luxe/etiquette-vins-spiritueux" },
          { texte: "Parfums et cosmétiques", href: "/pages/luxe/insert-parfum-cosmetique" },
          { texte: "Dômage résine", href: "/pages/luxe/domage-resine" },
          { texte: "PLV", href: "/pages/luxe/plv" },
          { texte: "PLV lumineuse", href: "/pages/luxe/plv-lumineuse" },
          { texte: "Présentoirs plexiglas", href: "/pages/luxe/presentoir-plexiglas" },
        ],
      },
      {
        titre: "L’entreprise",
        liens: [
          { texte: "À propos", href: "/pages/entreprise/a-propos" },
          { texte: "Nous rejoindre", href: "/pages/entreprise/a-propos#rejoindre" },
          { texte: "Nos prestations", href: "/pages/entreprise/prestations" },
          { texte: "Le parc machines", href: "/pages/entreprise/prestations#parc" },
          { texte: "Gravure sur aluminium", href: "/pages/savoir-faire/gravure-aluminium" },
          { texte: "Réalisations", href: "/pages/entreprise/references" },
          { texte: "Guide : choisir son clavier", href: "/pages/ressources/guide-clavier-membrane" },
          { texte: "Glossaire", href: "/pages/ressources/glossaire" },
          { texte: "Nous contacter", href: "/pages/contact/contact" },
          { texte: "Particuliers", href: "/pages/contact/contact#particulier" },
        ],
      },
    ],
    signature: "Rendre la technologie invisible. Rendre l’expérience évidente.",
    copyright: "© PIM Industrie · Marckolsheim, depuis 1961 · ISO 9001 · EcoVadis Silver",
    legaux: [
      { texte: "Mentions légales", href: "/pages/legal/mentions-legales" },
      { texte: "Protection des données", href: "/pages/legal/confidentialite" },
      { texte: "CGV", href: "/pages/legal/cgv" },
      { texte: "CGA", href: "/pages/legal/cga" },
      { texte: "Plan du site", href: "/pages/legal/plan-du-site" },
    ],
  },
  theme: { couleur: COULEUR_ORIGINE },
};

/** Réglages saisis, complétés par les valeurs d'origine. */
export function reglagesEffectifs(saisis: Reglages | undefined): ReglagesEffectifs {
  const o = REGLAGES_ORIGINE;
  return {
    entete: {
      menu: saisis?.entete?.menu ?? o.entete.menu,
      bouton: saisis?.entete?.bouton ?? o.entete.bouton,
      telephone: saisis?.entete?.telephone ?? o.entete.telephone,
      logo: saisis?.entete?.logo ?? o.entete.logo,
    },
    pied: {
      logo: saisis?.pied?.logo ?? o.pied.logo,
      adresse: saisis?.pied?.adresse ?? o.pied.adresse,
      contacts: saisis?.pied?.contacts ?? o.pied.contacts,
      colonnes: saisis?.pied?.colonnes ?? o.pied.colonnes,
      signature: saisis?.pied?.signature ?? o.pied.signature,
      copyright: saisis?.pied?.copyright ?? o.pied.copyright,
      legaux: saisis?.pied?.legaux ?? o.pied.legaux,
    },
    theme: { couleur: saisis?.theme?.couleur ?? o.theme.couleur },
  };
}

/** Variables CSS de la couleur principale (vide tant que la couleur d'origine est conservée). */
export function cssTheme(couleur: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(couleur) || couleur.toLowerCase() === COULEUR_ORIGINE) return "";
  return `:root{--pim:${couleur};--pim-dark:color-mix(in srgb,${couleur} 72%,#000);--pim-tint:color-mix(in srgb,${couleur} 8%,#fff);--pim-soft:color-mix(in srgb,${couleur} 28%,#fff)}`;
}
