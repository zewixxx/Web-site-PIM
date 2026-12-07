/* Barre d'outils posée sur le bloc survolé ou sélectionné dans l'aperçu. */
import { TYPE_PAR_ID } from "@/lib/contenu/blocs";
import type { ActionsBloc, BlocCode, BlocPerso, ChoixBibliotheque, Rect, Selection } from "./types";

export default function BarreBloc({
  placeToolbar,
  toolbarBloc,
  toolbarAjout,
  ordre,
  deplacer,
  basculer,
  dupliquerBloc,
  supprimerBloc,
  selectionner,
  setBibliotheque,
  onEntrer,
}: {
  placeToolbar: Rect & { id: string };
  toolbarBloc?: BlocCode;
  toolbarAjout?: BlocPerso;
  selectionner: (s: Selection, defiler?: boolean) => void;
  setBibliotheque: ChoixBibliotheque;
  onEntrer: () => void;
} & Omit<ActionsBloc, "masques">) {
  return (
  <div className="wpe-barre-bloc" style={{ left: Math.max(6, placeToolbar.x + 6), top: Math.max(6, placeToolbar.y + 6) }} onMouseEnter={onEntrer}>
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
  );
}
