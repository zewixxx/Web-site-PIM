/* Types de blocs que l'on peut ajouter à une page depuis l'administration, et description de leurs champs.
   Cette description pilote trois choses à la fois : le formulaire de l'éditeur, la vérification faite par le serveur
   (rien d'autre que les champs décrits ici n'est enregistré) et les valeurs proposées à l'ajout d'un bloc. */
import type { DonneesBloc } from "./types";

type Options = readonly (readonly [string, string])[];

interface Base {
  k: string;
  libelle: string;
  aide?: string;
}

export type Champ =
  | (Base & { type: "texte"; max?: number; defaut?: string; placeholder?: string })
  | (Base & { type: "zone"; max?: number; defaut?: string; lignes?: number })
  | (Base & { type: "riche"; max?: number; defaut?: string; lignes?: number })
  | (Base & { type: "choix"; options: Options; defaut: string })
  | (Base & { type: "nombre"; min: number; max: number; pas?: number; defaut: number; unite?: string })
  | (Base & { type: "case"; defaut: boolean })
  | (Base & { type: "image" })
  | (Base & { type: "lien" })
  | (Base & { type: "groupe" })
  | (Base & { type: "liste"; champs: Champ[]; max: number; nom: string; resume: string });

export interface TypeBloc {
  id: string;
  nom: string;
  description: string;
  rubrique: "Structure" | "Texte" | "Images et vidéo" | "Listes et cartes" | "Navigation";
  /** tracé d'icône (viewBox 24, trait) */
  icone: string;
  champs: Champ[];
  /** pas de choix de fond pour ce bloc (il a le sien) */
  sansFond?: boolean;
  /** contenu proposé à l'ajout */
  exemple?: DonneesBloc;
}

/* ---------- champs partagés ---------- */

export const OPTIONS_FOND: Options = [
  ["blanc", "Blanc"],
  ["gris", "Gris clair"],
  ["teinte", "Rose pâle"],
  ["bordeaux", "Bordeaux foncé"],
  ["rouge", "Couleur principale"],
];

export const OPTIONS_ESPACE: Options = [
  ["aucun", "Aucun"],
  ["petit", "Réduit"],
  ["normal", "Normal"],
  ["grand", "Large"],
];

export const OPTIONS_BOUTON: Options = [
  ["plein", "Plein"],
  ["contour", "Contour"],
  ["blanc", "Blanc (sur fond foncé)"],
  ["fantome", "Transparent (sur fond foncé)"],
];

const BOUTONS: Champ = {
  k: "boutons",
  type: "liste",
  libelle: "Boutons",
  nom: "bouton",
  resume: "texte",
  max: 4,
  champs: [
    { k: "texte", type: "texte", libelle: "Texte du bouton", max: 60, defaut: "En savoir plus" },
    { k: "lien", type: "lien", libelle: "Lien du bouton" },
    { k: "style", type: "choix", libelle: "Style", options: OPTIONS_BOUTON, defaut: "plein" },
  ],
};

const COMMUNS: Champ[] = [
  { k: "fond", type: "choix", libelle: "Couleur de fond", options: OPTIONS_FOND, defaut: "blanc" },
  { k: "espace", type: "choix", libelle: "Espace au-dessus et au-dessous", options: OPTIONS_ESPACE, defaut: "normal" },
  {
    k: "alignement",
    type: "choix",
    libelle: "Alignement",
    options: [
      ["gauche", "À gauche"],
      ["centre", "Centré"],
      ["droite", "À droite"],
    ],
    defaut: "gauche",
  },
  { k: "ancre", type: "texte", libelle: "Ancre (adresse interne du bloc)", max: 40, aide: "Permet un lien direct vers ce bloc : /ma-page#ancre. Lettres minuscules, chiffres et tirets." },
];

const ALIGNEMENT_2: Options = [
  ["gauche", "À gauche"],
  ["centre", "Centré"],
];

/* ---------- les blocs ---------- */

export const TYPES_BLOCS: TypeBloc[] = [
  {
    id: "hero",
    nom: "En-tête de page",
    description: "Titre principal de la page, introduction et boutons.",
    rubrique: "Structure",
    icone: "M3 5h18v6H3z M3 15h12 M3 19h8",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H1)", max: 160, defaut: "Titre de la page" },
      { k: "intro", type: "zone", libelle: "Introduction", max: 600, lignes: 3 },
      BOUTONS,
      { k: "image", type: "image", libelle: "Grande image sous le titre (facultatif)" },
      { k: "alignement", type: "choix", libelle: "Alignement", options: ALIGNEMENT_2, defaut: "gauche" },
    ],
    exemple: {
      surtitre: "Rubrique",
      titre: "Titre de la page",
      intro: "Une ou deux phrases pour présenter cette page.",
      boutons: [{ texte: "Nous contacter", lien: "/pages/contact/contact", style: "plein" }],
    },
  },
  {
    id: "texte",
    nom: "Texte",
    description: "Un titre et du texte mis en forme (gras, listes, liens), avec boutons facultatifs.",
    rubrique: "Texte",
    icone: "M4 6h16 M4 10h16 M4 14h10 M4 18h13",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre de section (H2)", max: 160 },
      { k: "texte", type: "riche", libelle: "Texte", max: 8000, lignes: 8 },
      BOUTONS,
      { k: "alignement", type: "choix", libelle: "Alignement", options: ALIGNEMENT_2, defaut: "gauche" },
      {
        k: "largeur",
        type: "choix",
        libelle: "Largeur du texte",
        options: [
          ["etroite", "Étroite (lecture confortable)"],
          ["normale", "Normale"],
          ["large", "Pleine largeur"],
        ],
        defaut: "normale",
      },
    ],
    exemple: {
      surtitre: "Surtitre",
      titre: "Un titre de section",
      texte: "Écrivez votre texte ici. Vous pouvez mettre du **gras**, de l’*italique* et des [liens](/pages/contact/contact).\n\nUne ligne vide sépare deux paragraphes.",
    },
  },
  {
    id: "image-texte",
    nom: "Image et texte",
    description: "Une photo à côté d'un texte, avec boutons.",
    rubrique: "Texte",
    icone: "M3 5h8v14H3z M14 7h7 M14 11h7 M14 15h5",
    champs: [
      { k: "image", type: "image", libelle: "Photo" },
      {
        k: "position",
        type: "choix",
        libelle: "Place de la photo",
        options: [
          ["droite", "À droite du texte"],
          ["gauche", "À gauche du texte"],
        ],
        defaut: "droite",
      },
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      { k: "texte", type: "riche", libelle: "Texte", max: 8000, lignes: 7 },
      BOUTONS,
      {
        k: "format",
        type: "choix",
        libelle: "Forme de la photo",
        options: [
          ["paysage", "Paysage"],
          ["carre", "Carrée"],
          ["portrait", "Portrait"],
          ["original", "Telle quelle (sans recadrage)"],
        ],
        defaut: "paysage",
      },
      {
        k: "alignementVertical",
        type: "choix",
        libelle: "Alignement vertical",
        options: [
          ["centre", "Centré"],
          ["haut", "En haut"],
        ],
        defaut: "centre",
      },
    ],
    exemple: {
      titre: "Un titre qui accompagne la photo",
      texte: "Décrivez ici le produit, le service ou l’atelier montré sur la photo.",
    },
  },
  {
    id: "banniere",
    nom: "Image avec texte dessus",
    description: "Une grande photo avec un titre posé dessus. Déplacez le texte où vous voulez.",
    rubrique: "Images et vidéo",
    icone: "M3 5h18v14H3z M7 12h7 M7 15h4",
    sansFond: true,
    champs: [
      { k: "image", type: "image", libelle: "Photo de fond" },
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre", max: 160, defaut: "Votre titre sur la photo" },
      { k: "texte", type: "zone", libelle: "Texte", max: 500, lignes: 3 },
      BOUTONS,
      { k: "x", type: "nombre", libelle: "Position du texte : horizontale", min: 0, max: 100, pas: 1, defaut: 50, unite: "%" },
      { k: "y", type: "nombre", libelle: "Position du texte : verticale", min: 0, max: 100, pas: 1, defaut: 55, unite: "%" },
      { k: "largeurTexte", type: "nombre", libelle: "Largeur du bloc de texte", min: 20, max: 100, pas: 5, defaut: 60, unite: "%" },
      {
        k: "alignement",
        type: "choix",
        libelle: "Alignement du texte",
        options: [
          ["gauche", "À gauche"],
          ["centre", "Centré"],
          ["droite", "À droite"],
        ],
        defaut: "centre",
      },
      {
        k: "tailleTitre",
        type: "choix",
        libelle: "Taille du titre",
        options: [
          ["petit", "Petit"],
          ["moyen", "Moyen"],
          ["grand", "Grand"],
        ],
        defaut: "moyen",
      },
      {
        k: "couleurTexte",
        type: "choix",
        libelle: "Couleur du texte",
        options: [
          ["blanc", "Blanc"],
          ["noir", "Noir"],
        ],
        defaut: "blanc",
      },
      { k: "voile", type: "nombre", libelle: "Assombrir la photo", min: 0, max: 90, pas: 5, defaut: 35, unite: "%" },
      { k: "hauteur", type: "nombre", libelle: "Hauteur de la bannière", min: 240, max: 900, pas: 10, defaut: 460, unite: "px" },
      { k: "pleineLargeur", type: "case", libelle: "Photo sur toute la largeur de l'écran", defaut: true },
    ],
    exemple: { titre: "Votre titre sur la photo", texte: "Un court texte d’accompagnement.", boutons: [{ texte: "En savoir plus", lien: "/pages/contact/contact", style: "blanc" }] },
  },
  {
    id: "image",
    nom: "Image seule",
    description: "Une photo, avec légende et lien facultatifs.",
    rubrique: "Images et vidéo",
    icone: "M4 4h16v16H4z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M20 15l-5-5L5 20",
    champs: [
      { k: "image", type: "image", libelle: "Photo" },
      { k: "legende", type: "texte", libelle: "Légende", max: 200 },
      { k: "lien", type: "lien", libelle: "Lien au clic (facultatif)" },
      {
        k: "largeur",
        type: "choix",
        libelle: "Largeur",
        options: [
          ["etroite", "Étroite"],
          ["contenu", "Largeur de la page"],
          ["pleine", "Bord à bord"],
        ],
        defaut: "contenu",
      },
      { k: "arrondi", type: "case", libelle: "Coins arrondis", defaut: true },
    ],
  },
  {
    id: "galerie",
    nom: "Galerie de photos",
    description: "Plusieurs photos en grille.",
    rubrique: "Images et vidéo",
    icone: "M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "images",
        type: "liste",
        libelle: "Photos",
        nom: "photo",
        resume: "legende",
        max: 24,
        champs: [
          { k: "image", type: "image", libelle: "Photo" },
          { k: "legende", type: "texte", libelle: "Légende", max: 120 },
        ],
      },
      {
        k: "colonnes",
        type: "choix",
        libelle: "Photos par ligne",
        options: [
          ["2", "2"],
          ["3", "3"],
          ["4", "4"],
          ["5", "5"],
        ],
        defaut: "3",
      },
      {
        k: "format",
        type: "choix",
        libelle: "Forme des photos",
        options: [
          ["paysage", "Paysage"],
          ["carre", "Carrées"],
          ["portrait", "Portrait"],
          ["original", "Telles quelles"],
        ],
        defaut: "paysage",
      },
    ],
  },
  {
    id: "video",
    nom: "Vidéo",
    description: "Une vidéo YouTube ou Vimeo.",
    rubrique: "Images et vidéo",
    icone: "M3 5h18v14H3z M10 9l5 3-5 3z",
    champs: [
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      { k: "url", type: "texte", libelle: "Adresse de la vidéo", max: 300, placeholder: "https://www.youtube.com/watch?v=…", aide: "Adresse YouTube ou Vimeo uniquement." },
      { k: "legende", type: "texte", libelle: "Légende", max: 200 },
      {
        k: "largeur",
        type: "choix",
        libelle: "Largeur",
        options: [
          ["etroite", "Étroite"],
          ["contenu", "Largeur de la page"],
        ],
        defaut: "contenu",
      },
    ],
  },
  {
    id: "cartes",
    nom: "Cartes",
    description: "Des cartes (photo, titre, texte, lien) en grille.",
    rubrique: "Listes et cartes",
    icone: "M3 4h8v7H3z M13 4h8v7h-8z M3 13h8v7H3z M13 13h8v7h-8z",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "cartes",
        type: "liste",
        libelle: "Cartes",
        nom: "carte",
        resume: "titre",
        max: 12,
        champs: [
          { k: "image", type: "image", libelle: "Photo" },
          { k: "titre", type: "texte", libelle: "Titre", max: 120, defaut: "Titre de la carte" },
          { k: "texte", type: "zone", libelle: "Texte", max: 400, lignes: 3 },
          { k: "lien", type: "lien", libelle: "Lien de la carte" },
          { k: "texteLien", type: "texte", libelle: "Texte du lien", max: 40, defaut: "En savoir plus" },
        ],
      },
      {
        k: "colonnes",
        type: "choix",
        libelle: "Cartes par ligne",
        options: [
          ["2", "2"],
          ["3", "3"],
          ["4", "4"],
        ],
        defaut: "3",
      },
    ],
    exemple: {
      titre: "Nos savoir-faire",
      cartes: [
        { titre: "Première carte", texte: "Un court texte.", texteLien: "En savoir plus" },
        { titre: "Deuxième carte", texte: "Un court texte.", texteLien: "En savoir plus" },
        { titre: "Troisième carte", texte: "Un court texte.", texteLien: "En savoir plus" },
      ],
    },
  },
  {
    id: "collection",
    nom: "Liste automatique de pages ou produits",
    description: "Affiche toutes les pages d'une catégorie. Les pages et produits que vous créez s'y ajoutent tout seuls.",
    rubrique: "Listes et cartes",
    icone: "M4 6h16 M4 12h16 M4 18h16 M2 6h.01 M2 12h.01 M2 18h.01",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      { k: "intro", type: "zone", libelle: "Introduction", max: 500, lignes: 2 },
      { k: "groupe", type: "groupe", libelle: "Catégorie à afficher" },
      {
        k: "colonnes",
        type: "choix",
        libelle: "Cartes par ligne",
        options: [
          ["2", "2"],
          ["3", "3"],
          ["4", "4"],
        ],
        defaut: "3",
      },
      { k: "max", type: "nombre", libelle: "Nombre maximum de cartes", min: 1, max: 48, pas: 1, defaut: 12 },
      { k: "texteLien", type: "texte", libelle: "Texte du lien des cartes", max: 40, defaut: "Découvrir" },
    ],
    exemple: { titre: "Nos produits" },
  },
  {
    id: "colonnes",
    nom: "Colonnes de texte",
    description: "Deux à quatre colonnes avec un titre et un texte.",
    rubrique: "Listes et cartes",
    icone: "M4 4h4v16H4z M10 4h4v16h-4z M16 4h4v16h-4z",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "elements",
        type: "liste",
        libelle: "Colonnes",
        nom: "colonne",
        resume: "titre",
        max: 8,
        champs: [
          { k: "titre", type: "texte", libelle: "Titre", max: 120, defaut: "Titre" },
          { k: "texte", type: "riche", libelle: "Texte", max: 2000, lignes: 4 },
        ],
      },
      {
        k: "colonnes",
        type: "choix",
        libelle: "Colonnes par ligne",
        options: [
          ["2", "2"],
          ["3", "3"],
          ["4", "4"],
        ],
        defaut: "3",
      },
      {
        k: "style",
        type: "choix",
        libelle: "Présentation",
        options: [
          ["simple", "Simple (filet rouge)"],
          ["cartes", "Cartes"],
          ["numerote", "Numérotées"],
        ],
        defaut: "simple",
      },
    ],
    exemple: {
      titre: "Nos engagements",
      elements: [
        { titre: "Qualité", texte: "Un texte court." },
        { titre: "Réactivité", texte: "Un texte court." },
        { titre: "Proximité", texte: "Un texte court." },
      ],
    },
  },
  {
    id: "tableau",
    nom: "Tableau de caractéristiques",
    description: "Une liste « caractéristique / valeur », idéale pour les spécifications d'un produit.",
    rubrique: "Listes et cartes",
    icone: "M3 4h18v16H3z M3 10h18 M10 4v16",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80, defaut: "Spécifications" },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160, defaut: "En bref" },
      { k: "intro", type: "zone", libelle: "Texte à côté du tableau", max: 600, lignes: 3 },
      BOUTONS,
      {
        k: "lignes",
        type: "liste",
        libelle: "Lignes du tableau",
        nom: "ligne",
        resume: "cle",
        max: 30,
        champs: [
          { k: "cle", type: "texte", libelle: "Caractéristique", max: 80, defaut: "Caractéristique" },
          { k: "valeur", type: "texte", libelle: "Valeur", max: 300, defaut: "Valeur" },
        ],
      },
    ],
    exemple: {
      surtitre: "Spécifications",
      titre: "En bref",
      intro: "Quantités et délais sont précisés au devis, selon la pièce et la série.",
      boutons: [{ texte: "Nous contacter", lien: "/pages/contact/contact", style: "plein" }],
      lignes: [
        { cle: "Matériaux", valeur: "À préciser" },
        { cle: "Épaisseur", valeur: "À préciser" },
        { cle: "Séries", valeur: "De la petite à la grande série" },
        { cle: "Délai de prototype", valeur: "Sur devis" },
      ],
    },
  },
  {
    id: "chiffres",
    nom: "Chiffres clés",
    description: "De grands chiffres avec leur légende.",
    rubrique: "Listes et cartes",
    icone: "M5 20V10 M12 20V4 M19 20v-7",
    champs: [
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "elements",
        type: "liste",
        libelle: "Chiffres",
        nom: "chiffre",
        resume: "valeur",
        max: 8,
        champs: [
          { k: "valeur", type: "texte", libelle: "Chiffre", max: 30, defaut: "100" },
          { k: "libelle", type: "texte", libelle: "Légende", max: 80, defaut: "Légende" },
        ],
      },
    ],
    exemple: {
      elements: [
        { valeur: "1961", libelle: "Année de création" },
        { valeur: "60+", libelle: "Collaborateurs" },
        { valeur: "100 %", libelle: "Fabriqué en Alsace" },
      ],
    },
  },
  {
    id: "faq",
    nom: "Questions fréquentes",
    description: "Des questions qui se déplient pour afficher la réponse.",
    rubrique: "Listes et cartes",
    icone: "M12 18h.01 M9.1 9a3 3 0 1 1 4.8 2.4c-.9.7-1.9 1.2-1.9 2.6 M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "questions",
        type: "liste",
        libelle: "Questions",
        nom: "question",
        resume: "question",
        max: 30,
        champs: [
          { k: "question", type: "texte", libelle: "Question", max: 200, defaut: "Votre question ?" },
          { k: "reponse", type: "riche", libelle: "Réponse", max: 3000, lignes: 4 },
        ],
      },
    ],
    exemple: { titre: "Questions fréquentes", questions: [{ question: "Une première question ?", reponse: "La réponse." }] },
  },
  {
    id: "liste",
    nom: "Liste à puces",
    description: "Une liste de points avec coches ou puces.",
    rubrique: "Texte",
    icone: "M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "elements",
        type: "liste",
        libelle: "Points",
        nom: "point",
        resume: "texte",
        max: 40,
        champs: [{ k: "texte", type: "texte", libelle: "Texte", max: 300, defaut: "Un point" }],
      },
      {
        k: "style",
        type: "choix",
        libelle: "Style",
        options: [
          ["coches", "Coches"],
          ["puces", "Puces"],
          ["numerotee", "Numérotée"],
        ],
        defaut: "coches",
      },
      {
        k: "colonnes",
        type: "choix",
        libelle: "Colonnes",
        options: [
          ["1", "1"],
          ["2", "2"],
        ],
        defaut: "1",
      },
    ],
    exemple: { titre: "Les points forts", elements: [{ texte: "Premier point" }, { texte: "Deuxième point" }, { texte: "Troisième point" }] },
  },
  {
    id: "citation",
    nom: "Citation",
    description: "Une phrase mise en avant, avec son auteur.",
    rubrique: "Texte",
    icone: "M7 7h4v4H7z M13 7h4v4h-4z M7 11c0 3-1 4-3 5 M13 11c0 3-1 4-3 5",
    champs: [
      { k: "texte", type: "zone", libelle: "Citation", max: 500, lignes: 3, defaut: "Une citation qui compte." },
      { k: "auteur", type: "texte", libelle: "Auteur", max: 80 },
      { k: "role", type: "texte", libelle: "Fonction ou société", max: 80 },
    ],
    exemple: { texte: "Une citation qui compte.", auteur: "Nom Prénom", role: "Société" },
  },
  {
    id: "logos",
    nom: "Logos",
    description: "Une grille de logos (clients, partenaires, labels).",
    rubrique: "Images et vidéo",
    icone: "M3 5h8v6H3z M13 5h8v6h-8z M3 13h8v6H3z M13 13h8v6h-8z",
    champs: [
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160 },
      {
        k: "logos",
        type: "liste",
        libelle: "Logos",
        nom: "logo",
        resume: "nom",
        max: 36,
        champs: [
          { k: "image", type: "image", libelle: "Logo" },
          { k: "nom", type: "texte", libelle: "Nom", max: 80 },
          { k: "lien", type: "lien", libelle: "Lien (facultatif)" },
        ],
      },
      {
        k: "colonnes",
        type: "choix",
        libelle: "Logos par ligne",
        options: [
          ["3", "3"],
          ["4", "4"],
          ["5", "5"],
          ["6", "6"],
        ],
        defaut: "5",
      },
    ],
  },
  {
    id: "boutons",
    nom: "Boutons",
    description: "Une rangée de boutons qui renvoient vers des pages.",
    rubrique: "Navigation",
    icone: "M4 8h16v8H4z M8 12h8",
    champs: [
      { ...(BOUTONS as Extract<Champ, { type: "liste" }>), max: 8 },
      {
        k: "alignement",
        type: "choix",
        libelle: "Alignement",
        options: [
          ["gauche", "À gauche"],
          ["centre", "Centré"],
          ["droite", "À droite"],
        ],
        defaut: "centre",
      },
    ],
    exemple: { boutons: [{ texte: "Nous contacter", lien: "/pages/contact/contact", style: "plein" }] },
  },
  {
    id: "appel",
    nom: "Bandeau d'appel à l'action",
    description: "Un grand bandeau coloré avec un message et des boutons (comme « Votre projet » en bas des pages).",
    rubrique: "Navigation",
    icone: "M3 7h18v10H3z M8 12h8",
    champs: [
      { k: "surtitre", type: "texte", libelle: "Surtitre", max: 80 },
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160, defaut: "Parlons de votre projet" },
      { k: "texte", type: "zone", libelle: "Texte", max: 500, lignes: 3 },
      BOUTONS,
    ],
    exemple: {
      fond: "bordeaux",
      surtitre: "Votre projet",
      titre: "Et si vous ajoutiez une touche d’exception ?",
      texte: "Ensemble, nous étudions votre projet et vous proposons une solution sur-mesure, adaptée à vos besoins. Nos devis sont gratuits.",
      boutons: [
        { texte: "Nous contacter", lien: "/pages/contact/contact", style: "blanc" },
        { texte: "03 88 58 62 00", lien: "tel:+33388586200", style: "fantome" },
      ],
    },
  },
  {
    id: "coordonnees",
    nom: "Coordonnées",
    description: "Adresse, téléphone et e-mail de l'entreprise (repris des réglages du site).",
    rubrique: "Navigation",
    icone: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    champs: [
      { k: "titre", type: "texte", libelle: "Titre (H2)", max: 160, defaut: "Nous contacter" },
      { k: "texte", type: "zone", libelle: "Texte", max: 400, lignes: 2 },
      BOUTONS,
    ],
  },
  {
    id: "separateur",
    nom: "Espace ou séparateur",
    description: "Un espace vide ou un filet pour aérer la page.",
    rubrique: "Structure",
    icone: "M4 12h16 M8 8l4-4 4 4 M8 16l4 4 4-4",
    sansFond: true,
    champs: [
      { k: "hauteur", type: "nombre", libelle: "Hauteur de l'espace", min: 8, max: 240, pas: 4, defaut: 48, unite: "px" },
      { k: "ligne", type: "case", libelle: "Afficher un filet", defaut: false },
    ],
  },
];

export const TYPE_PAR_ID: ReadonlyMap<string, TypeBloc> = new Map(TYPES_BLOCS.map((t) => [t.id, t]));

/** Identifiant d'un bloc neuf : « c » + 8 caractères hexadécimaux. */
export function nouvelIdBloc(): string {
  const octets = new Uint8Array(4);
  globalThis.crypto.getRandomValues(octets);
  return "c" + Array.from(octets, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const RUBRIQUES_BLOCS: TypeBloc["rubrique"][] = ["Structure", "Texte", "Images et vidéo", "Listes et cartes", "Navigation"];

/** Champs présents sur tous les blocs : fond (sauf exception), espace, ancre. */
export function champsCommuns(type: TypeBloc): Champ[] {
  return type.sansFond === true ? COMMUNS.filter((c) => c.k !== "fond") : COMMUNS;
}

function valeurParDefaut(champ: Champ): unknown {
  switch (champ.type) {
    case "texte":
    case "zone":
    case "riche":
      return champ.defaut ?? "";
    case "choix":
    case "nombre":
    case "case":
      return champ.defaut;
    case "liste":
      return [];
    default:
      return undefined;
  }
}

/** Valeurs d'un bloc neuf : défauts de chaque champ, puis contenu d'exemple du type. */
export function donneesParDefaut(type: TypeBloc): DonneesBloc {
  const sortie: DonneesBloc = {};
  for (const champ of [...type.champs, ...champsCommuns(type)]) {
    const v = valeurParDefaut(champ);
    if (v !== undefined) sortie[champ.k] = v;
  }
  return { ...sortie, ...structuredClone(type.exemple ?? {}) };
}

export function champsParDefaut(champs: Champ[]): DonneesBloc {
  const sortie: DonneesBloc = {};
  for (const champ of champs) {
    const v = valeurParDefaut(champ);
    if (v !== undefined) sortie[champ.k] = v;
  }
  return sortie;
}

/** Courte description d'un bloc dans la liste des blocs de la page. */
export function resumeBloc(type: string, donnees: DonneesBloc): string {
  const t = TYPE_PAR_ID.get(type);
  for (const cle of ["titre", "surtitre", "texte", "intro", "legende", "auteur"]) {
    const v = donnees[cle];
    if (typeof v === "string" && v.trim() !== "") return v.replace(/\s+/g, " ").trim().slice(0, 60);
  }
  return t?.nom ?? type;
}
