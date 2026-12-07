"use client";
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
import RenduBloc from "@/components/blocs/RenduBloc";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import { donneesParDefaut, nouvelIdBloc, TYPE_PAR_ID } from "@/lib/contenu/blocs";
import { cleImage, imageEffective } from "@/lib/contenu/images";
import type { BlocPerso, ChampImage, ChampLien, ChampTexte, ImageModifiee, MetaCreee } from "@/lib/contenu/types";
import BibliothequeBlocs from "./BibliothequeBlocs";
import CadrageImage, { type Cadrage } from "./CadrageImage";
import { FournisseurAdmin, useAdmin } from "./ContexteAdmin";
import { appliquerEtatAuCadre, calculerSurcouche, ecouterCadre } from "./editeur/apercu";
import BarreBloc from "./editeur/BarreBloc";
import EnTete from "./editeur/EnTete";
import { OngletBlocs, OngletContenus, OngletPage } from "./editeur/Onglets";
import PanneauLien from "./editeur/PanneauLien";
import { AideSelection, PanneauAjout, PanneauBloc, PanneauCommun, PanneauImage, PanneauTexte } from "./editeur/PanneauxSelection";
import { cheminDe, LARGEURS, libelleAjout, noeudElement, ordreDe, reveler, STYLE_CADRE } from "./editeur/outils";
import * as T from "./editeur/transformations";
import type { ActionsBloc, ActionsCadre, Appareil, EtatPage, Onglet, ProprietesEditeur, Repere, Selection, Surcouche } from "./editeur/types";
import { useHistorique } from "./editeur/useHistorique";

/* Organisation : l'état et les échanges avec le serveur sont ici ; les règles de modification de l'état sont dans
   editeur/transformations.ts, le travail sur le document de l'aperçu dans editeur/apercu.ts, l'historique dans
   editeur/useHistorique.ts, et chaque panneau dans son composant (editeur/*.tsx). */

export type { AutrePage } from "./editeur/types";
export default function Editeur(props: ProprietesEditeur) {
  return (
    <FournisseurAdmin csrf={props.csrf} pages={props.catalogue} groupes={props.groupes}>
      <EditeurInterne {...props} />
    </FournisseurAdmin>
  );
}
function EditeurInterne({ route, page, initial: initialPage, partagees: partageesInitiales, usages, csrf, nonPublie: nonPublieInitial, jamaisPubliee: jamaisInitial, realisation = false, elementInitial, catalogue, reglages }: ProprietesEditeur) {
  const admin = useAdmin();
  const routeur = useRouter();
  const [initial] = useState<EtatPage>(() => (Object.keys(partageesInitiales).length > 0 ? { ...initialPage, _partagees: partageesInitiales } : initialPage));
  const { contenu, contenuRef, piles, modifier, annuler, retablir } = useHistorique<EtatPage>(initial);
  /* dernière version des images partagées connue du serveur : seules les différences sont envoyées */
  const partageesServeur = useRef<Record<string, ImageModifiee>>(partageesInitiales);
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
    [contenuRef, csrf, route],
  );

  useEffect(() => {
    if (!modifie || occupe) return;
    const minuteur = window.setTimeout(() => void enregistrer(true), 2500);
    return () => window.clearTimeout(minuteur);
  }, [modifie, occupe, contenu, enregistrer]);

  const actions = useRef<ActionsCadre>({ enregistrer, selectionner: () => undefined, annuler, retablir, positionTexte: () => undefined, ouvrir: () => undefined });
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
  const majCreee = (partie: Partial<MetaCreee>) => modifier((c) => T.creeeModifiee(c, partie));

  const defautTitreSeo = estCreee ? `${creee?.titre ?? page.libelle} | PIM Industrie` : (page.seo?.title ?? "");
  const defautDescriptionSeo = estCreee ? (creee?.resume ?? "") : (page.seo?.description ?? "");
  const majSeo = (cle: "title" | "description", valeur: string, defaut: string) => modifier((c) => T.seoModifie(c, cle, valeur, defaut));
  const majTexte = (champ: ChampTexte, valeur: string) => modifier((c) => T.texteModifie(c, champ, valeur));
  const masquerTexte = (champ: ChampTexte, masque: boolean) => modifier((c) => T.texteMasque(c, champ, masque));
  /** Modifie un emplacement d'image, selon la règle unique (lib/contenu/images.ts). Chaque emplacement est indépendant
   *  (`page`) ; `partout` n'est employé que si on l'a demandé pour toutes les pages qui montrent la même image. */
  const majImage = (champ: ChampImage, partie: T.PartieImage, ou: "partout" | "page" = "page") => modifier((c) => T.imageModifiee(c, champ, partie, ou));
  const alignerBloc = (id: string, align: "gauche" | "centre" | "droite") => modifier((c) => T.blocAligne(c, id, align));
  const majLien = (champ: ChampLien, href: string) => modifier((c) => T.lienModifie(c, champ, href));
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
  const deplacer = (id: string, sens: -1 | 1) => modifier((c) => T.blocDeplace(c, idsCodes, id, sens));
  const basculer = (id: string) => modifier((c) => T.blocBascule(c, id));

  const ajouterBloc = (type: string, apres?: string) => {
    const t = TYPE_PAR_ID.get(type);
    if (t === undefined) return;
    const bloc: BlocPerso = { id: nouvelIdBloc(), type, donnees: donneesParDefaut(t) };
    modifier((c) => T.blocInsere(c, idsCodes, bloc, apres));
    aSelectionner.current = bloc.id;
    setBibliotheque(null);
  };

  const supprimerBloc = async (id: string) => {
    if (!(await confirmer("Ce bloc sera retiré de la page (vous pourrez annuler avec Ctrl+Z).", { titre: "Supprimer ce bloc ?", confirmer: "Supprimer", danger: true }))) return;
    modifier((c) => T.blocSupprime(c, id));
    setSelection(null);
  };

  const dupliquerBloc = (id: string) => {
    const source = contenuRef.current.ajouts?.find((b) => b.id === id);
    if (source === undefined) return;
    const copie: BlocPerso = { id: nouvelIdBloc(), type: source.type, donnees: structuredClone(source.donnees) };
    modifier((c) => T.blocCopie(c, idsCodes, id, copie));
    aSelectionner.current = copie.id;
  };

  const majBloc = (id: string, donnees: BlocPerso["donnees"]) => modifier((c) => T.blocModifie(c, id, donnees));
  const actionsBloc: ActionsBloc = { ordre, masques, deplacer, basculer, dupliquerBloc, supprimerBloc };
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

    ecouterCadre(d, { pointeur, actions, reperer, raccourci });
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
    appliquerEtatAuCadre(d, { contenu, page, elements, champsLien, appliques, touchees, modifieesAuChargement, idsCodes, ajouts, ordre });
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
      const suivant = calculerSurcouche(rep, sel, elements, pointeur.current.cible);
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
    [contenuRef, route, routeur],
  );

  /** Quitte l'éditeur vers un écran de l'administration, après avoir enregistré le brouillon. */
  const sortirVers = useCallback(
    async (href: string) => {
      if (depart.current) return;
      if (JSON.stringify(contenuRef.current) !== enregistreRef.current && !(await actions.current.enregistrer(true))) return;
      depart.current = true;
      routeur.push(href);
    },
    [contenuRef, routeur],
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

  const liensActions = { majLien, editable, ouvrirLien };

  /** Panneau « Sélection » : celui qui correspond à l'élément choisi dans l'aperçu. */
  function panneauElement() {
    if (selection === null) return <AideSelection estCreee={estCreee} ajouts={ajouts} setBibliotheque={setBibliotheque} />;
    if (selection.type === "commun") return <PanneauCommun selection={selection} route={route} catalogue={catalogue} quitter={quitter} editable={editable} ouvrirLien={ouvrirLien} />;
    if (selection.type === "lien") {
      const champ = champsLien.get(selection.k);
      if (champ === undefined) return null;
      const href = contenu.liens?.[champ.k]?.href ?? champ.defaut;
      return <PanneauLien champ={champ} valeur={href} modifie={contenu.liens?.[champ.k] !== undefined} onChange={(h) => majLien(champ, h)} titre="Lien" onOuvrir={editable(href) !== null ? () => ouvrirLien(href) : undefined} />;
    }
    if (selection.type === "texte") {
      const champ = champsTexte.get(selection.k);
      if (champ === undefined) return null;
      const lien = selection.lien !== undefined ? champsLien.get(selection.lien) : undefined;
      return <PanneauTexte champ={champ} lien={lien} contenu={contenu} majTexte={majTexte} masquerTexte={masquerTexte} {...liensActions} />;
    }
    if (selection.type === "image") {
      const champ = champsImage.get(selection.k);
      if (champ === undefined) return null;
      const lien = selection.lien !== undefined ? champsLien.get(selection.lien) : undefined;
      return (
        <PanneauImage
          champ={champ}
          lien={lien}
          choix={porteeDe(champ)}
          route={route}
          contenu={contenu}
          partagees={partagees}
          partageesInitiales={partageesInitiales}
          usages={usages}
          imposees={imposees}
          occupe={occupe}
          majImage={majImage}
          setAussiAilleurs={setAussiAilleurs}
          choisirPourImage={choisirPourImage}
          preparerFichier={preparerFichier}
          imposerPartout={imposerPartout}
          allerA={allerA}
          quitter={quitter}
          {...liensActions}
        />
      );
    }
    const perso = ajoutPar.get(selection.id);
    if (perso !== undefined) return <PanneauAjout b={perso} actionsBloc={actionsBloc} setBibliotheque={setBibliotheque} majBloc={majBloc} />;
    const bloc = blocPar.get(selection.id);
    if (bloc === undefined) return null;
    return <PanneauBloc bloc={bloc} page={page} contenu={contenu} partagees={partagees} champsLien={champsLien} actionsBloc={actionsBloc} alignerBloc={alignerBloc} setBibliotheque={setBibliotheque} selectionner={selectionner} />;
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
      <BarreBloc
        placeToolbar={placeToolbar}
        toolbarBloc={toolbarBloc}
        toolbarAjout={toolbarAjout}
        ordre={ordre}
        deplacer={deplacer}
        basculer={basculer}
        dupliquerBloc={dupliquerBloc}
        supprimerBloc={supprimerBloc}
        selectionner={selectionner}
        setBibliotheque={setBibliotheque}
        onEntrer={() => window.clearTimeout(pointeur.current.sortie)}
      />
    ) : null;

  return (
    <div className="wpe">
      <EnTete
        route={route}
        page={page}
        estCreee={estCreee}
        creee={creee}
        pagesTriees={pagesTriees}
        piles={piles}
        annuler={annuler}
        retablir={retablir}
        appareil={appareil}
        setAppareil={setAppareil}
        setBibliotheque={setBibliotheque}
        statut={statut}
        etatStatut={etatStatut}
        urlApercu={urlApercu}
        occupe={occupe}
        modifie={modifie}
        enregistrer={enregistrer}
        publier={publier}
        allerA={allerA}
        sortirVers={sortirVers}
        choixPage={choixPage}
        setChoixPage={setChoixPage}
        menuAdmin={menuAdmin}
        setMenuAdmin={setMenuAdmin}
      />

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
              <OngletPage
                route={route}
                page={page}
                estCreee={estCreee}
                creee={creee}
                groupes={admin.groupes}
                majCreee={majCreee}
                nouvelleAdresse={nouvelleAdresse}
                setNouvelleAdresse={setNouvelleAdresse}
                changerAdresse={changerAdresse}
                dupliquerPage={dupliquerPage}
                supprimerPage={supprimerPage}
                titreSeo={titreSeo}
                descriptionSeo={descriptionSeo}
                defautTitreSeo={defautTitreSeo}
                defautDescriptionSeo={defautDescriptionSeo}
                majSeo={majSeo}
              />
            )}

            {onglet === "blocs" && <OngletBlocs lignes={lignes} ordre={ordre} masques={masques} deplacer={deplacer} basculer={basculer} supprimerBloc={supprimerBloc} selectionner={selectionner} setBibliotheque={setBibliotheque} />}

            {onglet === "contenus" && <OngletContenus page={page} estCreee={estCreee} contenu={contenu} partagees={partagees} champsLien={champsLien} selectionner={selectionner} recherche={recherche} setRecherche={setRecherche} />}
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
