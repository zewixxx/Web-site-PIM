/* Réglage d'un lien : adresse, retour à l'adresse d'origine, ouverture de la page liée. */
import type { ChampLien } from "@/lib/contenu/types";
import { SelecteurLien } from "../ChampsFormulaire";

export default function PanneauLien({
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
