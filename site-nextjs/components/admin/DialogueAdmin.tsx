"use client";

import { useEffect, useRef, useState } from "react";
import { EVENEMENT_DIALOGUE, type DemandeDialogue } from "@/lib/client/dialogue";

export default function DialogueAdmin() {
  const [demande, setDemande] = useState<DemandeDialogue | null>(null);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ecouter = (e: Event) => setDemande((e as CustomEvent<DemandeDialogue>).detail);
    window.addEventListener(EVENEMENT_DIALOGUE, ecouter);
    return () => window.removeEventListener(EVENEMENT_DIALOGUE, ecouter);
  }, []);

  useEffect(() => {
    if (demande === null) return;
    bouton.current?.focus();
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer(false);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });

  function fermer(ok: boolean) {
    demande?.resoudre(ok);
    setDemande(null);
  }

  if (demande === null) return null;
  return (
    <div className="dlg-voile" onClick={() => fermer(false)}>
      <div className="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-titre" onClick={(e) => e.stopPropagation()}>
        <h2 id="dlg-titre">{demande.titre ?? (demande.danger ? "Confirmer la suppression" : "Confirmation")}</h2>
        <p>{demande.message}</p>
        <div className="dlg-actions">
          <button type="button" className="adm-btn" onClick={() => fermer(false)}>
            {demande.annuler ?? "Annuler"}
          </button>
          <button ref={bouton} type="button" className={"adm-btn " + (demande.danger ? "danger plein" : "primaire")} onClick={() => fermer(true)}>
            {demande.confirmer ?? "Confirmer"}
          </button>
        </div>
      </div>
    </div>
  );
}
