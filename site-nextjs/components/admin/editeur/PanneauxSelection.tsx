/* Panneau « Sélection » de l'éditeur : un composant par type d'élément choisi dans l'aperçu (texte, image, lien,
   bloc du code, bloc ajouté, élément commun). Chaque panneau ne reçoit que ce qu'il affiche et les actions qu'il déclenche. */
import Link from "next/link";
import type { MouseEvent as ReactMouseEvent } from "react";
import { champsCommuns, TYPE_PAR_ID } from "@/lib/contenu/blocs";
import { cleImage, imageEffective, srcAffichee, type PorteeImage } from "@/lib/contenu/images";
import { domaineDuVolet } from "@/lib/contenu/produits-domaines";
import { LONGUEUR_ALT_MAX, LONGUEUR_TEXTE_MAX, type BlocPerso, type ChampImage, type ChampLien, type ChampTexte, type ImageModifiee, type PageManifeste } from "@/lib/contenu/types";
import { Champs } from "../ChampsFormulaire";
import Alignement from "./Alignement";
import PanneauLien from "./PanneauLien";
import { LIBELLE_ETAT, NOMS_COMMUN } from "./outils";
import type { PartieImage } from "./transformations";
import type { ActionsBloc, ActionsLien, AutrePage, BlocCode, Champ, ChoixBibliotheque, EtatPage, InfoPage, Selection } from "./types";

type Quitter = (e: ReactMouseEvent<HTMLAnchorElement>) => Promise<void>;

/** Rien de sélectionné : mode d'emploi. */
export function AideSelection({ estCreee, ajouts, setBibliotheque }: { estCreee: boolean; ajouts: BlocPerso[]; setBibliotheque: ChoixBibliotheque }) {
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

/** En-tête ou pied de page : communs à toutes les pages, réglés ailleurs. */
export function PanneauCommun({
  selection,
  route,
  catalogue,
  editable,
  ouvrirLien,
  quitter,
}: { selection: Extract<Selection, { type: "commun" }>; route: string; catalogue: InfoPage[]; quitter: Quitter } & Pick<ActionsLien, "editable" | "ouvrirLien">) {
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

/** Lien porté par un texte ou une image sélectionnés. */
function LienIntegre({ lien, titre, contenu, majLien, editable, ouvrirLien }: { lien: ChampLien; titre: string; contenu: EtatPage } & ActionsLien) {
  const href = contenu.liens?.[lien.k]?.href ?? lien.defaut;
  return <PanneauLien champ={lien} valeur={href} modifie={contenu.liens?.[lien.k] !== undefined} onChange={(h) => majLien(lien, h)} titre={titre} integre onOuvrir={editable(href) !== null ? () => ouvrirLien(href) : undefined} />;
}

export function PanneauTexte({
  champ,
  lien,
  contenu,
  majTexte,
  masquerTexte,
  majLien,
  editable,
  ouvrirLien,
}: { champ: ChampTexte; lien?: ChampLien; contenu: EtatPage; majTexte: (champ: ChampTexte, valeur: string) => void; masquerTexte: (champ: ChampTexte, masque: boolean) => void } & ActionsLien) {
  const retire = contenu.textesMasques?.includes(champ.k) === true;
  const valeur = contenu.textes?.[champ.k] ?? champ.defaut;
  const change = contenu.textes?.[champ.k] !== undefined;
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
          {lien !== undefined && <LienIntegre lien={lien} titre="Ce texte est un lien" contenu={contenu} majLien={majLien} editable={editable} ouvrirLien={ouvrirLien} />}
        </>
      )}
    </div>
  );
}

export function PanneauImage({
  champ,
  lien,
  choix,
  route,
  contenu,
  partagees,
  partageesInitiales,
  usages,
  imposees,
  occupe,
  majImage,
  setAussiAilleurs,
  choisirPourImage,
  preparerFichier,
  imposerPartout,
  allerA,
  quitter,
  majLien,
  editable,
  ouvrirLien,
}: {
  champ: ChampImage;
  lien?: ChampLien;
  /** portée des changements : cette image seulement, ou aussi les autres pages qui la montrent */
  choix: "partout" | "page";
  route: string;
  contenu: EtatPage;
  partagees: Record<string, ImageModifiee>;
  partageesInitiales: Record<string, ImageModifiee>;
  usages: Record<string, AutrePage[]>;
  imposees: ReadonlySet<string>;
  occupe: boolean;
  majImage: (champ: ChampImage, partie: PartieImage, ou?: "partout" | "page") => void;
  setAussiAilleurs: (k: string) => void;
  choisirPourImage: (champ: ChampImage) => Promise<void>;
  preparerFichier: (champ: ChampImage, fichier: File) => void;
  imposerPartout: (cle: string) => Promise<void>;
  allerA: (route: string) => Promise<void>;
  quitter: Quitter;
} & ActionsLien) {
  const cle = cleImage(champ);
  const locale = contenu.images?.[champ.k];
  const { modif, portee: etat } = imageEffective(locale, partagees[cle]);
  const voletDomaine = domaineDuVolet(route, champ.k);
  const autres = usages[cle] ?? [];
  const miniature = srcAffichee(modif, champ, true);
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
      {lien !== undefined && <LienIntegre lien={lien} titre="Cette image est un lien" contenu={contenu} majLien={majLien} editable={editable} ouvrirLien={ouvrirLien} />}
    </div>
  );
}

/** Boutons d'un bloc : monter, descendre, masquer, dupliquer, supprimer. */
export function BoutonsBloc({ id, ajout, ordonnable, fixe, ordre, masques, deplacer, basculer, dupliquerBloc, supprimerBloc }: { id: string; ajout: boolean; ordonnable: boolean; fixe: boolean } & ActionsBloc) {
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
}

/** Bloc ajouté dans l'administration : ses champs et son apparence. */
export function PanneauAjout({ b, actionsBloc, setBibliotheque, majBloc }: { b: BlocPerso; actionsBloc: ActionsBloc; setBibliotheque: ChoixBibliotheque; majBloc: (id: string, donnees: BlocPerso["donnees"]) => void }) {
  const type = TYPE_PAR_ID.get(b.type);
  if (type === undefined) return null;
  const x = typeof b.donnees.x === "number" ? b.donnees.x : 50;
  const y = typeof b.donnees.y === "number" ? b.donnees.y : 55;
  return (
    <div className="wpe-champ">
      <h2>{type.nom}</h2>
      <p className="adm-note">{type.description}</p>
      <BoutonsBloc id={b.id} ajout={true} ordonnable={true} fixe={false} {...actionsBloc} />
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

/** Bloc écrit dans le code de la page : alignement, place, et la liste de ses contenus. */
export function PanneauBloc({
  bloc,
  page,
  contenu,
  partagees,
  champsLien,
  actionsBloc,
  alignerBloc,
  setBibliotheque,
  selectionner,
}: {
  bloc: BlocCode;
  page: PageManifeste;
  contenu: EtatPage;
  partagees: Record<string, ImageModifiee>;
  champsLien: Map<string, ChampLien>;
  actionsBloc: ActionsBloc;
  alignerBloc: (id: string, align: "gauche" | "centre" | "droite") => void;
  setBibliotheque: ChoixBibliotheque;
  selectionner: (s: Selection, defiler?: boolean) => void;
}) {
const champsBloc = [...page.textes.filter((t) => t.bloc === bloc.id), ...page.images.filter((im) => im.bloc === bloc.id), ...(page.liens ?? []).filter((l) => l.bloc === bloc.id)];
return (
  <div className="wpe-champ">
    <h2>Bloc</h2>
    <p className="adm-note">{bloc.libelle}</p>
    <Alignement valeur={contenu.blocs?.align?.[bloc.id] ?? "gauche"} onChange={(align) => alignerBloc(bloc.id, align)} />
    {bloc.fixe ? <p className="adm-note">Ce bloc d’en-tête reste toujours en haut de la page.</p> : <BoutonsBloc id={bloc.id} ajout={false} ordonnable={bloc.ordonnable} fixe={false} {...actionsBloc} />}
    {!bloc.fixe && (
      <button type="button" className="adm-btn primaire" onClick={() => setBibliotheque({ apres: bloc.id })}>
        + Ajouter un bloc après celui-ci
      </button>
    )}
    {champsBloc.length > 0 && (
      <>
        <h3>Contenu du bloc</h3>
        <ul className="wpe-liste">{champsBloc.map((c) => <LigneChamp key={c.k} c={c} estLien={champsLien.has(c.k)} contenu={contenu} partagees={partagees} selectionner={selectionner} />)}</ul>
      </>
    )}
  </div>
);
}

/** Une ligne de la liste des contenus : texte, image ou lien, avec un aperçu ; un clic le sélectionne dans la page. */
export function LigneChamp({
  c,
  estLien,
  contenu,
  partagees,
  selectionner,
}: {
  c: Champ;
  estLien: boolean;
  contenu: EtatPage;
  partagees: Record<string, ImageModifiee>;
  selectionner: (s: Selection, defiler?: boolean) => void;
}) {
  if (estLien) {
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
