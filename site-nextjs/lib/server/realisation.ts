/* Ce que montre l'écran d'une réalisation (Administration › Réalisations) : chaque emplacement de photo, ce qu'il affiche
   dans le brouillon, et s'il reste à publier. Les règles d'affichage sont celles du site (images.ts, produits-domaines.ts). */
import "server-only";
import { DOMAINES, type Domaine } from "@/lib/contenu/domaines";
import { cleImage, imageEffective, ROUTE_IMAGES, srcAffichee } from "@/lib/contenu/images";
import { imageDuVolet, libelleProduit, photosOrigine, produitDansDomaine, PRODUITS_CODES } from "@/lib/contenu/produits-domaines";
import { tuileProduit } from "@/lib/contenu/tuiles-domaines";
import { imageDansLaListe, ROUTE_LISTE_REALISATIONS } from "@/lib/contenu/tuiles-realisations";
import type { ChampImage, Contenu } from "@/lib/contenu/types";
import { manifesteEditeur, type LieuPhoto } from "./contenu";

export interface PhotoFiche {
  lieu: LieuPhoto;
  src: string | null;
  /** différente de la photo d'origine (ou par défaut) de cet emplacement */
  modifiee: boolean;
  retiree: boolean;
  aPublier: boolean;
  largeur: number;
  hauteur: number;
  /** images ajoutées à côté (emplacements de la fiche seulement) */
  suite: string[];
}

export interface PhotoDePage extends PhotoFiche {
  titre: string;
  description: string;
}

export interface DomaineFiche {
  cle: string;
  libelle: string;
  route: string;
  present: boolean;
  /** photo du volet « Ce produit chez vous » (absente : la réalisation n'a pas de volets) */
  volet: PhotoFiche | null;
  vignette: PhotoFiche;
  texte: string;
  href: string;
}

export interface TexteFiche {
  k: string;
  libelle: string;
  groupe: string;
  valeur: string;
}

export interface FicheRealisation {
  route: string;
  libelle: string;
  /** fiche écrite dans le code (sinon : réalisation ajoutée depuis l'administration, composée dans l'éditeur) */
  codee: boolean;
  aPublier: boolean;
  photos: PhotoDePage[];
  domaines: DomaineFiche[];
  textes: TexteFiche[];
}

const miniature = (src: string): string => src.replace(/^(\/media\/[a-f0-9]{24})\.webp$/, "$1-800.webp");

function emplacement(pages: Contenu["pages"], route: string, champ: ChampImage): Omit<PhotoFiche, "aPublier"> {
  const locale = pages[route]?.images?.[champ.k];
  const { modif } = imageEffective(locale, pages[ROUTE_IMAGES]?.images?.[cleImage(champ)]);
  const retiree = modif?.masquee === true;
  return {
    lieu: { type: "image", k: champ.k },
    src: srcAffichee(modif, champ, true),
    modifiee: !retiree && (modif?.media !== undefined || (modif?.src !== undefined && modif.src !== champ.src)),
    retiree,
    largeur: champ.width,
    hauteur: champ.height,
    suite: (locale?.suite ?? []).map((s) => (s.media !== undefined ? `/media/${s.media}-800.webp` : (s.src ?? ""))),
  };
}

const differe = (a: Omit<PhotoFiche, "aPublier">, b: Omit<PhotoFiche, "aPublier">): boolean => a.src !== b.src || a.retiree !== b.retiree || a.suite.join("|") !== b.suite.join("|");

function photoImage(brouillon: Contenu, publie: Contenu, route: string, champ: ChampImage): PhotoFiche {
  const a = emplacement(brouillon.pages, route, champ);
  return { ...a, aPublier: differe(a, emplacement(publie.pages, route, champ)) };
}

/** Un domaine d'une réalisation : présence, photo du volet, vignette, texte. */
export function domaineFiche(brouillon: Contenu, publie: Contenu, route: string, domaine: Domaine): DomaineFiche {
  const b = produitDansDomaine(brouillon.pages, route, domaine);
  const p = produitDansDomaine(publie.pages, route, domaine);
  const entree = brouillon.pages[route]?.domaines?.[domaine.route];
  /* « retirée du site » ne change pas les domaines réglés */
  const present = entree?.absent !== true && (b.prevu || entree !== undefined);
  const origine = photosOrigine(brouillon.pages, route, domaine);

  let volet: PhotoFiche | null = null;
  if (b.volet) {
    const k = imageDuVolet(route, domaine.cle)?.k;
    const champ = k === undefined ? undefined : manifesteEditeur(route)?.images.find((i) => i.k === k);
    if (champ !== undefined) volet = photoImage(brouillon, publie, route, champ);
    else {
      const code = PRODUITS_CODES[route];
      const cadre = code?.volets[domaine.cle]?.image ?? code?.base;
      volet = {
        lieu: { type: "volet", domaine: domaine.cle },
        src: b.photo === null ? null : miniature(b.photo.src),
        modifiee: b.photo?.src !== origine.photo?.src,
        retiree: false,
        aPublier: b.photo?.src !== p.photo?.src,
        largeur: cadre?.width ?? 1280,
        hauteur: cadre?.height ?? 720,
        suite: [],
      };
    }
  }

  const tuile = tuileProduit(route, domaine.route);
  return {
    cle: domaine.cle,
    libelle: domaine.libelle,
    route: domaine.route,
    present,
    volet,
    vignette: {
      lieu: { type: "vignette", domaine: domaine.cle },
      src: b.vignette === null ? null : miniature(b.vignette.src),
      modifiee: b.vignette?.src !== origine.vignette?.src,
      retiree: b.vignette === null && b.vignetteChoisie,
      aPublier: b.vignette?.src !== p.vignette?.src,
      largeur: tuile?.image.width ?? 1600,
      hauteur: tuile?.image.height ?? 1200,
      suite: [],
    },
    texte: b.texte.valeur,
    href: b.href,
  };
}

export function ficheRealisation(brouillon: Contenu, publie: Contenu, route: string, modifiees: readonly string[]): FicheRealisation {
  const champs = manifesteEditeur(route);
  const code = PRODUITS_CODES[route];
  const imagesDeVolets = new Set(DOMAINES.flatMap((d) => imageDuVolet(route, d.cle)?.k ?? []));
  const textesDeVolets = new Set(Object.values(code?.volets ?? {}).flatMap((v) => v.texte?.k ?? []));
  const section = (id: string) => champs?.blocs.find((b) => b.id === id)?.libelle ?? "Page";

  const dePage = (champs?.images ?? []).filter((i) => !imagesDeVolets.has(i.k));
  const photos = dePage.map((champ): PhotoDePage => {
    const memeSection = dePage.filter((i) => i.bloc === champ.bloc);
    const rang = memeSection.length > 1 ? ` · photo ${memeSection.indexOf(champ) + 1}` : "";
    return { ...photoImage(brouillon, publie, route, champ), titre: section(champ.bloc) + rang, description: champ.alt };
  });
  /* photo de la tuile de cette réalisation sur la page Réalisations (liste des produits) */
  const kListe = imageDansLaListe(route);
  const champListe = kListe === undefined ? undefined : manifesteEditeur(ROUTE_LISTE_REALISATIONS)?.images.find((i) => i.k === kListe);
  if (champListe !== undefined) {
    const a = emplacement(brouillon.pages, ROUTE_LISTE_REALISATIONS, champListe);
    photos.push({ ...a, lieu: { type: "liste" }, suite: [], aPublier: differe(a, emplacement(publie.pages, ROUTE_LISTE_REALISATIONS, champListe)), titre: "Liste des réalisations", description: "Tuile de cette réalisation sur la page Réalisations (liste des produits)" });
  }
  const domaines = DOMAINES.map((d) => domaineFiche(brouillon, publie, route, d));
  const textes = (champs?.textes ?? [])
    .filter((t) => !textesDeVolets.has(t.k))
    .map((t) => ({ k: t.k, libelle: t.libelle, groupe: section(t.bloc), valeur: brouillon.pages[route]?.textes?.[t.k] ?? t.defaut }));

  return {
    route,
    libelle: champs?.libelle ?? libelleProduit(brouillon.pages, route),
    codee: champs !== undefined,
    aPublier: modifiees.includes(route) || [...photos, ...domaines.flatMap((d) => (d.present ? [d.vignette, ...(d.volet ? [d.volet] : [])] : []))].some((p) => p.aPublier),
    photos,
    domaines,
    textes,
  };
}
