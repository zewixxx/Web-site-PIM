"use client";
/* Fenêtre « Ajouter un bloc » : tous les types de blocs, classés par rubrique, avec une courte explication. */
import { useEffect, useState } from "react";
import { RUBRIQUES_BLOCS, TYPES_BLOCS } from "@/lib/contenu/blocs";

export default function BibliothequeBlocs({ onChoisir, onFermer }: { onChoisir: (type: string) => void; onFermer: () => void }) {
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFermer();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);

  const q = recherche.trim().toLowerCase();
  const types = TYPES_BLOCS.filter((t) => q === "" || t.nom.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));

  return (
    <div className="mdl-voile" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <div className="mdl-fenetre mdl-blocs" role="dialog" aria-modal="true" aria-label="Ajouter un bloc">
        <header className="mdl-haut">
          <h2>Ajouter un bloc</h2>
          <span className="adm-espace" />
          <input type="search" autoFocus value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un bloc…" aria-label="Rechercher un bloc" />
          <button type="button" className="svc-fermer" onClick={onFermer} aria-label="Fermer">
            ×
          </button>
        </header>
        <div className="mdl-corps">
          {types.length === 0 && <p className="adm-vide">Aucun bloc ne correspond.</p>}
          {RUBRIQUES_BLOCS.filter((r) => types.some((t) => t.rubrique === r)).map((rubrique) => (
            <section key={rubrique}>
              <h3 className="bib-rubrique">{rubrique}</h3>
              <ul className="bib-grille">
                {types
                  .filter((t) => t.rubrique === rubrique)
                  .map((t) => (
                    <li key={t.id}>
                      <button type="button" onClick={() => onChoisir(t.id)}>
                        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <path d={t.icone} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <strong>{t.nom}</strong>
                        <small>{t.description}</small>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
