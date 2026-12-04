"use client";
/* Une réalisation dans un domaine : ses deux photos (dans la fiche, en vignette), son texte, et le retrait du domaine.
   Le même bloc sert dans la fiche d'une réalisation et dans la liste « par domaine ». */
import { useState, type ReactNode } from "react";
import { confirmer } from "@/lib/client/dialogue";
import type { DomaineFiche } from "@/lib/server/realisation";
import { useAdmin } from "./ContexteAdmin";
import PhotoRealisation, { agirRealisation, type Retour } from "./PhotoRealisation";

export default function DomaineRealisation({ route, domaine, titre, lien, onRetour }: { route: string; domaine: DomaineFiche; titre: string; lien?: ReactNode; onRetour: (r: Retour) => void }) {
  const { csrf } = useAdmin();
  const [saisie, setSaisie] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const texte = saisie ?? domaine.texte;
  const change = saisie !== null && saisie !== domaine.texte;

  async function retirer() {
    if (!(await confirmer(`La réalisation n’apparaîtra plus dans le domaine ${domaine.libelle} (une fois publié). Ses photos et son texte sont gardés si vous la remettez.`, { titre: "Retirer de ce domaine ?", confirmer: "Retirer", danger: true }))) return;
    setOccupe(true);
    onRetour(await agirRealisation(csrf, route, { type: "domaine", domaine: domaine.cle, present: false }, `Retirée du domaine ${domaine.libelle}.`));
    setOccupe(false);
  }

  async function enregistrerTexte() {
    setOccupe(true);
    const r = await agirRealisation(csrf, route, { type: "texte-domaine", domaine: domaine.cle, valeur: texte }, "Texte enregistré.");
    setOccupe(false);
    if (!("erreur" in r)) setSaisie(null);
    onRetour(r);
  }

  return (
    <article className="rea-domaine" id={"domaine-" + domaine.cle}>
      <header>
        <h3>{titre}</h3>
        <div>
          {lien}
          <a href={domaine.volet !== null ? domaine.href : domaine.route} target="_blank" rel="noopener">
            Voir sur le site ↗
          </a>
          <button type="button" className="rea-lien danger" disabled={occupe} onClick={() => void retirer()}>
            Retirer de ce domaine
          </button>
        </div>
      </header>
      <div className="rea-domaine-corps">
        {domaine.volet !== null && <PhotoRealisation route={route} photo={domaine.volet} titre="① Dans la fiche" aide={`Volet « ${domaine.libelle} » de la page de la réalisation`} onRetour={onRetour} />}
        <PhotoRealisation route={route} photo={domaine.vignette} titre={domaine.volet !== null ? "② Vignette" : "Vignette"} aide={`Page ${domaine.libelle} et Réalisations filtrées`} onRetour={onRetour} />
        <div className="rea-texte">
          <label>
            <h4>Texte pour ce domaine</h4>
            <textarea rows={5} maxLength={4000} value={texte} onChange={(e) => setSaisie(e.target.value)} />
          </label>
          {change && (
            <div className="rea-actions">
              <button type="button" className="adm-btn primaire" disabled={occupe} onClick={() => void enregistrerTexte()}>
                Enregistrer le texte
              </button>
              <button type="button" className="adm-btn" disabled={occupe} onClick={() => setSaisie(null)}>
                Annuler
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
