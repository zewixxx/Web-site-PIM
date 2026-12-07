/* Onglets « Page », « Blocs » et « Contenu » du panneau latéral de l'éditeur. */
import { LONGUEUR_DESCRIPTION_MAX, LONGUEUR_TITRE_MAX, type ChampLien, type ImageModifiee, type MetaCreee, type PageManifeste } from "@/lib/contenu/types";
import { SelecteurImage } from "../ChampsFormulaire";
import { LigneChamp } from "./PanneauxSelection";
import type { ActionsBloc, ChoixBibliotheque, EtatPage, Selection } from "./types";

/** Réglages de la page : fiche d'une page créée (titre, catégorie, adresse…) et référencement. */
export function OngletPage({
  route,
  page,
  estCreee,
  creee,
  groupes,
  majCreee,
  nouvelleAdresse,
  setNouvelleAdresse,
  changerAdresse,
  dupliquerPage,
  supprimerPage,
  titreSeo,
  descriptionSeo,
  defautTitreSeo,
  defautDescriptionSeo,
  majSeo,
}: {
  route: string;
  page: PageManifeste;
  estCreee: boolean;
  creee: MetaCreee | undefined;
  groupes: string[];
  majCreee: (partie: Partial<MetaCreee>) => void;
  nouvelleAdresse: string;
  setNouvelleAdresse: (v: string) => void;
  changerAdresse: () => Promise<void>;
  dupliquerPage: () => Promise<void>;
  supprimerPage: () => Promise<void>;
  titreSeo: string;
  descriptionSeo: string;
  defautTitreSeo: string;
  defautDescriptionSeo: string;
  majSeo: (cle: "title" | "description", valeur: string, defaut: string) => void;
}) {
  return (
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
            {groupes.map((g) => (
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
  );
}

/** Une ligne de la liste des blocs. */
export interface LigneBloc {
  id: string;
  libelle: string;
  fixe: boolean;
  ordonnable: boolean;
  ajout: boolean;
}

/** Liste des blocs : ordre, masquage, suppression. */
export function OngletBlocs({
  lignes,
  ordre,
  masques,
  deplacer,
  basculer,
  supprimerBloc,
  selectionner,
  setBibliotheque,
}: { lignes: LigneBloc[]; selectionner: (s: Selection, defiler?: boolean) => void; setBibliotheque: ChoixBibliotheque } & Omit<ActionsBloc, "dupliquerBloc">) {
  return (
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
  );
}

/** Tous les contenus de la page, par bloc, avec recherche. */
export function OngletContenus({
  page,
  estCreee,
  contenu,
  partagees,
  champsLien,
  selectionner,
  recherche,
  setRecherche,
}: {
  page: PageManifeste;
  estCreee: boolean;
  contenu: EtatPage;
  partagees: Record<string, ImageModifiee>;
  champsLien: Map<string, ChampLien>;
  selectionner: (s: Selection, defiler?: boolean) => void;
  recherche: string;
  setRecherche: (v: string) => void;
}) {
  const q = recherche.trim().toLowerCase();
  const correspond = (...valeurs: string[]) => q === "" || valeurs.some((v) => v.toLowerCase().includes(q));
  return (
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
            <ul className="wpe-liste">{champs.map((c) => <LigneChamp key={c.k} c={c} estLien={champsLien.has(c.k)} contenu={contenu} partagees={partagees} selectionner={selectionner} />)}</ul>
          </details>
        );
      })}
    </div>
  );
}
