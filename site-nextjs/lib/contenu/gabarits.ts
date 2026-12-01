/* Modèles de départ proposés quand on crée une page ou un produit : une suite de blocs déjà remplis, à modifier. */
import { donneesParDefaut, nouvelIdBloc, TYPE_PAR_ID } from "./blocs";
import type { BlocPerso, DonneesBloc, ModelePage } from "./types";

export interface InfoGabarit {
  id: string;
  nom: string;
  description: string;
  modele: ModelePage;
}

export const GABARITS: InfoGabarit[] = [
  { id: "produit", nom: "Fiche produit", description: "En-tête, photo et description, tableau de caractéristiques, produits de la même gamme, bandeau de contact.", modele: "produit" },
  { id: "texte", nom: "Page de texte", description: "Un titre, du texte et un bandeau de contact. Pour une page d'information.", modele: "page" },
  { id: "rubrique", nom: "Page de rubrique", description: "Un titre suivi de la liste automatique des pages d'une catégorie.", modele: "page" },
  { id: "vitrine", nom: "Page vitrine", description: "Grande image avec titre, chiffres clés, cartes et bandeau de contact.", modele: "page" },
  { id: "vide", nom: "Page vide", description: "Seulement un titre : vous ajoutez les blocs que vous voulez.", modele: "page" },
];

interface Entree {
  titre: string;
  groupe: string;
  resume?: string;
  image?: string;
}

export interface FicheProduit {
  titre: string;
  famille: string;
  accroche: string;
  description: string;
  image?: string;
  lignes: { cle: string; valeur: string }[];
}

/** Fiche produit remplie avec les textes saisis : titre, famille, description, photo et caractéristiques. */
export function blocsFicheProduit(e: FicheProduit): BlocPerso[] {
  const photo = e.image !== undefined ? { src: e.image, alt: e.titre } : undefined;
  const contact = { texte: "Nous contacter", lien: "/pages/contact/contact", style: "plein" };
  const lignes = e.lignes.filter((l) => l.cle.trim() !== "" && l.valeur.trim() !== "");
  return [
    bloc("hero", { surtitre: e.famille, titre: e.titre, intro: e.accroche, boutons: [contact] }),
    bloc("image-texte", {
      image: photo,
      surtitre: "Ce que c’est",
      titre: e.titre,
      texte: e.description || e.accroche,
      boutons: [],
      fond: "blanc",
    }),
    ...(lignes.length > 0
      ? [bloc("tableau", { surtitre: "Spécifications", titre: "En bref", intro: "Quantités et délais sont précisés au devis, selon la pièce et la série.", boutons: [contact], lignes, fond: "gris" })]
      : []),
    bloc("collection", { surtitre: "Dans la même gamme", titre: "", groupe: e.famille, colonnes: "3", max: 6, texteLien: "Découvrir", fond: "blanc" }),
    bloc("appel"),
  ];
}

function bloc(type: string, surcharge: DonneesBloc = {}): BlocPerso {
  const t = TYPE_PAR_ID.get(type);
  if (t === undefined) throw new Error("Type de bloc inconnu : " + type);
  return { id: nouvelIdBloc(), type, donnees: { ...donneesParDefaut(t), ...surcharge } };
}

export function blocsDuGabarit(gabarit: string, e: Entree): BlocPerso[] {
  const photo = e.image !== undefined ? { src: e.image, alt: e.titre } : undefined;
  const contact = { texte: "Nous contacter", lien: "/pages/contact/contact", style: "plein" };
  const appel = bloc("appel");
  switch (gabarit) {
    case "produit":
      return [
        bloc("hero", { surtitre: e.groupe, titre: e.titre, intro: e.resume ?? "Présentez ce produit en une ou deux phrases.", boutons: [contact] }),
        bloc("image-texte", {
          image: photo,
          surtitre: "Ce que c’est",
          titre: "Description du produit",
          texte: "Décrivez ici le produit : à quoi il sert, comment il est fabriqué, ce qui le distingue.\n\n- Premier avantage\n- Deuxième avantage\n- Troisième avantage",
          boutons: [],
          fond: "blanc",
        }),
        bloc("tableau", { fond: "gris" }),
        ...(e.groupe !== "" ? [bloc("collection", { surtitre: "Dans la même gamme", titre: "", groupe: e.groupe, colonnes: "3", max: 6, fond: "blanc" })] : []),
        appel,
      ];
    case "texte":
      return [bloc("hero", { surtitre: e.groupe, titre: e.titre, intro: e.resume ?? "", boutons: [] }), bloc("texte"), appel];
    case "rubrique":
      return [bloc("hero", { surtitre: e.groupe, titre: e.titre, intro: e.resume ?? "", boutons: [] }), bloc("collection", { titre: "", groupe: e.groupe, fond: "blanc" }), appel];
    case "vitrine":
      return [
        bloc("banniere", { image: photo, titre: e.titre, texte: e.resume ?? "Un court texte d’accompagnement.", y: 60 }),
        bloc("chiffres", { fond: "blanc" }),
        bloc("cartes", { fond: "gris" }),
        appel,
      ];
    default:
      return [bloc("hero", { surtitre: e.groupe, titre: e.titre, intro: e.resume ?? "", boutons: [] })];
  }
}
