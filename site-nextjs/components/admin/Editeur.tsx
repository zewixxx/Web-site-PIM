"use client";
/* eslint-disable react-hooks/refs -- l'éditeur pilote le document de l'aperçu (iframe) : ses références (cadre, historique, sélection en attente) ne servent qu'aux gestionnaires d'événements */
/* Éditeur d'une page, façon WordPress : la page s'affiche telle que les visiteurs la verront ; on clique sur un texte, une image,
   un lien ou un bloc pour le modifier dans le panneau de gauche, et le changement apparaît aussitôt sur la page.
   On peut aussi ajouter des blocs (texte, photos, image avec texte déplaçable, galerie, cartes…), les déplacer, les dupliquer
   et les supprimer ; sur une page créée dans l'administration, tout le contenu est fait de ces blocs.
   « Enregistrer le brouillon » (aussi automatique) garde le travail en privé ; rien n'est public avant « Publier ».
   Les repères cliquables (<pim-t>, <pim-b>, data-pim-*) ne sont présents que dans ce cadre d'aperçu (voir lib/contenu/champs.tsx). */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import RenduBloc, { type InfoPage } from "@/components/blocs/RenduBloc";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import { champsCommuns, donneesParDefaut, nouvelIdBloc, resumeBloc, TYPE_PAR_ID } from "@/lib/contenu/blocs";
import { cleImage, imageEffective, srcAffichee, styleCadre, type PorteeImage } from "@/lib/contenu/images";
import { domaineDuVolet } from "@/lib/contenu/produits-domaines";
import { lienValide } from "@/lib/contenu/liens";
import type { ReglagesEffectifs } from "@/lib/contenu/reglages";
import {
  LONGUEUR_ALT_MAX,
  LONGUEUR_DESCRIPTION_MAX,
  LONGUEUR_TEXTE_MAX,
  LONGUEUR_TITRE_MAX,
  type BlocPerso,
  type ChampImage,
  type ChampLien,
  type ChampTexte,
  type ContenuPage,
  type ImageModifiee,
  type MetaCreee,
  type PageManifeste,
} from "@/lib/contenu/types";
import BibliothequeBlocs from "./BibliothequeBlocs";
import CadrageImage, { type Cadrage } from "./CadrageImage";
import { Champs, SelecteurImage, SelecteurLien } from "./ChampsFormulaire";
import { FournisseurAdmin, useAdmin } from "./ContexteAdmin";

/** Autre page qui affiche la même image. */
export interface AutrePage {
  route: string;
  libelle: string;
  /** ce qui s'applique sur cette autre page (règle unique) : photo commune, photo propre, retirée… */
  etat?: PorteeImage;
}

/** État édité : la page, plus les images partagées (remplacées sur toutes les pages) qu'elle affiche. Un seul état pour que
 *  « Annuler » / « Rétablir » et l'enregistrement automatique couvrent les deux. */
type EtatPage = ContenuPage & { _partagees?: Record<string, ImageModifiee> };

interface Props {
  route: string;
  page: PageManifeste;
  initial: ContenuPage;
  /** remplacements partagés des images de cette page (clé : adresse d'origine) */
  partagees: Record<string, ImageModifiee>;
  /** pour chaque clé d'image de la page : les autres pages qui l'affichent */
  usages: Record<string, AutrePage[]>;
  csrf: string;
  nonPublie: boolean;
  /** page créée dans l'administration, pas encore publiée */
  jamaisPubliee: boolean;
  /** page d'une réalisation : sa fiche (Administration › Réalisations) est proposée en tête */
  realisation?: boolean;
  elementInitial?: string;
  catalogue: InfoPage[];
  groupes: string[];
  reglages: ReglagesEffectifs;
}

type Selection =
  | { type: "texte"; k: string; lien?: string }
  | { type: "image"; k: string; lien?: string }
  | { type: "lien"; k: string }
  | { type: "bloc"; id: string }
  | { type: "commun"; zone: string; href?: string }
  | null;
type Onglet = "element" | "page" | "blocs" | "contenus";
type Appareil = "ordinateur" | "tablette" | "mobile";
type Rect = { x: number; y: number; w: number; h: number };
type Repere =
  | { kind: "texte" | "image"; k: string; el: Element; lien?: string }
  | { kind: "lien"; k: string; el: Element }
  | { kind: "bloc"; id: string; el: Element }
  | { kind: "commun"; zone: string; el: Element }
  | null;
type Surcouche = { survol: (Rect & { nom: string }) | null; selection: Rect | null; bloc: (Rect & { id: string }) | null };

const sansVide = <T extends object>(o: T | undefined): T | undefined => (o !== undefined && Object.keys(o).length > 0 ? o : undefined);
const ESPACES_BORD = /^([ \t\r\n]*)[\s\S]*?([ \t\r\n]*)$/;
const LARGEURS: Record<Appareil, string> = { ordinateur: "100%", tablette: "820px", mobile: "390px" };
const STYLE_CADRE = `
pim-t, pim-b, pim-c { display: contents; }
pim-zone { display: none; }
pim-b[data-pim-masque] { display: none; }
html { scroll-behavior: auto !important; }
[data-pim-glisser] { cursor: move !important; user-select: none; -webkit-user-select: none; touch-action: none; outline: 1px dashed rgba(255,255,255,.7); outline-offset: 4px; }
[data-pim-glisser]:hover { outline: 2px dashed #fff; }
.pb-ban-texte.noir[data-pim-glisser] { outline-color: rgba(0,0,0,.5); }
`;
const NOMS_COMMUN: Record<string, string> = { entete: "En-tête et menu", pied: "Pied de page" };

const noeudElement = (cible: EventTarget | null): Element | null => {
  const n = cible as Node | null;
  if (n === null) return null;
  return n.nodeType === 1 ? (n as Element) : n.parentElement;
};

/** « /page/?x=1#ancre » -> « /page » */
const cheminDe = (href: string): string => href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

/** Rend visible un élément caché dans un volet replié (<details>), un onglet inactif ou une vue masquée de la page affichée. */
function reveler(el: Element): void {
  for (let n: Element | null = el; n !== null; n = n.parentElement) {
    if (n.tagName === "DETAILS" && !(n as HTMLDetailsElement).open) (n as HTMLDetailsElement).open = true;
    if (n.getAttribute("role") === "tabpanel" && n.id !== "" && !n.classList.contains("on")) {
      const onglet = n.ownerDocument.querySelector<HTMLElement>(`[role="tab"][aria-controls="${CSS.escape(n.id)}"]`);
      onglet?.click();
    }
    /* bloc caché qui s’ouvre par un bouton de la page (vues du parc machines : data-parc) */
    if ((n as HTMLElement).hidden && n.id !== "") n.ownerDocument.querySelector<HTMLElement>(`[data-parc="${CSS.escape(n.id)}"], [aria-controls="${CSS.escape(n.id)}"]`)?.click();
  }
}

function rectDe(r: DOMRect): Rect | null {
  return r.width === 0 && r.height === 0 ? null : { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
}

function rectChamp(el: Element): Rect | null {
  if (el.tagName === "IMG" || el.tagName === "A") return rectDe(el.getBoundingClientRect());
  const plage = el.ownerDocument.createRange();
  plage.selectNodeContents(el);
  return rectDe(plage.getBoundingClientRect());
}

/** Zone occupée par un bloc : l'union de ses éléments enfants (<pim-b> n'a pas de boîte propre). */
function rectBloc(el: Element): Rect | null {
  let haut = Infinity;
  let gauche = Infinity;
  let bas = -Infinity;
  let droite = -Infinity;
  for (const enfant of Array.from(el.children)) {
    const r = enfant.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    haut = Math.min(haut, r.top);
    gauche = Math.min(gauche, r.left);
    bas = Math.max(bas, r.bottom);
    droite = Math.max(droite, r.right);
  }
  return haut === Infinity ? null : { x: Math.round(gauche), y: Math.round(haut), w: Math.round(droite - gauche), h: Math.round(bas - haut) };
}

/** Ordre des blocs déplaçables : celui enregistré, complété par les blocs qui n'y figurent pas (nouveaux blocs ajoutés en fin). */
function ordreDe(c: ContenuPage, idsCodes: string[]): string[] {
  const base = [...idsCodes, ...(c.ajouts ?? []).map((b) => b.id)];
  const enregistre = (c.blocs?.ordre ?? []).filter((id) => base.includes(id));
  return [...enregistre, ...base.filter((id) => !enregistre.includes(id))];
}

const libelleAjout = (b: BlocPerso): string => {
  const t = TYPE_PAR_ID.get(b.type);
  const resume = resumeBloc(b.type, b.donnees);
  return t === undefined ? resume : resume === t.nom ? t.nom : `${t.nom} · ${resume}`;
};

export default function Editeur(props: Props) {
  return (
    <FournisseurAdmin csrf={props.csrf} pages={props.catalogue} groupes={props.groupes}>
      <EditeurInterne {...props} />
    </FournisseurAdmin>
  );
}

const LIBELLE_ETAT: Record<PorteeImage, string> = {
  retiree: "retirée de cette page",
  "retiree-partout": "retirée partout",
  page: "sa propre photo",
  partout: "photo commune",
  origine: "photo d’origine",
};

function EditeurInterne({ route, page, initial: initialPage, partagees: partageesInitiales, usages, csrf, nonPublie: nonPublieInitial, jamaisPubliee: jamaisInitial, realisation = false, elementInitial, catalogue, reglages }: Props) {
  const admin = useAdmin();
  const routeur = useRouter();
  const [initial] = useState<EtatPage>(() => (Object.keys(partageesInitiales).length > 0 ? { ...initialPage, _partagees: partageesInitiales } : initialPage));
  const [contenu, setContenu] = useState<EtatPage>(initial);
  const contenuRef = useRef<EtatPage>(initial);
  /* dernière version des images partagées connue du serveur : seules les différences sont envoyées */
  const partageesServeur = useRef<Record<string, ImageModifiee>>(partageesInitiales);
  const historique = useRef<{ passe: EtatPage[]; futur: EtatPage[]; dernier: number }>({ passe: [], futur: [], dernier: 0 });
  const [piles, setPiles] = useState({ passe: 0, futur: 0 });
  const [enregistre, setEnregistre] = useState(JSON.stringify(initial));
  const enregistreRef = useRef(enregistre);
  /* changement de page en cours (une seule fois) */
  const depart = useRef(false);
  /* image pour laquelle on a demandé « aussi ailleurs » : sans cela, toute modification ne touche que l'image choisie */
  const [aussiAilleurs, setAussiAilleurs] = useState("");
  const [choixPage, setChoixPage] = useState(false);
  const [menuAdmin, setMenuAdmin] = useState(false);
  /* emplacements dont l'image affichée au chargement n'est pas celle du code (pour savoir quoi rétablir dans l'aperçu) */
  /* images de l'aperçu dont l'éditeur a changé la source (suivi en mémoire : rien n'est ajouté au document de la page) */
  const touchees = useRef(new WeakSet<Element>());
  const modifieesAuChargement = useRef(new Set(page.images.filter((c) => imageEffective(initialPage.images?.[c.k], partageesInitiales[cleImage(c)]).modif?.media !== undefined || imageEffective(initialPage.images?.[c.k], partageesInitiales[cleImage(c)]).modif?.src !== undefined).map((c) => c.k)));
  const [message, setMessage] = useState<{ type: "ok" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  /* images dont les photos propres des autres pages ont été retirées pendant cette session (voir imposerPartout) */
  const [imposees, setImposees] = useState<ReadonlySet<string>>(() => new Set());
  const [attente, setAttente] = useState<{ champ: ChampImage; src: string; fichier?: File; objet?: boolean; ou: "partout" | "page"; format: { ratio: number; legende: string } } | null>(null);
  const [erreurCadrage, setErreurCadrage] = useState<string | null>(null);
  const [nonPublie, setNonPublie] = useState(nonPublieInitial);
  const [jamaisPubliee, setJamaisPubliee] = useState(jamaisInitial);
  const [onglet, setOnglet] = useState<Onglet>("element");
  const [selection, setSelection] = useState<Selection>(null);
  const [appareil, setAppareil] = useState<Appareil>("ordinateur");
  const [recherche, setRecherche] = useState("");
  const [apercuPret, setApercuPret] = useState(false);
  const [chargement, setChargement] = useState(0);
  const [surcouche, setSurcouche] = useState<Surcouche>({ survol: null, selection: null, bloc: null });
  const [bibliotheque, setBibliotheque] = useState<{ apres?: string } | null>(null);
  const [hotes, setHotes] = useState<Record<string, Element>>({});
  const [nouvelleAdresse, setNouvelleAdresse] = useState(route);
  const cadre = useRef<HTMLIFrameElement>(null);
  const pointeur = useRef<{ cible: EventTarget | null; sortie: number }>({ cible: null, sortie: 0 });
  const appliques = useRef<{ textes: Set<string>; images: Set<string>; liens: Set<string> }>({ textes: new Set(), images: new Set(), liens: new Set() });
  const dernier = useRef("");
  const aSelectionner = useRef<string | null>(null);
  const estCreee = page.fichier === "";
  const urlApercu = route;
  const modifie = JSON.stringify(contenu) !== enregistre;

  const champsTexte = useMemo(() => new Map(page.textes.map((t) => [t.k, t])), [page]);
  const champsImage = useMemo(() => new Map(page.images.map((i) => [i.k, i])), [page]);
  const champsLien = useMemo(() => new Map((page.liens ?? []).map((l) => [l.k, l])), [page]);
  const blocPar = useMemo(() => new Map(page.blocs.map((b) => [b.id, b])), [page]);
  const mobiles = useMemo(() => page.blocs.filter((b) => b.ordonnable && !b.fixe), [page]);
  const idsCodes = useMemo(() => mobiles.map((b) => b.id), [mobiles]);
  const ajouts = useMemo(() => contenu.ajouts ?? [], [contenu.ajouts]);
  const ajoutPar = useMemo(() => new Map(ajouts.map((b) => [b.id, b])), [ajouts]);
  const ordre = useMemo(() => ordreDe(contenu, idsCodes), [contenu, idsCodes]);
  const masques = useMemo(() => new Set(contenu.blocs?.masques ?? []), [contenu.blocs?.masques]);
  const ctxApercu = useMemo(() => ({ apercu: true, catalogue, reglages, route }), [catalogue, reglages, route]);

  const doc = useCallback((): Document | null => {
    try {
      return cadre.current?.contentDocument ?? null;
    } catch {
      return null;
    }
  }, []);

  /* ---------- historique (annuler / rétablir) ---------- */

  /** Toute modification passe par ici : elle est mémorisée pour « Annuler » (les frappes rapprochées sont regroupées). */
  const modifier = useCallback((fn: (c: EtatPage) => EtatPage) => {
    const courant = contenuRef.current;
    const suivant = fn(courant);
    if (suivant === courant) return;
    const h = historique.current;
    const maintenant = Date.now();
    if (maintenant - h.dernier > 800 || h.passe.length === 0) {
      h.passe.push(courant);
      if (h.passe.length > 80) h.passe.shift();
    }
    h.dernier = maintenant;
    h.futur = [];
    contenuRef.current = suivant;
    setContenu(suivant);
    setPiles({ passe: h.passe.length, futur: 0 });
  }, []);

  const annuler = useCallback(() => {
    const h = historique.current;
    const avant = h.passe.pop();
    if (avant === undefined) return;
    h.futur.push(contenuRef.current);
    h.dernier = 0;
    contenuRef.current = avant;
    setContenu(avant);
    setPiles({ passe: h.passe.length, futur: h.futur.length });
  }, []);

  const retablir = useCallback(() => {
    const h = historique.current;
    const apres = h.futur.pop();
    if (apres === undefined) return;
    h.passe.push(contenuRef.current);
    h.dernier = 0;
    contenuRef.current = apres;
    setContenu(apres);
    setPiles({ passe: h.passe.length, futur: h.futur.length });
  }, []);

  /* ---------- aperçu du brouillon dans le cadre ---------- */

  useEffect(() => {
    let actif = true;
    void appelerApi("/admin/api/apercu", csrf, { action: "activer" }).then((r) => {
      if (!actif) return;
      if (r.ok) setApercuPret(true);
      else setMessage({ type: "erreur", texte: r.message ?? "Aperçu indisponible." });
    });
    return () => {
      actif = false;
    };
  }, [csrf]);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => {
      if (!depart.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", avertir);
    return () => window.removeEventListener("beforeunload", avertir);
  }, [modifie]);

  /* ---------- enregistrement, publication ---------- */

  const enregistrer = useCallback(
    async (auto = false): Promise<boolean> => {
      const etat = contenuRef.current;
      const envoye = JSON.stringify(etat);
      const { _partagees: voulues = {}, ...pageSeule } = etat;
      /* images partagées changées depuis le dernier enregistrement (null : retour à l'image d'origine partout) */
      const avant = partageesServeur.current;
      const changements: Record<string, ImageModifiee | null> = {};
      for (const cle of new Set([...Object.keys(avant), ...Object.keys(voulues)])) {
        if (JSON.stringify(avant[cle] ?? null) !== JSON.stringify(voulues[cle] ?? null)) changements[cle] = voulues[cle] ?? null;
      }
      setOccupe(true);
      const r = await appelerApi("/admin/api/page", csrf, { route, contenu: pageSeule, partagees: changements });
      setOccupe(false);
      if (!r.ok) {
        setMessage({ type: "erreur", texte: r.message ?? "Enregistrement impossible." });
        return false;
      }
      partageesServeur.current = voulues;
      enregistreRef.current = envoye;
      /* ce qui a été envoyé sert de référence : le serveur peut écarter une saisie incomplète (lien en cours de frappe…),
         mais on ne remplace jamais ce que l'administrateur est en train d'écrire */
      setEnregistre(envoye);
      setNonPublie(true);
      setMessage(auto ? null : { type: "ok", texte: "Brouillon enregistré." });
      return true;
    },
    [csrf, route],
  );

  useEffect(() => {
    if (!modifie || occupe) return;
    const minuteur = window.setTimeout(() => void enregistrer(true), 2500);
    return () => window.clearTimeout(minuteur);
  }, [modifie, occupe, contenu, enregistrer]);

  const actions = useRef<{
    enregistrer: (auto?: boolean) => Promise<boolean>;
    selectionner: (s: Selection, defiler?: boolean) => void;
    annuler: () => void;
    retablir: () => void;
    positionTexte: (id: string, x: number, y: number) => void;
    ouvrir: (href: string) => void;
  }>({ enregistrer, selectionner: () => undefined, annuler, retablir, positionTexte: () => undefined, ouvrir: () => undefined });
  useEffect(() => {
    actions.current.enregistrer = enregistrer;
    actions.current.annuler = annuler;
    actions.current.retablir = retablir;
  });

  const raccourci = useCallback((e: KeyboardEvent) => {
    const touche = e.key.toLowerCase();
    const cible = e.target as HTMLElement | null;
    const saisie = cible !== null && (cible.tagName === "INPUT" || cible.tagName === "TEXTAREA" || cible.tagName === "SELECT");
    if ((e.ctrlKey || e.metaKey) && touche === "s") {
      e.preventDefault();
      void actions.current.enregistrer();
    } else if ((e.ctrlKey || e.metaKey) && touche === "z" && !saisie) {
      e.preventDefault();
      if (e.shiftKey) actions.current.retablir();
      else actions.current.annuler();
    } else if ((e.ctrlKey || e.metaKey) && touche === "y" && !saisie) {
      e.preventDefault();
      actions.current.retablir();
    } else if (e.key === "Escape" && !saisie) actions.current.selectionner(null);
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", raccourci);
    return () => window.removeEventListener("keydown", raccourci);
  }, [raccourci]);

  async function publier() {
    if (modifie && !(await enregistrer())) return;
    if (!(await confirmer("Les modifications seront visibles par tous les visiteurs.", { titre: "Publier cette page ?", confirmer: "Publier" }))) return;
    setOccupe(true);
    const r = await appelerApi("/admin/api/publier", csrf, { route });
    setOccupe(false);
    if (!r.ok) {
      setMessage({ type: "erreur", texte: r.message ?? "Publication impossible." });
      return;
    }
    setNonPublie(false);
    setJamaisPubliee(false);
    setMessage({ type: "ok", texte: Array.isArray(r.pages) && r.pages.length > 0 ? "Page publiée : elle est en ligne." : "Rien à publier : la page est déjà à jour." });
  }

  async function abandonner() {
    if (!(await confirmer("Les modifications non publiées de cette page seront perdues.", { titre: "Revenir à la version publiée ?", confirmer: "Annuler les modifications", danger: true }))) return;
    const r = await appelerApi("/admin/api/annuler", csrf, { route });
    if (r.ok) {
      depart.current = true;
      window.location.reload();
    } else setMessage({ type: "erreur", texte: r.message ?? "Échec." });
  }

  async function supprimerPage() {
    const compte = await appelerApi("/admin/api/pages", csrf, { action: "compter", route });
    const liens = typeof compte.liens === "number" ? compte.liens : 0;
    const avertissement = liens > 0 ? ` ${liens} lien${liens > 1 ? "s" : ""} (menus, boutons, pied de page…) mène${liens > 1 ? "nt" : ""} à cette page : ${liens > 1 ? "ils" : "il"} ne ${liens > 1 ? "fonctionneront" : "fonctionnera"} plus.` : "";
    if (
      !(await confirmer(`La page « ${page.libelle} » sera supprimée du site immédiatement.${avertissement} Une copie reste dans « Versions » si elle était publiée.`, {
        titre: "Supprimer cette page ?",
        confirmer: "Supprimer",
        danger: true,
      }))
    )
      return;
    const r = await appelerApi("/admin/api/pages", csrf, { action: "supprimer", route });
    if (!r.ok) {
      setMessage({ type: "erreur", texte: r.message ?? "Suppression impossible." });
      return;
    }
    setEnregistre(JSON.stringify(contenuRef.current));
    routeur.push("/admin/pages");
  }

  async function dupliquerPage() {
    if (modifie && !(await enregistrer())) return;
    const r = await appelerApi("/admin/api/pages", csrf, { action: "dupliquer", route, titre: `${page.libelle} (copie)` });
    if (!r.ok || typeof r.route !== "string") {
      setMessage({ type: "erreur", texte: r.message ?? "Duplication impossible." });
      return;
    }
    setEnregistre(JSON.stringify(contenuRef.current));
    routeur.push("/admin/editer?page=" + encodeURIComponent(r.route));
  }

  async function changerAdresse() {
    if (modifie && !(await enregistrer())) return;
    const r = await appelerApi("/admin/api/pages", csrf, { action: "renommer", route, nouvelle: nouvelleAdresse.trim() });
    if (!r.ok || typeof r.route !== "string") {
      setMessage({ type: "erreur", texte: r.message ?? "Changement d'adresse impossible." });
      return;
    }
    setEnregistre(JSON.stringify(contenuRef.current));
    routeur.push("/admin/editer?page=" + encodeURIComponent(r.route));
  }

  /* ---------- modifications ---------- */

  const creee: MetaCreee | undefined = contenu.creee;
  const partagees = useMemo(() => contenu._partagees ?? {}, [contenu._partagees]);
  const majCreee = (partie: Partial<MetaCreee>) => modifier((c) => (c.creee === undefined ? c : { ...c, creee: { ...c.creee, ...partie } }));

  const defautTitreSeo = estCreee ? `${creee?.titre ?? page.libelle} | PIM Industrie` : (page.seo?.title ?? "");
  const defautDescriptionSeo = estCreee ? (creee?.resume ?? "") : (page.seo?.description ?? "");

  const majSeo = (cle: "title" | "description", valeur: string, defaut: string) =>
    modifier((c) => {
      const seo = { ...c.seo };
      if (valeur.trim() === "" || valeur === defaut) delete seo[cle];
      else seo[cle] = valeur;
      return { ...c, seo: sansVide(seo) };
    });

  const majTexte = (champ: ChampTexte, valeur: string) =>
    modifier((c) => {
      const textes = { ...c.textes };
      if (valeur === champ.defaut) delete textes[champ.k];
      else textes[champ.k] = valeur;
      return { ...c, textes: sansVide(textes) };
    });

  const masquerTexte = (champ: ChampTexte, masque: boolean) =>
    modifier((c) => {
      const masques = new Set(c.textesMasques ?? []);
      if (masque) masques.add(champ.k);
      else masques.delete(champ.k);
      return { ...c, textesMasques: masques.size > 0 ? [...masques] : undefined };
    });

  /** Modifie un emplacement d'image, selon la règle unique (lib/contenu/images.ts). Chaque emplacement est indépendant
   *  (`page`) ; `partout` n'est employé que si on l'a demandé pour toutes les pages qui montrent la même image. */
  const majImage = (
    champ: ChampImage,
    partie: { media?: string | null; src?: string | null; alt?: string; masquee?: boolean | null; reinitialiser?: "page" | "partout" },
    ou: "partout" | "page" = "page",
  ) =>
    modifier((c) => {
      const cle = cleImage(champ);
      const images = { ...c.images };
      const communes = { ...c._partagees };
      const locale: ImageModifiee = { ...images[champ.k] };
      if (partie.masquee === true) {
        const suite = locale.suite !== undefined ? { suite: locale.suite } : {};
        if (ou === "page") images[champ.k] = { masquee: true, ...suite };
        else {
          /* retirée de toutes les pages : la photo propre à cette page part aussi (les autres pages : côté serveur) */
          communes[cle] = { masquee: true };
          if (locale.suite !== undefined) images[champ.k] = suite;
          else delete images[champ.k];
        }
        const retiree: EtatPage = { ...c, images: sansVide(images), _partagees: sansVide(communes) };
        if (retiree.images === undefined) delete retiree.images;
        return retiree;
      }
      if (partie.masquee === null) {
        delete locale.masquee;
        if (communes[cle]?.masquee === true) {
          if (ou === "partout") delete communes[cle];
          /* retirée partout : on la remet ici seulement */
          else Object.assign(locale, { src: champ.src });
        }
      }
      if (partie.reinitialiser !== undefined) {
        delete locale.media;
        delete locale.src;
        delete locale.masquee;
        delete locale.alt;
        if (partie.reinitialiser === "partout") delete communes[cle];
        else if (communes[cle] !== undefined) locale.src = champ.src;
      }
      if (partie.media !== undefined || partie.src !== undefined) {
        delete locale.masquee;
        const photo: ImageModifiee | null = typeof partie.media === "string" ? { media: partie.media } : typeof partie.src === "string" ? { src: partie.src } : null;
        delete locale.media;
        delete locale.src;
        if (ou === "partout") {
          if (photo === null) delete communes[cle];
          else communes[cle] = communes[cle]?.alt !== undefined ? { ...photo, alt: communes[cle].alt } : photo;
        } else if (photo !== null) Object.assign(locale, photo);
      }
      if (partie.alt !== undefined) {
        /* le texte alternatif suit la photo : commun si la photo est commune, sinon propre à la page */
        if (ou === "partout" && imageEffective(locale, communes[cle]).portee === "partout" && locale.alt === undefined) {
          const commune: ImageModifiee = { ...communes[cle] };
          if (partie.alt === champ.alt) delete commune.alt;
          else commune.alt = partie.alt;
          communes[cle] = commune;
        } else if (partie.alt === champ.alt) delete locale.alt;
        else locale.alt = partie.alt;
      }
      if (locale.masquee !== true && locale.media === undefined && locale.src === undefined && locale.alt === undefined && locale.suite === undefined) delete images[champ.k];
      else images[champ.k] = locale;
      const suivant: EtatPage = { ...c, images: sansVide(images), _partagees: sansVide(communes) };
      if (suivant.images === undefined) delete suivant.images;
      if (suivant._partagees === undefined) delete suivant._partagees;
      return suivant;
    });

  const alignerBloc = (id: string, align: "gauche" | "centre" | "droite") =>
    modifier((c) => {
      const alignements = { ...(c.blocs?.align ?? {}) };
      if (align === "gauche") delete alignements[id];
      else alignements[id] = align;
      return { ...c, blocs: { ...c.blocs, align: Object.keys(alignements).length > 0 ? alignements : undefined } };
    });

  const majLien = (champ: ChampLien, href: string) =>
    modifier((c) => {
      const liens = { ...c.liens };
      if (href === champ.defaut || href.trim() === "") delete liens[champ.k];
      else liens[champ.k] = { href };
      return { ...c, liens: sansVide(liens) };
    });

  /** Format de l'emplacement tel qu'il est affiché dans l'aperçu (le CSS de la page peut différer des dimensions du code). */
  const formatAffiche = (champ: ChampImage): { ratio: number; legende: string } => {
    let el: Element | undefined;
    try {
      const tous = Array.from(cadre.current?.contentDocument?.querySelectorAll<HTMLElement>("img[data-pim-k]") ?? []).filter((e) => e.dataset.pimR === route && e.dataset.pimK === champ.k);
      /* image dans une partie repliée de la page : on l’affiche pour mesurer son vrai format */
      if (tous.length > 0 && tous.every((e) => e.getBoundingClientRect().width === 0)) reveler(tous[0]);
      el = tous.find((e) => e.getBoundingClientRect().width > 0);
    } catch {
      el = undefined;
    }
    const r = el?.getBoundingClientRect();
    if (r !== undefined && r.width > 0 && r.height > 0) return { ratio: r.width / r.height, legende: `format de l’emplacement : ${Math.round(r.width)} × ${Math.round(r.height)} px à l’écran` };
    return { ratio: champ.width / Math.max(1, champ.height), legende: `${champ.width} × ${champ.height} px` };
  };

  /** Retire les photos propres des autres pages qui affichent cette image : elles suivent la règle commune (brouillon). */
  async function imposerPartout(cle: string) {
    setOccupe(true);
    const r = await appelerApi("/admin/api/images-partagees", csrf, { action: "imposer", cle, sauf: route });
    setOccupe(false);
    if (!r.ok) {
      setMessage({ type: "erreur", texte: r.message ?? "Modification impossible." });
      return;
    }
    setImposees((v) => new Set([...v, cle]));
    setMessage({ type: "ok", texte: "Les autres pages montrent maintenant la même photo (brouillon, à publier)." });
  }

  /** Seule l'image choisie change, sauf demande explicite pour les autres pages qui montrent la même photo. */
  const porteeDe = (champ: ChampImage): "partout" | "page" => ((usages[cleImage(champ)]?.length ?? 0) > 0 && aussiAilleurs === champ.k ? "partout" : "page");

  function fermerCadrage() {
    if (occupe) return;
    if (attente?.objet === true) URL.revokeObjectURL(attente.src);
    setAttente(null);
    setErreurCadrage(null);
  }

  function preparerFichier(champ: ChampImage, fichier: File) {
    if (!/^image\/(jpeg|png|webp)$/.test(fichier.type) && !/\.(jpe?g|png|webp)$/i.test(fichier.name)) {
      setMessage({ type: "erreur", texte: "Choisissez une image JPEG, PNG ou WebP." });
      return;
    }
    if (attente?.objet === true) URL.revokeObjectURL(attente.src);
    setErreurCadrage(null);
    setAttente({ champ, src: URL.createObjectURL(fichier), fichier, objet: true, ou: porteeDe(champ), format: formatAffiche(champ) });
  }

  async function choisirPourImage(champ: ChampImage) {
    const r = await admin.choisirImage();
    if (r === null) return;
    if (attente?.objet === true) URL.revokeObjectURL(attente.src);
    setErreurCadrage(null);
    setAttente({ champ, src: r.src, ou: porteeDe(champ), format: formatAffiche(champ) });
  }

  async function appliquerCadrage(cadrage: Cadrage) {
    if (attente === null || occupe) return;
    setOccupe(true);
    setErreurCadrage(null);
    setMessage(null);
    const form = new FormData();
    form.set("route", route);
    form.set("k", attente.champ.k);
    form.set("cadrage", JSON.stringify(cadrage));
    form.set("ratio", String(attente.format.ratio));
    if (attente.fichier !== undefined) form.set("fichier", attente.fichier);
    else form.set("source", attente.src);
    const rep = await appelerApi("/admin/api/image", csrf, form);
    setOccupe(false);
    if (!rep.ok || typeof rep.media !== "string") {
      const texte = rep.message ?? "Impossible d’adapter cette image à l’emplacement.";
      setErreurCadrage(texte);
      setMessage({ type: "erreur", texte });
      return;
    }
    majImage(attente.champ, { media: rep.media }, attente.ou);
    if (attente.objet === true) URL.revokeObjectURL(attente.src);
    setAttente(null);
  }

  /* ---------- blocs ---------- */

  const lignes = [...page.blocs.filter((b) => b.fixe).map((b) => ({ id: b.id, libelle: b.libelle, fixe: true, ordonnable: false, ajout: false })), ...ordre.map((id) => {
    const code = blocPar.get(id);
    if (code !== undefined) return { id, libelle: code.libelle, fixe: false, ordonnable: true, ajout: false };
    const perso = ajoutPar.get(id);
    return { id, libelle: perso === undefined ? id : libelleAjout(perso), fixe: false, ordonnable: true, ajout: true };
  }), ...page.blocs.filter((b) => !b.ordonnable && !b.fixe).map((b) => ({ id: b.id, libelle: b.libelle, fixe: false, ordonnable: false, ajout: false }))];

  const deplacer = (id: string, sens: -1 | 1) =>
    modifier((c) => {
      const base = ordreDe(c, idsCodes);
      const i = base.indexOf(id);
      const j = i + sens;
      if (i < 0 || j < 0 || j >= base.length) return c;
      const suivant = [...base];
      [suivant[i], suivant[j]] = [suivant[j], suivant[i]];
      return { ...c, blocs: { ...c.blocs, ordre: suivant } };
    });

  const basculer = (id: string) =>
    modifier((c) => {
      const suivant = new Set(c.blocs?.masques ?? []);
      if (suivant.has(id)) suivant.delete(id);
      else suivant.add(id);
      return { ...c, blocs: { ...c.blocs, masques: [...suivant] } };
    });

  const ajouterBloc = (type: string, apres?: string) => {
    const t = TYPE_PAR_ID.get(type);
    if (t === undefined) return;
    const bloc: BlocPerso = { id: nouvelIdBloc(), type, donnees: donneesParDefaut(t) };
    modifier((c) => {
      const base = ordreDe(c, idsCodes);
      const i = apres === undefined ? -1 : base.indexOf(apres);
      const suivant = i < 0 ? [...base, bloc.id] : [...base.slice(0, i + 1), bloc.id, ...base.slice(i + 1)];
      return { ...c, ajouts: [...(c.ajouts ?? []), bloc], blocs: { ...c.blocs, ordre: suivant } };
    });
    aSelectionner.current = bloc.id;
    setBibliotheque(null);
  };

  const supprimerBloc = async (id: string) => {
    if (!(await confirmer("Ce bloc sera retiré de la page (vous pourrez annuler avec Ctrl+Z).", { titre: "Supprimer ce bloc ?", confirmer: "Supprimer", danger: true }))) return;
    modifier((c) => {
      const restant = (c.ajouts ?? []).filter((b) => b.id !== id);
      const blocs: NonNullable<ContenuPage["blocs"]> = {};
      const ordreRestant = c.blocs?.ordre?.filter((x) => x !== id);
      const masquesRestants = c.blocs?.masques?.filter((x) => x !== id);
      if (ordreRestant !== undefined) blocs.ordre = ordreRestant;
      if (masquesRestants !== undefined && masquesRestants.length > 0) blocs.masques = masquesRestants;
      const suivant: ContenuPage = { ...c, blocs: sansVide(blocs) };
      if (restant.length > 0) suivant.ajouts = restant;
      else delete suivant.ajouts;
      return suivant;
    });
    setSelection(null);
  };

  const dupliquerBloc = (id: string) => {
    const source = contenuRef.current.ajouts?.find((b) => b.id === id);
    if (source === undefined) return;
    const copie: BlocPerso = { id: nouvelIdBloc(), type: source.type, donnees: structuredClone(source.donnees) };
    modifier((c) => {
      const base = ordreDe(c, idsCodes);
      const i = base.indexOf(id);
      return { ...c, ajouts: [...(c.ajouts ?? []), copie], blocs: { ...c.blocs, ordre: [...base.slice(0, i + 1), copie.id, ...base.slice(i + 1)] } };
    });
    aSelectionner.current = copie.id;
  };

  const majBloc = (id: string, donnees: BlocPerso["donnees"]) => modifier((c) => ({ ...c, ajouts: (c.ajouts ?? []).map((b) => (b.id === id ? { ...b, donnees } : b)) }));

  /* ---------- le cadre : repérage, sélection, application des changements ---------- */

  const elements = useCallback(
    (balise: string, cle: string, valeur: string): Element[] => Array.from(doc()?.querySelectorAll(balise) ?? []).filter((el) => (el as HTMLElement).dataset.pimR === route && (el as HTMLElement).dataset[cle] === valeur),
    [doc, route],
  );

  const reperer = useCallback(
    (cible: EventTarget | null): Repere => {
      const el = noeudElement(cible);
      if (el === null) return null;
      const commun = el.closest("pim-c") as HTMLElement | null;
      if (commun !== null) return { kind: "commun", zone: commun.dataset.pimZone ?? "entete", el };
      let champ = el.closest("pim-t, img[data-pim-k]");
      if (champ === null) {
        const internes = el.querySelectorAll("pim-t");
        const texte = (el.textContent ?? "").trim();
        if (internes.length === 1 && texte !== "" && texte === (internes[0].textContent ?? "").trim()) champ = internes[0];
      }
      if (champ !== null) {
        const d = (champ as HTMLElement).dataset;
        if (d.pimR !== route) return null;
        const lien = champ.closest("a[data-pim-l]")?.getAttribute("data-pim-l") ?? undefined;
        return { kind: champ.tagName === "IMG" ? "image" : "texte", k: d.pimK ?? "", el: champ, lien };
      }
      const a = el.closest("a[data-pim-l]") as HTMLElement | null;
      if (a !== null && a.dataset.pimR === route) return { kind: "lien", k: a.dataset.pimL ?? "", el: a };
      const bloc = el.closest("pim-b") as HTMLElement | null;
      if (bloc !== null && bloc.dataset.pimR === route) return { kind: "bloc", id: bloc.dataset.pimId ?? "", el: bloc };
      return null;
    },
    [route],
  );

  const selectionner = useCallback(
    (s: Selection, defiler = false) => {
      let choix = s;
      if (choix !== null && (choix.type === "texte" || choix.type === "image") && choix.lien === undefined) {
        const el = choix.type === "image" ? elements("img", "pimK", choix.k)[0] : elements("pim-t", "pimK", choix.k)[0];
        const lien = el?.closest("a[data-pim-l]")?.getAttribute("data-pim-l");
        if (lien !== null && lien !== undefined) choix = { ...choix, lien };
      }
      setSelection(choix);
      if (choix !== null) setOnglet("element");
      if (defiler && choix !== null && choix.type !== "commun") {
        const el =
          choix.type === "bloc" ? elements("pim-b", "pimId", choix.id)[0] : choix.type === "image" ? elements("img", "pimK", choix.k)[0] : choix.type === "lien" ? elements("a", "pimL", choix.k)[0] : elements("pim-t", "pimK", choix.k)[0];
        if (el !== undefined) reveler(el);
        const cible = el === undefined ? undefined : el.tagName === "PIM-T" || el.tagName === "PIM-B" ? ((el.firstElementChild ?? el.parentElement) as Element | null) : el;
        cible?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    },
    [elements],
  );
  useEffect(() => {
    actions.current.selectionner = selectionner;
  }, [selectionner]);

  const positionTexte = useCallback(
    (id: string, x: number, y: number) => {
      const bloc = contenuRef.current.ajouts?.find((b) => b.id === id);
      if (bloc === undefined) return;
      majBloc(id, { ...bloc.donnees, x, y });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- majBloc ne dépend que de modifier (stable)
    [],
  );
  useEffect(() => {
    actions.current.positionTexte = positionTexte;
  }, [positionTexte]);

  function chargerCadre() {
    const d = doc();
    if (d === null) return;
    const style = d.createElement("style");
    style.textContent = STYLE_CADRE;
    d.head.appendChild(style);
    appliques.current = { textes: new Set(), images: new Set(), liens: new Set() };
    setHotes({});

    d.addEventListener("mousemove", (e) => {
      window.clearTimeout(pointeur.current.sortie);
      pointeur.current.cible = e.target;
    });
    d.documentElement.addEventListener("mouseleave", () => {
      pointeur.current.sortie = window.setTimeout(() => (pointeur.current.cible = null), 350);
    });
    d.addEventListener("submit", (e) => e.preventDefault(), true);

    /* texte posé sur une image : on le déplace en le faisant glisser */
    d.addEventListener(
      "pointerdown",
      (e) => {
        const texte = noeudElement(e.target)?.closest<HTMLElement>("[data-pim-glisser]");
        const hote = texte?.closest<HTMLElement>("pim-b");
        const zone = texte?.parentElement;
        if (texte === null || texte === undefined || hote === null || hote === undefined || zone === null || zone === undefined || e.button !== 0) return;
        e.preventDefault();
        actions.current.selectionner({ type: "bloc", id: hote.dataset.pimId ?? "" });
        texte.setPointerCapture(e.pointerId);
        const cadreRect = zone.getBoundingClientRect();
        const boite = texte.getBoundingClientRect();
        const dx = e.clientX - boite.left;
        const dy = e.clientY - boite.top;
        let position: { x: number; y: number } | null = null;
        const deplacer = (ev: PointerEvent) => {
          const largeurLibre = cadreRect.width - boite.width;
          const hauteurLibre = cadreRect.height - boite.height;
          const x = largeurLibre > 0 ? Math.min(100, Math.max(0, ((ev.clientX - dx - cadreRect.left) / largeurLibre) * 100)) : 50;
          const y = hauteurLibre > 0 ? Math.min(100, Math.max(0, ((ev.clientY - dy - cadreRect.top) / hauteurLibre) * 100)) : 50;
          texte.style.left = `${x}%`;
          texte.style.top = `${y}%`;
          texte.style.transform = `translate(-${x}%, -${y}%)`;
          position = { x: Math.round(x), y: Math.round(y) };
        };
        const fin = () => {
          texte.removeEventListener("pointermove", deplacer);
          texte.removeEventListener("pointerup", fin);
          texte.removeEventListener("pointercancel", fin);
          if (position !== null) actions.current.positionTexte(hote.dataset.pimId ?? "", position.x, position.y);
        };
        texte.addEventListener("pointermove", deplacer);
        texte.addEventListener("pointerup", fin);
        texte.addEventListener("pointercancel", fin);
      },
      true,
    );

    d.addEventListener(
      "click",
      (e) => {
        /* clics simulés par l’éditeur lui-même (ouverture d’un onglet ou d’une vue pour montrer un élément) : laissés à la page */
        if (!e.isTrusted) return;
        const el = noeudElement(e.target);
        const lienPage = el?.closest<HTMLAnchorElement>("a[href]");
        const href = lienPage?.getAttribute("href") ?? "";
        /* Ctrl/⌘ + clic sur un lien : ouvre la page de destination dans l'éditeur */
        if ((e.ctrlKey || e.metaKey) && href.startsWith("/")) {
          e.preventDefault();
          e.stopPropagation();
          actions.current.ouvrir(href);
          return;
        }
        /* Commandes de la page (onglets, volets dépliants, boutons) : elles continuent de fonctionner, pour atteindre
           le contenu qu'elles cachent ; un lien vers une ancre de la même page aussi. Seuls les liens vers d'autres pages
           et les envois de formulaire sont bloqués (on reste dans l'éditeur). */
        const commande = el?.closest('summary, [role="tab"], button:not([type="submit"]), label, a[href^="#"]') ?? null;
        const versAutrePage = href !== "" && !href.startsWith("#");
        const bloquer = () => {
          if (commande === null || versAutrePage) e.preventDefault();
          if (commande === null) e.stopPropagation();
        };
        const rep = reperer(e.target);
        if (rep?.kind === "commun") {
          e.preventDefault();
          e.stopPropagation();
          actions.current.selectionner({ type: "commun", zone: rep.zone, href: href !== "" ? href : undefined });
          return;
        }
        if (rep !== null && (rep.kind === "texte" || rep.kind === "image")) {
          bloquer();
          actions.current.selectionner({ type: rep.kind, k: rep.k, lien: rep.lien });
          return;
        }
        if (rep !== null && rep.kind === "lien") {
          bloquer();
          actions.current.selectionner({ type: "lien", k: rep.k });
          return;
        }
        if (versAutrePage || (commande === null && el?.closest("button[type=submit], input[type=submit]") != null)) e.preventDefault();
        actions.current.selectionner(rep !== null && rep.kind === "bloc" ? { type: "bloc", id: rep.id } : null);
      },
      true,
    );
    d.addEventListener("keydown", raccourci);
    setChargement((n) => n + 1);
    if (elementInitial !== undefined && chargement === 0) {
      const type = elementInitial.startsWith("i") ? "image" : elementInitial.startsWith("l") ? "lien" : "texte";
      window.setTimeout(() => actions.current.selectionner({ type, k: elementInitial }, true), 400);
    }
  }

  /* Blocs ajoutés : l'emplacement de chacun (<pim-b>) est livré vide par le serveur ; l'éditeur y dessine le bloc. */
  useEffect(() => {
    const d = doc();
    if (d === null || chargement === 0) return;
    const voulus = new Set(ajouts.map((b) => b.id));
    /* Rejoué régulièrement : si la page de l'aperçu finit de s'initialiser après coup et refait son contenu,
       les emplacements sont retrouvés (ou recréés) et les blocs redessinés. */
    const synchroniser = () => {
      const doc2 = doc();
      if (doc2 === null) return;
      const suivants: Record<string, Element> = {};
      for (const b of ajouts) {
        let hote = elements("pim-b", "pimId", b.id)[0];
        if (hote === undefined) {
          hote = doc2.createElement("pim-b");
          (hote as HTMLElement).dataset.pimR = route;
          (hote as HTMLElement).dataset.pimId = b.id;
          (hote as HTMLElement).dataset.pimAjout = "1";
          const zone = doc2.querySelector("pim-zone");
          if (zone !== null) zone.before(hote);
          else (doc2.querySelector("main") ?? doc2.body).appendChild(hote);
        }
        suivants[b.id] = hote;
      }
      for (const hote of Array.from(doc2.querySelectorAll("pim-b[data-pim-ajout]"))) {
        if (!voulus.has((hote as HTMLElement).dataset.pimId ?? "")) hote.remove();
      }
      setHotes((avant) => {
        const memes = Object.keys(suivants).length === Object.keys(avant).length && Object.entries(suivants).every(([id, el]) => avant[id] === el);
        return memes ? avant : suivants;
      });
    };
    const minuteur = window.setInterval(synchroniser, 600);
    const premier = window.setTimeout(synchroniser, 0);
    return () => {
      window.clearInterval(minuteur);
      window.clearTimeout(premier);
    };  }, [ajouts, chargement, doc, elements, route]);

  /* Reporte l'état édité sur la page affichée : textes, images, liens, ordre et visibilité des blocs. */
  useEffect(() => {
    const d = doc();
    if (d === null || chargement === 0) return;

    const textes = contenu.textes ?? {};
    const textesCaches = new Set(contenu.textesMasques ?? []);
    for (const champ of page.textes) {
      const [, avant = "", apres = ""] = ESPACES_BORD.exec(champ.defaut) ?? [];
      const voulu = textes[champ.k] === undefined ? champ.defaut : avant + textes[champ.k] + apres;
      for (const el of elements("pim-t", "pimK", champ.k)) {
        if (textesCaches.has(champ.k)) {
          el.setAttribute("data-pim-retiree", "1");
          (el as HTMLElement).style.setProperty("display", "none", "important");
          continue;
        }
        el.removeAttribute("data-pim-retiree");
        (el as HTMLElement).style.removeProperty("display");
        if (el.children.length === 0 && el.textContent !== voulu) el.textContent = voulu;
      }
    }
    appliques.current.textes = new Set(Object.keys(textes));

    /* images : réglage de la page, sinon photo commune à toutes les pages, sinon photo d'origine */
    const images = contenu.images ?? {};
    const communes = contenu._partagees ?? {};
    for (const champ of page.images) {
      const { modif } = imageEffective(images[champ.k], communes[cleImage(champ)]);
      for (const el of elements("img", "pimK", champ.k) as HTMLImageElement[]) {
        if (modif?.masquee === true) {
          el.style.setProperty("display", "none", "important");
          el.setAttribute("data-pim-retiree", "1");
          continue;
        }
        el.style.removeProperty("display");
        el.removeAttribute("data-pim-retiree");
        const voulue = modif?.media !== undefined ? `/media/${modif.media}.webp` : modif?.src !== undefined ? modif.src : null;
        if (voulue !== null) {
          if (el.getAttribute("src") !== voulue) {
            el.removeAttribute("srcset");
            el.src = voulue;
          }
          const cadre = styleCadre(champ.width, champ.height, el.className, champ.src);
          if (cadre.aspectRatio !== undefined && el.style.aspectRatio === "") {
            el.style.aspectRatio = cadre.aspectRatio;
            el.style.objectFit = cadre.objectFit ?? "cover";
          }
          touchees.current.add(el);
        } else if ((touchees.current.has(el) || modifieesAuChargement.current.has(champ.k)) && el.getAttribute("src") !== champ.src) {
          el.removeAttribute("srcset");
          el.src = champ.src;
        }
        const alt = modif?.alt ?? champ.alt;
        if (el.alt !== alt) el.alt = alt;
      }
    }

    for (const el of d.querySelectorAll<HTMLElement>("[data-pim-repli]")) {
      el.hidden = false;
      el.removeAttribute("data-pim-repli");
    }
    for (const el of d.querySelectorAll<HTMLElement>("main .person, main .quote-card")) {
      const gardeUneImage = el.querySelector("img:not([data-pim-retiree='1'])") !== null;
      const gardeUnTexte = [...el.querySelectorAll("pim-t:not([data-pim-retiree='1'])")].some((t) => (t.textContent ?? "").trim() !== "");
      const avaitUnChamp = el.querySelector("pim-t, img") !== null;
      if (avaitUnChamp && !gardeUneImage && !gardeUnTexte) {
        el.hidden = true;
        el.setAttribute("data-pim-repli", "1");
      }
    }

    const liens = contenu.liens ?? {};
    for (const k of new Set([...Object.keys(liens), ...appliques.current.liens])) {
      const champ = champsLien.get(k);
      if (champ === undefined) continue;
      const voulu = liens[k]?.href ?? champ.defaut;
      for (const el of elements("a", "pimL", k)) if (lienValide(voulu) !== "" && el.getAttribute("href") !== voulu) el.setAttribute("href", voulu);
    }
    appliques.current.liens = new Set(Object.keys(liens));

    const tousIds = [...idsCodes, ...ajouts.map((b) => b.id)];
    const visibles: (Element | undefined)[] = tousIds.map((id) => elements("pim-b", "pimId", id)[0]);
    const placeEnOrdre: (Element | undefined)[] = ordre.map((id) => elements("pim-b", "pimId", id)[0]);
    if (!visibles.includes(undefined) && !placeEnOrdre.includes(undefined) && visibles.length > 0) {
      const places = Array.from(d.querySelectorAll("pim-b")).filter((el) => visibles.includes(el));
      if (places.map((el) => (el as HTMLElement).dataset.pimId).join() !== ordre.join()) {
        const reperes = places.map((p) => {
          const m = d.createComment("");
          p.before(m);
          return m;
        });
        placeEnOrdre.forEach((el, i) => el !== undefined && reperes[i].after(el));
        reperes.forEach((m) => m.remove());
      }
    }
    const blocsMasques = new Set(contenu.blocs?.masques ?? []);
    for (const id of [...page.blocs.filter((b) => !b.fixe).map((b) => b.id), ...ajouts.map((b) => b.id)]) {
      for (const el of elements("pim-b", "pimId", id)) {
        if (blocsMasques.has(id)) el.setAttribute("data-pim-masque", "1");
        else el.removeAttribute("data-pim-masque");
      }
    }
    for (const b of page.blocs) {
      const hote = elements("pim-b", "pimId", b.id)[0];
      const section = hote?.querySelector(":scope > section");
      if (section === null || section === undefined) continue;
      section.classList.remove("pim-al-centre", "pim-al-droite");
      const align = contenu.blocs?.align?.[b.id];
      if (align === "centre" || align === "droite") section.classList.add("pim-al-" + align);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ordre, masques et ajouts dérivent de contenu
  }, [contenu, chargement, hotes, doc, elements, champsTexte, champsImage, champsLien, page.blocs]);

  /* Un bloc qui vient d'être ajouté ou dupliqué : on le sélectionne dès que son emplacement existe. */
  useEffect(() => {
    const id = aSelectionner.current;
    if (id === null || hotes[id] === undefined) return;
    aSelectionner.current = null;
    window.setTimeout(() => actions.current.selectionner({ type: "bloc", id }, true), 60);
  }, [hotes]);

  /* Cadres de survol et de sélection, recalculés à chaque image affichée (défilement, mise en page, saisie). */
  const etat = useRef({ selection, surcouche });
  useEffect(() => {
    etat.current = { selection, surcouche };
  });
  useEffect(() => {
    if (chargement === 0) return;
    let id = 0;
    const boucle = () => {
      id = window.requestAnimationFrame(boucle);
      const d = doc();
      if (d === null) return;
      const rep = pointeur.current.cible === null ? null : reperer(pointeur.current.cible);
      const sel = etat.current.selection;

      let survol: Surcouche["survol"] = null;
      if (rep !== null && rep.kind !== "bloc" && rep.kind !== "commun") {
        const r = rectChamp(rep.el);
        const dejaChoisi = sel !== null && sel.type === rep.kind && (sel.type === "lien" || sel.type === "texte" || sel.type === "image") && sel.k === (rep as { k: string }).k;
        if (r !== null && !dejaChoisi) survol = { ...r, nom: rep.kind === "image" ? "Image" : rep.kind === "lien" ? "Lien" : "Texte" };
      } else if (rep?.kind === "commun") {
        const r = rectChamp(noeudElement(pointeur.current.cible) as Element);
        if (r !== null) survol = { ...r, nom: NOMS_COMMUN[rep.zone] ?? "Commun à toutes les pages" };
      }

      let selectionRect: Rect | null = null;
      let blocEl: Element | null = null;
      if (sel !== null && sel.type !== "commun") {
        const el = sel.type === "bloc" ? elements("pim-b", "pimId", sel.id)[0] : sel.type === "image" ? elements("img", "pimK", sel.k)[0] : sel.type === "lien" ? elements("a", "pimL", sel.k)[0] : elements("pim-t", "pimK", sel.k)[0];
        if (el !== undefined) {
          selectionRect = sel.type === "bloc" ? rectBloc(el) : rectChamp(el);
          if (sel.type === "bloc") blocEl = el;
          else blocEl = el.closest("pim-b");
        }
      }
      const survolBloc = rep === null || rep.kind === "commun" ? null : rep.kind === "bloc" ? rep.el : rep.el.closest("pim-b");
      const pour = survolBloc ?? blocEl;
      const blocRect = pour !== null && pour !== undefined ? rectBloc(pour) : null;
      const blocId = (pour as HTMLElement | null)?.dataset.pimId;

      const suivant: Surcouche = { survol, selection: selectionRect, bloc: blocRect !== null && blocId !== undefined ? { ...blocRect, id: blocId } : null };
      const cle = JSON.stringify(suivant);
      if (cle !== dernier.current) {
        dernier.current = cle;
        setSurcouche(suivant);
      }
    };
    id = window.requestAnimationFrame(boucle);
    return () => window.cancelAnimationFrame(id);
  }, [chargement, doc, elements, reperer]);

  /* ---------- affichage ---------- */

  const q = recherche.trim().toLowerCase();
  const correspond = (...valeurs: string[]) => q === "" || valeurs.some((v) => v.toLowerCase().includes(q));
  const statut =
    message?.texte ?? (occupe ? "Enregistrement…" : modifie ? "Modifications non enregistrées" : jamaisPubliee ? "Brouillon enregistré, jamais publié" : nonPublie ? "Brouillon enregistré, pas encore publié" : "Page publiée, à jour");

  const etatStatut = message?.type === "erreur" ? "erreur" : occupe ? "occupe" : modifie ? "modifie" : jamaisPubliee || nonPublie ? "brouillon" : "publie";

  const titreSeo = contenu.seo?.title ?? defautTitreSeo;
  const descriptionSeo = contenu.seo?.description ?? defautDescriptionSeo;

  /** Ouvre une autre page dans l'éditeur, après avoir enregistré le brouillon de celle-ci. */
  const allerA = useCallback(
    async (cible: string) => {
      const chemin = cheminDe(cible);
      if (chemin === route || depart.current) return;
      depart.current = true;
      setChoixPage(false);
      if (JSON.stringify(contenuRef.current) !== enregistreRef.current && !(await actions.current.enregistrer(true))) {
        depart.current = false;
        return;
      }
      enregistreRef.current = JSON.stringify(contenuRef.current);
      setEnregistre(enregistreRef.current);
      routeur.push("/admin/editer?page=" + encodeURIComponent(chemin));
    },
    [route, routeur],
  );

  /** Quitte l'éditeur vers un écran de l'administration, après avoir enregistré le brouillon. */
  const sortirVers = useCallback(
    async (href: string) => {
      if (depart.current) return;
      if (JSON.stringify(contenuRef.current) !== enregistreRef.current && !(await actions.current.enregistrer(true))) return;
      depart.current = true;
      routeur.push(href);
    },
    [routeur],
  );

  const editable = useCallback((href: string): string | null => {
    const chemin = cheminDe(href);
    return chemin.startsWith("/") && catalogue.some((p) => p.route === chemin) ? chemin : null;
  }, [catalogue]);

  const ouvrirLien = useCallback(
    (href: string) => {
      const cible = editable(href);
      if (cible !== null) void allerA(cible);
    },
    [allerA, editable],
  );
  useEffect(() => {
    actions.current.ouvrir = ouvrirLien;
  }, [ouvrirLien]);

  /* Si l'aperçu change de page malgré tout (script de la page, retour arrière…), l'éditeur suit : il ouvre cette page-là
     (ou revient sur la page éditée si l'adresse n'est pas une page modifiable). */
  useEffect(() => {
    if (!apercuPret) return;
    const minuteur = window.setInterval(() => {
      let chemin: string;
      try {
        chemin = cadre.current?.contentWindow?.location.pathname ?? route;
      } catch {
        return;
      }
      if (chemin === route || chemin === "blank" || chemin === "about:blank") return;
      const cible = editable(chemin);
      if (cible !== null) void allerA(cible);
      else if (cadre.current !== null) cadre.current.src = route;
    }, 500);
    return () => window.clearInterval(minuteur);
  }, [allerA, apercuPret, editable, route]);

  const pagesTriees = useMemo(() => [...catalogue].sort((a, b) => a.groupe.localeCompare(b.groupe, "fr") || a.libelle.localeCompare(b.libelle, "fr")), [catalogue]);

  async function quitter(e: ReactMouseEvent<HTMLAnchorElement>) {
    if (!modifie) return;
    e.preventDefault();
    const cible = e.currentTarget.href;
    if (await confirmer("Des modifications ne sont pas encore enregistrées.", { titre: "Quitter sans enregistrer ?", confirmer: "Quitter sans enregistrer", danger: true })) {
      depart.current = true;
      window.location.href = cible;
    }
  }

  const boutonsBloc = (id: string, ajout: boolean, ordonnable: boolean, fixe: boolean) => {
    const i = ordre.indexOf(id);
    return (
      <div className="wpe-rangee">
        {ordonnable && !fixe && (
          <>
            <button type="button" className="adm-btn" disabled={i <= 0} onClick={() => deplacer(id, -1)}>
              ↑ Monter
            </button>
            <button type="button" className="adm-btn" disabled={i < 0 || i >= ordre.length - 1} onClick={() => deplacer(id, 1)}>
              ↓ Descendre
            </button>
          </>
        )}
        {!fixe && (
          <button type="button" className="adm-btn" onClick={() => basculer(id)}>
            {masques.has(id) ? "Afficher" : "Masquer"}
          </button>
        )}
        {ajout && (
          <>
            <button type="button" className="adm-btn" onClick={() => dupliquerBloc(id)}>
              Dupliquer
            </button>
            <button type="button" className="adm-btn danger" onClick={() => void supprimerBloc(id)}>
              Supprimer
            </button>
          </>
        )}
      </div>
    );
  };

  function panneauAjout(b: BlocPerso) {
    const type = TYPE_PAR_ID.get(b.type);
    if (type === undefined) return null;
    const x = typeof b.donnees.x === "number" ? b.donnees.x : 50;
    const y = typeof b.donnees.y === "number" ? b.donnees.y : 55;
    return (
      <div className="wpe-champ">
        <h2>{type.nom}</h2>
        <p className="adm-note">{type.description}</p>
        {boutonsBloc(b.id, true, true, false)}
        <button type="button" className="adm-btn primaire" onClick={() => setBibliotheque({ apres: b.id })}>
          + Ajouter un bloc après celui-ci
        </button>
        {b.type === "banniere" && (
          <div className="pbf-position">
            <span className="adm-etiquette">Place du texte sur l’image</span>
            <div className="pbf-grille-pos" role="group" aria-label="Place du texte">
              {[0, 50, 100].flatMap((py) =>
                [0, 50, 100].map((px) => (
                  <button key={`${px}-${py}`} type="button" className={x === px && y === py ? "actif" : undefined} aria-label={`Texte placé à ${px} % en horizontal et ${py} % en vertical`} onClick={() => majBloc(b.id, { ...b.donnees, x: px, y: py })} />
                )),
              )}
            </div>
            <small className="adm-note">Ou faites glisser le texte directement sur l’image, dans l’aperçu.</small>
          </div>
        )}
        <Champs champs={type.champs} donnees={b.donnees} onChange={(d) => majBloc(b.id, d)} />
        <h3>Apparence du bloc</h3>
        <Champs champs={champsCommuns(type)} donnees={b.donnees} onChange={(d) => majBloc(b.id, d)} />
      </div>
    );
  }

  function panneauElement() {
    if (selection === null) {
      return (
        <div className="wpe-aide">
          <h2>{estCreee ? "Construire la page" : "Modifier la page"}</h2>
          <p>
            <b>Cliquez directement sur un texte, une image, un bouton ou un bloc</b> de la page affichée à droite : vous pourrez le modifier ici.
          </p>
          <button type="button" className="adm-btn primaire" onClick={() => setBibliotheque({})}>
            + Ajouter un bloc
          </button>
          <p style={{ marginTop: 14 }}>Les onglets ci-dessus donnent accès aux réglages de la page, à la liste des blocs (ordre, masquage) et à tous les contenus.</p>
          {estCreee && ajouts.length === 0 && <p>Cette page est vide : commencez par ajouter un bloc (titre, texte, photo…).</p>}
        </div>
      );
    }
    if (selection.type === "commun") {
      return (
        <div className="wpe-aide">
          <h2>{NOMS_COMMUN[selection.zone] ?? "Élément commun"}</h2>
          <p>Cet élément est commun à toutes les pages du site : il se modifie à un seul endroit (menu, liens, coordonnées, logo, couleurs).</p>
          <div className="wpe-rangee">
            <Link className="adm-btn primaire" href={`/admin/apparence?onglet=${selection.zone === "pied" ? "pied" : "menu"}`} onClick={quitter}>
              Modifier {selection.zone === "pied" ? "le pied de page" : "le menu"}
            </Link>
            {selection.href !== undefined && editable(selection.href) !== null && editable(selection.href) !== route && (
              <button type="button" className="adm-btn" onClick={() => ouvrirLien(selection.href ?? "")}>
                Modifier « {catalogue.find((p) => p.route === editable(selection.href ?? ""))?.libelle ?? selection.href} » →
              </button>
            )}
          </div>
          <p className="adm-note">Astuce : Ctrl + clic (⌘ + clic sur Mac) sur un lien de l’aperçu ouvre directement la page liée dans l’éditeur.</p>
        </div>
      );
    }
    if (selection.type === "lien") {
      const champ = champsLien.get(selection.k);
      if (champ === undefined) return null;
      const href = contenu.liens?.[champ.k]?.href ?? champ.defaut;
      return <PanneauLien champ={champ} valeur={href} modifie={contenu.liens?.[champ.k] !== undefined} onChange={(h) => majLien(champ, h)} titre="Lien" onOuvrir={editable(href) !== null ? () => ouvrirLien(href) : undefined} />;
    }
    if (selection.type === "texte") {
      const champ = champsTexte.get(selection.k);
      if (champ === undefined) return null;
      const retire = contenu.textesMasques?.includes(champ.k) === true;
      const valeur = contenu.textes?.[champ.k] ?? champ.defaut;
      const change = contenu.textes?.[champ.k] !== undefined;
      const lien = selection.lien !== undefined ? champsLien.get(selection.lien) : undefined;
      return (
        <div className="wpe-champ">
          <h2>Texte</h2>
          <p className="adm-note">{champ.libelle}</p>
          {retire ? (
            <>
              <p className="adm-note">Ce texte n’apparaît plus sur la page. Les éléments autour se réorganisent.</p>
              <button type="button" className="adm-btn primaire" onClick={() => masquerTexte(champ, false)}>
                Remettre ce texte
              </button>
            </>
          ) : (
            <>
              <label className="sr" htmlFor="wpe-texte">
                Contenu du texte
              </label>
              <textarea id="wpe-texte" key={champ.k} autoFocus maxLength={LONGUEUR_TEXTE_MAX} value={valeur} rows={Math.min(14, Math.max(4, Math.ceil(valeur.length / 38)))} onChange={(e) => majTexte(champ, e.target.value)} />
              <p className="adm-note">{valeur.length} caractères</p>
              <button type="button" className="adm-btn danger" onClick={() => masquerTexte(champ, true)}>
                Supprimer
              </button>
              {change && (
                <button type="button" className="adm-btn" onClick={() => majTexte(champ, champ.defaut)}>
                  Rétablir le texte d’origine
                </button>
              )}
              {lien !== undefined && <PanneauLien champ={lien} valeur={contenu.liens?.[lien.k]?.href ?? lien.defaut} modifie={contenu.liens?.[lien.k] !== undefined} onChange={(href) => majLien(lien, href)} titre="Ce texte est un lien" integre onOuvrir={editable(contenu.liens?.[lien.k]?.href ?? lien.defaut) !== null ? () => ouvrirLien(contenu.liens?.[lien.k]?.href ?? lien.defaut) : undefined} />}
            </>
          )}
        </div>
      );
    }
    if (selection.type === "image") {
      const champ = champsImage.get(selection.k);
      if (champ === undefined) return null;
      const cle = cleImage(champ);
      const locale = contenu.images?.[champ.k];
      const { modif, portee: etat } = imageEffective(locale, partagees[cle]);
      const voletDomaine = domaineDuVolet(route, champ.k);
      const autres = usages[cle] ?? [];
      const miniature = srcAffichee(modif, champ, true);
      const lien = selection.lien !== undefined ? champsLien.get(selection.lien) : undefined;
      const choix = porteeDe(champ);
      /* état des autres pages : celui du serveur, sauf si la photo commune a changé ici (le serveur retire alors leurs photos propres) */
      const commune = partagees[cle];
      const etatAutre = (u: AutrePage): PorteeImage => {
        if (u.etat === "retiree") return "retiree";
        if (u.etat === "page" && commune === partageesInitiales[cle] && !imposees.has(cle)) return "page";
        return commune?.masquee === true ? "retiree-partout" : commune !== undefined ? "partout" : "origine";
      };
      const exceptions = autres.filter((u) => etatAutre(u) === "page").length;
      return (
        <div className="wpe-champ">
          <h2>Image</h2>
          {etat === "retiree" || etat === "retiree-partout" ? (
            <>
              <p className="adm-note">
                {etat === "retiree" ? `Cette photo n’apparaît plus sur cette page${autres.length > 0 ? " (les autres pages gardent la leur)" : ""}.` : `Cette photo est retirée de toutes les pages qui l’affichent (${autres.length + 1}).`} Publiez pour que ce soit aussi le cas pour les visiteurs.
              </p>
              <button type="button" className="adm-btn primaire" onClick={() => majImage(champ, { masquee: null })}>
                Remettre la photo ici
              </button>
              {etat === "retiree-partout" && autres.length > 0 && (
                <button type="button" className="adm-btn" onClick={() => majImage(champ, { masquee: null }, "partout")}>
                  La remettre partout
                </button>
              )}
            </>
          ) : (
            <>
              <img className="wpe-miniature" src={miniature} alt="" />
              {voletDomaine !== null && (
                <p className="wpe-note-domaine">
                  Photo du volet « {voletDomaine.libelle} » de cette fiche. La vignette de la page {voletDomaine.libelle} est une autre photo :{" "}
                  <Link href={"/admin/produits?page=" + encodeURIComponent(route) + "#domaine-" + voletDomaine.cle} onClick={quitter}>
                    la régler
                  </Link>
                </p>
              )}
              <p className={"wpe-portee " + etat}>
                {etat === "partout"
                  ? autres.length > 0
                    ? `Photo commune à toutes les pages qui l’affichent (${autres.length + 1}).`
                    : "Photo remplacée."
                  : etat === "page"
                    ? autres.length > 0
                      ? "Photo propre à cette page (exception) : les autres pages ne la montrent pas."
                      : "Photo remplacée."
                    : "Photo d’origine."}
              </p>
              {autres.length > 0 && (
                <fieldset className="wpe-choix-portee">
                  <legend>Quand je remplace ou retire cette photo :</legend>
                  <label>
                    <input type="radio" name="portee" checked={choix === "page"} onChange={() => setAussiAilleurs("")} />
                    Seulement cette image
                  </label>
                  <label>
                    <input type="radio" name="portee" checked={choix === "partout"} onChange={() => setAussiAilleurs(champ.k)} />
                    {autres.length > 1 ? `Aussi sur les ${autres.length} autres pages qui la montrent` : "Aussi sur l’autre page qui la montre"}
                  </label>
                </fieldset>
              )}
              <div className="wpe-rangee">
                <button type="button" className="adm-btn primaire" disabled={occupe} onClick={() => void choisirPourImage(champ)}>
                  Remplacer
                </button>
                <label className="adm-btn wpe-fichier">
                  Importer
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={occupe}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f !== undefined) preparerFichier(champ, f);
                    }}
                  />
                </label>
                <button type="button" className="adm-btn danger" onClick={() => majImage(champ, { masquee: true }, choix)} title={choix === "partout" && autres.length > 0 ? "Retire la photo de toutes les pages qui l’affichent" : "Retire la photo de cette page uniquement"}>
                  {choix === "partout" && autres.length > 0 ? "Retirer partout" : "Retirer de la page"}
                </button>
              </div>
              <label className="adm-etiquette" htmlFor="wpe-alt">
                Texte alternatif{etat === "partout" && choix === "partout" && autres.length > 0 ? " (commun à toutes ces pages)" : ""}
              </label>
              <input id="wpe-alt" type="text" maxLength={LONGUEUR_ALT_MAX} value={modif?.alt ?? champ.alt} onChange={(e) => majImage(champ, { alt: e.target.value }, choix)} />
              <div className="wpe-rangee">
                {etat === "page" && (
                  <button type="button" className="adm-btn" onClick={() => majImage(champ, { reinitialiser: "page" })}>
                    {commune !== undefined ? "Reprendre la photo commune" : "Revenir à la photo d’origine"}
                  </button>
                )}
                {etat === "page" && autres.length > 0 && modif !== undefined && (
                  <button
                    type="button"
                    className="adm-btn"
                    onClick={() => majImage(champ, { media: modif.media ?? null, src: modif.media === undefined ? (modif.src ?? null) : undefined }, "partout")}
                    title="Cette photo devient la photo commune de toutes les pages qui affichent la même image"
                  >
                    Utiliser cette photo partout
                  </button>
                )}
                {etat === "partout" && (
                  <button type="button" className="adm-btn" onClick={() => majImage(champ, { reinitialiser: autres.length > 0 ? choix : "partout" })}>
                    Revenir à la photo d’origine{autres.length > 0 ? (choix === "partout" ? " partout" : " ici") : ""}
                  </button>
                )}
              </div>
            </>
          )}
          {autres.length > 0 && (
            <details className="wpe-usages" open={exceptions > 0}>
              <summary>
                Aussi affichée sur {autres.length} autre{autres.length > 1 ? "s" : ""} page{autres.length > 1 ? "s" : ""}
                {exceptions > 0 ? ` · ${exceptions} avec sa propre photo` : ""}
              </summary>
              <ul>
                {autres.map((u) => (
                  <li key={u.route}>
                    <button type="button" className="wpe-lien" onClick={() => void allerA(u.route)}>
                      {u.libelle}
                    </button>{" "}
                    <small className={"wpe-etat " + etatAutre(u)}>{LIBELLE_ETAT[etatAutre(u)]}</small>
                  </li>
                ))}
              </ul>
              {exceptions > 0 && etat !== "page" && etat !== "retiree" && (
                <button type="button" className="adm-btn" disabled={occupe} onClick={() => void imposerPartout(cle)} title="Ces pages perdent leur propre photo et montrent celle-ci">
                  {etat === "retiree-partout" ? "Retirer aussi de ces pages" : `Montrer ${etat === "origine" ? "la photo d’origine" : "la photo commune"} sur ces pages aussi`}
                </button>
              )}
            </details>
          )}
          {lien !== undefined && <PanneauLien champ={lien} valeur={contenu.liens?.[lien.k]?.href ?? lien.defaut} modifie={contenu.liens?.[lien.k] !== undefined} onChange={(href) => majLien(lien, href)} titre="Cette image est un lien" integre onOuvrir={editable(contenu.liens?.[lien.k]?.href ?? lien.defaut) !== null ? () => ouvrirLien(contenu.liens?.[lien.k]?.href ?? lien.defaut) : undefined} />}
        </div>
      );
    }
    const perso = ajoutPar.get(selection.id);
    if (perso !== undefined) return panneauAjout(perso);
    const bloc = blocPar.get(selection.id);
    if (bloc === undefined) return null;
    const champsBloc = [...page.textes.filter((t) => t.bloc === bloc.id), ...page.images.filter((im) => im.bloc === bloc.id), ...(page.liens ?? []).filter((l) => l.bloc === bloc.id)];
    return (
      <div className="wpe-champ">
        <h2>Bloc</h2>
        <p className="adm-note">{bloc.libelle}</p>
        <Alignement valeur={contenu.blocs?.align?.[bloc.id] ?? "gauche"} onChange={(align) => alignerBloc(bloc.id, align)} />
        {bloc.fixe ? <p className="adm-note">Ce bloc d’en-tête reste toujours en haut de la page.</p> : boutonsBloc(bloc.id, false, bloc.ordonnable, false)}
        {!bloc.fixe && (
          <button type="button" className="adm-btn primaire" onClick={() => setBibliotheque({ apres: bloc.id })}>
            + Ajouter un bloc après celui-ci
          </button>
        )}
        {champsBloc.length > 0 && (
          <>
            <h3>Contenu du bloc</h3>
            <ul className="wpe-liste">{champsBloc.map((c) => ligneChamp(c))}</ul>
          </>
        )}
      </div>
    );
  }

  function ligneChamp(c: ChampTexte | ChampImage | ChampLien) {
    if (champsLien.has(c.k)) {
      const lien = c as ChampLien;
      const modif = contenu.liens?.[lien.k]?.href;
      return (
        <li key={lien.k}>
          <button type="button" onClick={() => selectionner({ type: "lien", k: lien.k }, true)} className={modif !== undefined ? "modifie" : undefined}>
            <span className="wpe-type">Lien</span>
            {lien.libelle || "Lien"} <small>→ {modif ?? lien.defaut}</small>
          </button>
        </li>
      );
    }
    if ("defaut" in c) {
      const retire = contenu.textesMasques?.includes(c.k) === true;
      const valeur = contenu.textes?.[c.k] ?? c.defaut;
      return (
        <li key={c.k}>
          <button type="button" onClick={() => selectionner({ type: "texte", k: c.k }, true)} className={retire || contenu.textes?.[c.k] !== undefined ? "modifie" : undefined}>
            <span className="wpe-type">Texte</span>
            {retire ? "Texte retiré" : valeur.length > 90 ? valeur.slice(0, 90) + "…" : valeur}
          </button>
        </li>
      );
    }
    const { modif, portee: etat } = imageEffective(contenu.images?.[c.k], partagees[cleImage(c)]);
    const retiree = etat === "retiree" || etat === "retiree-partout";
    const miniature = retiree ? "" : srcAffichee(modif, c, true);
    return (
      <li key={c.k}>
        <button type="button" onClick={() => selectionner({ type: "image", k: c.k }, true)} className={etat !== "origine" || modif !== undefined ? "modifie" : undefined}>
          <span className="wpe-type">Image</span>
          {retiree ? <small>Retirée de la page</small> : <img src={miniature} alt="" width={36} height={27} />}
          {retiree ? "Image retirée" : (modif?.alt ?? c.alt)}
        </button>
      </li>
    );
  }

  const supprimerSelection = () => {
    if (selection?.type === "texte") {
      const champ = champsTexte.get(selection.k);
      if (champ !== undefined) masquerTexte(champ, true);
    } else if (selection?.type === "image") {
      const champ = champsImage.get(selection.k);
      if (champ !== undefined) majImage(champ, { masquee: true });
    }
  };

  const toolbarBloc = surcouche.bloc === null ? undefined : (blocPar.get(surcouche.bloc.id) ?? undefined);
  const toolbarAjout = surcouche.bloc === null ? undefined : ajoutPar.get(surcouche.bloc.id);
  const placeToolbar = surcouche.bloc;
  const toolbar =
    placeToolbar !== null && (toolbarBloc !== undefined || toolbarAjout !== undefined) ? (
      <div className="wpe-barre-bloc" style={{ left: Math.max(6, placeToolbar.x + 6), top: Math.max(6, placeToolbar.y + 6) }} onMouseEnter={() => window.clearTimeout(pointeur.current.sortie)}>
        <button type="button" className="nom" onClick={() => selectionner({ type: "bloc", id: placeToolbar.id })} title="Sélectionner le bloc">
          {toolbarAjout !== undefined ? (TYPE_PAR_ID.get(toolbarAjout.type)?.nom ?? "Bloc") : toolbarBloc?.libelle}
        </button>
        {!toolbarBloc?.fixe && (toolbarBloc === undefined || toolbarBloc.ordonnable) && (
          <>
            <button type="button" aria-label="Monter le bloc" disabled={ordre.indexOf(placeToolbar.id) <= 0} onClick={() => deplacer(placeToolbar.id, -1)}>
              ↑
            </button>
            <button type="button" aria-label="Descendre le bloc" disabled={ordre.indexOf(placeToolbar.id) >= ordre.length - 1} onClick={() => deplacer(placeToolbar.id, 1)}>
              ↓
            </button>
          </>
        )}
        {!toolbarBloc?.fixe && (
          <button type="button" onClick={() => basculer(placeToolbar.id)}>
            Masquer
          </button>
        )}
        {toolbarAjout !== undefined && (
          <>
            <button type="button" onClick={() => dupliquerBloc(placeToolbar.id)}>
              Dupliquer
            </button>
            <button type="button" onClick={() => void supprimerBloc(placeToolbar.id)}>
              Supprimer
            </button>
          </>
        )}
        {!toolbarBloc?.fixe && (
          <button type="button" onClick={() => setBibliotheque({ apres: placeToolbar.id })} title="Ajouter un bloc après celui-ci">
            + Bloc
          </button>
        )}
      </div>
    ) : null;

  return (
    <div className="wpe">
      <header className="wpe-haut">
        <div className="wpe-haut-gauche">
          <div className="wpe-menu-admin">
            <button type="button" className="wpe-retour" aria-expanded={menuAdmin} aria-haspopup="menu" onClick={() => setMenuAdmin((v) => !v)} title="Menu de l’administration">
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="sr">Menu de l’administration</span>
            </button>
            {menuAdmin && (
              <MenuAdmin
                onFermer={() => setMenuAdmin(false)}
                onAller={(href) => {
                  setMenuAdmin(false);
                  void sortirVers(href);
                }}
              />
            )}
          </div>
          <div className="wpe-titre">
            <small className="wpe-rubrique">{estCreee ? creee?.groupe || (creee?.modele === "produit" ? "Réalisation" : "Page créée") : page.groupe}</small>
            <button type="button" className="wpe-choix-page" aria-expanded={choixPage} aria-haspopup="dialog" onClick={() => setChoixPage((v) => !v)} title={"Modifier une autre page (actuellement " + route + ")"}>
              <strong>{estCreee ? (creee?.titre ?? page.libelle) : page.libelle}</strong>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {choixPage && <ChoixPage pages={pagesTriees} actuelle={route} onChoisir={(r) => void allerA(r)} onFermer={() => setChoixPage(false)} />}
          </div>
        </div>

        <div className="wpe-haut-centre">
          <div className="wpe-groupe-boutons" role="group" aria-label="Historique">
            <button type="button" disabled={piles.passe === 0} onClick={annuler} title="Annuler (Ctrl+Z)" aria-label="Annuler la dernière modification">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" disabled={piles.futur === 0} onClick={retablir} title="Rétablir (Ctrl+Y)" aria-label="Rétablir">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="wpe-appareils" role="group" aria-label="Taille de l’aperçu">
            {(
              [
                ["ordinateur", "Ordinateur", "M4 5h16v11H4V5zm-2 13h20v2H2v-2z"],
                ["tablette", "Tablette", "M6 2h12a1 1 0 011 1v18a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1zm1 2v14h10V4H7zm5 15.2a.9.9 0 100 1.8.9.9 0 000-1.8z"],
                ["mobile", "Mobile", "M8 2h8a1 1 0 011 1v18a1 1 0 01-1 1H8a1 1 0 01-1-1V3a1 1 0 011-1zm1 2v13h6V4H9zm3 14.5a.9.9 0 100 1.8.9.9 0 000-1.8z"],
              ] as const
            ).map(([id, nom, d]) => (
              <button key={id} type="button" className={appareil === id ? "actif" : undefined} aria-pressed={appareil === id} aria-label={nom} title={nom} onClick={() => setAppareil(id)}>
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={d} fill="currentColor" />
                </svg>
              </button>
            ))}
          </div>
          <button type="button" className="adm-btn wpe-ajout" onClick={() => setBibliotheque({})}>
            <span aria-hidden="true">+</span> Ajouter un bloc
          </button>
        </div>

        <div className="wpe-haut-droite">
          <span className={"wpe-statut " + etatStatut} role="status" aria-live="polite" title={statut}>
            <span className="pastille" aria-hidden="true" />
            <span className="texte">{statut}</span>
          </span>
          <a className="wpe-icone-lien" href={urlApercu} target="_blank" rel="noopener" title="Voir la page dans un nouvel onglet">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="sr">Voir la page (nouvel onglet)</span>
          </a>
          <button type="button" className="adm-btn" disabled={occupe || !modifie} onClick={() => void enregistrer()} title="Enregistrer le brouillon (Ctrl+S)">
            Enregistrer le brouillon
          </button>
          <button type="button" className="adm-btn primaire" disabled={occupe} onClick={() => void publier()} title="Met en ligne cette page uniquement ; les autres brouillons restent en attente (tableau de bord : « Publier le site »)">
            Publier la page
          </button>
        </div>
      </header>

      <div className="wpe-corps">
        <aside className="wpe-lateral" aria-label="Réglages">
          {realisation && (
            <p className="wpe-realisation">
              Cette page est une réalisation : photos, domaines, textes et services se règlent plus simplement dans sa fiche.{" "}
              <Link className="adm-btn primaire" href={"/admin/produits?page=" + encodeURIComponent(route)} onClick={quitter}>
                Modifier la réalisation
              </Link>
            </p>
          )}
          <div className="wpe-onglets" role="tablist">
            {(
              [
                ["element", "Sélection"],
                ["page", "Page"],
                ["blocs", "Blocs"],
                ["contenus", "Contenu"],
              ] as const
            ).map(([id, nom]) => (
              <button key={id} type="button" role="tab" aria-selected={onglet === id} className={onglet === id ? "actif" : undefined} onClick={() => setOnglet(id)}>
                {nom}
              </button>
            ))}
          </div>

          <div className="wpe-panneau" role="tabpanel">
            {onglet === "element" && panneauElement()}

            {onglet === "page" && (
              <div className="wpe-champ">
                {estCreee && creee !== undefined && (
                  <>
                    <h2>Réglages de la page</h2>
                    <label className="adm-etiquette" htmlFor="pg-titre">
                      Titre de la page
                    </label>
                    <input id="pg-titre" type="text" maxLength={LONGUEUR_TITRE_MAX} value={creee.titre} onChange={(e) => majCreee({ titre: e.target.value })} />
                    <label className="adm-etiquette" htmlFor="pg-groupe">
                      Catégorie ({creee.modele === "produit" ? "famille de réalisations" : "rubrique"})
                    </label>
                    <input id="pg-groupe" type="text" list="pg-groupes" maxLength={60} value={creee.groupe} onChange={(e) => majCreee({ groupe: e.target.value })} placeholder="Ex. : Claviers, Luxe, Nouveautés…" />
                    <datalist id="pg-groupes">
                      {admin.groupes.map((g) => (
                        <option key={g} value={g} />
                      ))}
                    </datalist>
                    <p className="adm-note">Les listes automatiques de pages affichent toutes les pages d’une même catégorie.</p>
                    <label className="adm-etiquette" htmlFor="pg-resume">
                      Résumé (carte de la liste et description Google par défaut)
                    </label>
                    <textarea id="pg-resume" rows={3} maxLength={300} value={creee.resume ?? ""} onChange={(e) => majCreee({ resume: e.target.value })} />
                    <span className="adm-etiquette">Image de la carte et du partage</span>
                    <SelecteurImage valeur={creee.image !== undefined ? { src: creee.image, alt: "" } : undefined} alt={false} onChange={(v) => majCreee({ image: v?.src })} />
                    <label className="adm-case">
                      <input type="checkbox" checked={creee.noindex === true} onChange={(e) => majCreee({ noindex: e.target.checked ? true : undefined })} />
                      Ne pas afficher cette page dans Google
                    </label>
                    <h3>Adresse de la page</h3>
                    <div className="pbf-adresse">
                      <input type="text" value={nouvelleAdresse} onChange={(e) => setNouvelleAdresse(e.target.value)} aria-label="Adresse de la page" maxLength={120} />
                      <button type="button" className="adm-btn" disabled={nouvelleAdresse.trim() === route} onClick={() => void changerAdresse()}>
                        Changer
                      </button>
                    </div>
                    <p className="adm-note">Les liens du brouillon qui mènent à cette page sont mis à jour automatiquement.</p>
                    <div className="wpe-rangee" style={{ marginTop: 12 }}>
                      <button type="button" className="adm-btn" onClick={() => void dupliquerPage()}>
                        Dupliquer la page
                      </button>
                      <button type="button" className="adm-btn danger" onClick={() => void supprimerPage()}>
                        Supprimer la page
                      </button>
                    </div>
                  </>
                )}
                {page.seo === null ? (
                  <>
                    <h2>Référencement</h2>
                    <p className="adm-note">Cette page n’a pas de réglage Google.</p>
                  </>
                ) : (
                  <>
                    <h2 style={{ marginTop: estCreee ? 22 : 0 }}>Référencement (Google)</h2>
                    <div className="wpe-google" aria-label="Aperçu dans les résultats de Google">
                      <small>www.pim-industrie.com{route === "/" ? "" : " › " + route.split("/").filter(Boolean).slice(-1)[0]}</small>
                      <strong>{titreSeo}</strong>
                      <span>{descriptionSeo}</span>
                    </div>
                    <label className="adm-etiquette" htmlFor="seo-titre">
                      Titre de la page
                    </label>
                    <input id="seo-titre" type="text" maxLength={LONGUEUR_TITRE_MAX} value={titreSeo} onChange={(e) => majSeo("title", e.target.value, defautTitreSeo)} />
                    <p className={"adm-compteur" + (titreSeo.length > 60 ? " trop" : "")}>{titreSeo.length} / 60 caractères conseillés</p>
                    <label className="adm-etiquette" htmlFor="seo-description">
                      Description (sous le titre dans Google)
                    </label>
                    <textarea id="seo-description" rows={5} maxLength={LONGUEUR_DESCRIPTION_MAX} value={descriptionSeo} onChange={(e) => majSeo("description", e.target.value, defautDescriptionSeo)} />
                    <p className={"adm-compteur" + (descriptionSeo.length > 160 ? " trop" : "")}>{descriptionSeo.length} / 160 caractères conseillés</p>
                  </>
                )}
              </div>
            )}

            {onglet === "blocs" && (
              <div className="wpe-champ">
                <h2>Blocs de la page</h2>
                <button type="button" className="adm-btn primaire" style={{ width: "100%" }} onClick={() => setBibliotheque({})}>
                  + Ajouter un bloc
                </button>
                <p className="adm-note" style={{ marginTop: 10 }}>
                  Changez l’ordre avec les flèches, masquez un bloc, ou cliquez sur son nom pour le retrouver sur la page.
                </p>
                {lignes.length === 0 && <p className="adm-vide">Aucun bloc pour le moment.</p>}
                <ul className="wpe-blocs">
                  {lignes.map((b) => {
                    const i = ordre.indexOf(b.id);
                    return (
                      <li key={b.id} className={masques.has(b.id) ? "masque" : undefined}>
                        <button type="button" className="nom" onClick={() => selectionner({ type: "bloc", id: b.id }, true)} title={b.libelle}>
                          {b.libelle}
                          {b.fixe ? " (en-tête)" : !b.ordonnable ? " (bas de page)" : ""}
                        </button>
                        {b.ordonnable && !b.fixe && (
                          <>
                            <button type="button" aria-label={"Monter « " + b.libelle + " »"} disabled={i <= 0} onClick={() => deplacer(b.id, -1)}>
                              ↑
                            </button>
                            <button type="button" aria-label={"Descendre « " + b.libelle + " »"} disabled={i < 0 || i >= ordre.length - 1} onClick={() => deplacer(b.id, 1)}>
                              ↓
                            </button>
                          </>
                        )}
                        {!b.fixe && (
                          <button type="button" aria-pressed={!masques.has(b.id)} aria-label={(masques.has(b.id) ? "Afficher « " : "Masquer « ") + b.libelle + " »"} title={masques.has(b.id) ? "Masqué : cliquer pour afficher" : "Affiché : cliquer pour masquer"} onClick={() => basculer(b.id)}>
                            {masques.has(b.id) ? "Masqué" : "Affiché"}
                          </button>
                        )}
                        {b.ajout && (
                          <button type="button" aria-label={"Supprimer « " + b.libelle + " »"} className="danger" onClick={() => void supprimerBloc(b.id)}>
                            ✕
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {onglet === "contenus" && (
              <div className="wpe-champ">
                <h2>Tous les contenus</h2>
                <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Chercher un texte, une image ou un lien…" aria-label="Chercher dans cette page" />
                {page.textes.length + page.images.length + (page.liens ?? []).length === 0 && <p className="adm-note" style={{ marginTop: 10 }}>{estCreee ? "Les contenus d’une page créée se modifient bloc par bloc (onglet « Blocs »)." : "Aucun contenu."}</p>}
                {(page.blocs.length > 0 ? page.blocs : [{ id: "", libelle: "Contenu", fixe: false, ordonnable: false }]).map((bloc, index) => {
                  const champs = [
                    ...page.textes.filter((t) => (bloc.id === "" || t.bloc === bloc.id) && correspond(t.defaut, contenu.textes?.[t.k] ?? "")),
                    ...page.images.filter((im) => (bloc.id === "" || im.bloc === bloc.id) && correspond(im.alt, contenu.images?.[im.k]?.alt ?? "")),
                    ...(page.liens ?? []).filter((l) => (bloc.id === "" || l.bloc === bloc.id) && correspond(l.libelle, l.defaut, contenu.liens?.[l.k]?.href ?? "")),
                  ];
                  if (champs.length === 0) return null;
                  return (
                    <details key={bloc.id} className="wpe-groupe" open={q !== "" || index === 0}>
                      <summary>
                        {bloc.libelle} <span className="adm-compte">({champs.length})</span>
                      </summary>
                      <ul className="wpe-liste">{champs.map((c) => ligneChamp(c))}</ul>
                    </details>
                  );
                })}
              </div>
            )}
          </div>

          <footer className="wpe-pied">
            {estCreee ? (
              jamaisPubliee ? (
                <button type="button" className="wpe-lien-danger" disabled={occupe} onClick={() => void supprimerPage()}>
                  Supprimer cette page
                </button>
              ) : (
                <button type="button" className="wpe-lien-danger" disabled={occupe} onClick={() => void abandonner()}>
                  Revenir à la version publiée
                </button>
              )
            ) : (
              <button type="button" className="wpe-lien-danger" disabled={occupe} onClick={() => void abandonner()}>
                Revenir à la version publiée
              </button>
            )}
          </footer>
        </aside>

        <div className="wpe-toile">
          <div className="wpe-cadre" style={{ width: LARGEURS[appareil] }}>
            {apercuPret ? <iframe ref={cadre} src={urlApercu} title={"Page « " + page.libelle + " » avec le brouillon"} onLoad={chargerCadre} /> : <p className="adm-note" style={{ padding: 24 }}>Préparation de l’aperçu…</p>}
            <div className="wpe-surcouche" aria-hidden="true">
              {surcouche.survol !== null && (
                <div className="wpe-boite survol" style={{ left: surcouche.survol.x - 2, top: surcouche.survol.y - 2, width: surcouche.survol.w + 4, height: surcouche.survol.h + 4 }}>
                  <span>{surcouche.survol.nom}</span>
                </div>
              )}
              {surcouche.selection !== null && <div className="wpe-boite choisi" style={{ left: surcouche.selection.x - 2, top: surcouche.selection.y - 2, width: surcouche.selection.w + 4, height: surcouche.selection.h + 4 }} />}
            </div>
            <div className="wpe-surcouche">
              {toolbar}
              {(selection?.type === "texte" || selection?.type === "image") && surcouche.selection !== null && surcouche.selection.w > 8 && (
                <div
                  className="wpe-barre-bloc"
                  style={{
                    left: surcouche.selection.x + surcouche.selection.w,
                    top: surcouche.selection.y < 36 ? surcouche.selection.y + 8 : surcouche.selection.y,
                    transform: surcouche.selection.y < 36 ? "translate(-100%, 0)" : "translate(-100%, -100%)",
                  }}
                >
                  {selection.type === "image" && (
                    <button type="button" onClick={() => { const c = champsImage.get(selection.k); if (c !== undefined) void choisirPourImage(c); }}>
                      Changer
                    </button>
                  )}
                  <button type="button" onClick={supprimerSelection}>
                    Supprimer
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {bibliotheque !== null && <BibliothequeBlocs onChoisir={(type) => ajouterBloc(type, bibliotheque.apres)} onFermer={() => setBibliotheque(null)} />}

      {attente !== null && (
        <CadrageImage
          src={attente.src}
          ratio={attente.format.ratio}
          legende={attente.format.legende}
          occupe={occupe}
          erreur={erreurCadrage}
          onAnnuler={fermerCadrage}
          onAppliquer={(cadrage) => void appliquerCadrage(cadrage)}
        />
      )}

      {ajouts.map((b) => (hotes[b.id] === undefined ? null : createPortal(<RenduBloc bloc={b} ctx={ctxApercu} />, hotes[b.id], b.id)))}
    </div>
  );
}

function Alignement({ valeur, onChange }: { valeur: "gauche" | "centre" | "droite"; onChange: (align: "gauche" | "centre" | "droite") => void }) {
  const choix = [
    ["gauche", "Gauche"],
    ["centre", "Centré"],
    ["droite", "Droite"],
  ] as const;
  return (
    <div className="wpe-align" role="group" aria-label="Alignement du bloc">
      {choix.map(([id, libelle]) => (
        <button type="button" key={id} className={valeur === id ? "actif" : undefined} aria-pressed={valeur === id} onClick={() => onChange(id)}>
          {libelle}
        </button>
      ))}
    </div>
  );
}

function PanneauLien({
  champ,
  valeur,
  modifie,
  onChange,
  titre,
  integre = false,
  onOuvrir,
}: {
  champ: ChampLien;
  valeur: string;
  modifie: boolean;
  onChange: (href: string) => void;
  titre: string;
  integre?: boolean;
  /** ouvre la page de destination dans l'éditeur (page du site modifiable) */
  onOuvrir?: () => void;
}) {
  return (
    <div className={integre ? "wpe-lien-integre" : "wpe-champ"}>
      {integre ? <h3>{titre}</h3> : <h2>{titre}</h2>}
      {!integre && <p className="adm-note">{champ.libelle || "Lien"}</p>}
      <label className="adm-etiquette" htmlFor={"lien-" + champ.k}>
        Adresse du lien
      </label>
      <SelecteurLien id={"lien-" + champ.k} valeur={valeur} onChange={onChange} />
      <p className="adm-note">Adresse d’origine : {champ.defaut}</p>
      <div className="wpe-rangee">
        {onOuvrir !== undefined && (
          <button type="button" className="adm-btn" onClick={onOuvrir}>
            Modifier la page liée →
          </button>
        )}
        {modifie && (
          <button type="button" className="adm-btn" onClick={() => onChange(champ.defaut)}>
            Rétablir le lien d’origine
          </button>
        )}
      </div>
    </div>
  );
}

/** Liste des pages du site, avec recherche, pour passer d'une page à l'autre sans quitter l'éditeur. */
function ChoixPage({ pages, actuelle, onChoisir, onFermer }: { pages: InfoPage[]; actuelle: string; onChoisir: (route: string) => void; onFermer: () => void }) {
  const [q, setQ] = useState("");
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dehors = (e: MouseEvent) => {
      if (boite.current !== null && !boite.current.contains(e.target as Node) && !(e.target as Element | null)?.closest?.(".wpe-choix-page")) onFermer();
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    document.addEventListener("mousedown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [onFermer]);
  const recherche = q.trim().toLowerCase();
  const liste = pages.filter((p) => recherche === "" || p.libelle.toLowerCase().includes(recherche) || p.route.toLowerCase().includes(recherche) || p.groupe.toLowerCase().includes(recherche));
  const groupes = [...new Set(liste.map((p) => p.groupe || "Pages"))];
  return (
    <div className="wpe-pages" ref={boite} role="dialog" aria-label="Modifier une autre page">
      <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une page…" aria-label="Chercher une page" />
      <div className="wpe-pages-liste">
        {groupes.map((g) => (
          <div key={g}>
            <p className="wpe-pages-groupe">{g}</p>
            <ul>
              {liste
                .filter((p) => (p.groupe || "Pages") === g)
                .map((p) => (
                  <li key={p.route}>
                    <button type="button" className={p.route === actuelle ? "actuelle" : undefined} aria-current={p.route === actuelle ? "page" : undefined} onClick={() => onChoisir(p.route)}>
                      {p.libelle}
                      {p.masquee ? <small> · retirée du site</small> : null}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {liste.length === 0 && <p className="adm-note">Aucune page trouvée.</p>}
      </div>
    </div>
  );
}

const RUBRIQUES_ADMIN: [string, string][] = [
  ["/admin", "Tableau de bord"],
  ["/admin/pages", "Toutes les pages"],
  ["/admin/produits", "Réalisations"],
  ["/admin/medias", "Médias"],
  ["/admin/apparence", "Menu et apparence"],
  ["/admin/versions", "Versions"],
];

/** Menu de l'administration ouvert depuis l'éditeur (le brouillon est enregistré avant de partir). */
function MenuAdmin({ onFermer, onAller }: { onFermer: () => void; onAller: (href: string) => void }) {
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dehors = (e: MouseEvent) => {
      if (boite.current !== null && !boite.current.contains(e.target as Node) && !(e.target as Element | null)?.closest?.(".wpe-retour")) onFermer();
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    document.addEventListener("mousedown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [onFermer]);
  return (
    <div className="wpe-menu-liste" role="menu" ref={boite}>
      <p className="wpe-pages-groupe">Administration</p>
      {RUBRIQUES_ADMIN.map(([href, libelle]) => (
        <button key={href} type="button" role="menuitem" onClick={() => onAller(href)}>
          {libelle}
        </button>
      ))}
      <hr />
      <a role="menuitem" href="/" target="_blank" rel="noopener">
        Voir le site ↗
      </a>
    </div>
  );
}
