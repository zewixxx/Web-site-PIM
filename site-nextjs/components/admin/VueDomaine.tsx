"use client";
/* « Réalisations » filtrées sur un domaine : celles qu'y voit un visiteur, avec le même bloc que dans leur fiche ; les
   autres s'ajoutent d'un clic. */
import Link from "next/link";
import { useState } from "react";
import type { DomaineFiche } from "@/lib/server/realisation";
import { useAdmin } from "./ContexteAdmin";
import DomaineRealisation from "./DomaineRealisation";
import { agirRealisation, type Retour } from "./PhotoRealisation";

export interface LigneDomaine {
  route: string;
  libelle: string;
  domaine: DomaineFiche;
}

export default function VueDomaine({ cle, libelle, route: pageDomaine, lignes: initiales }: { cle: string; libelle: string; route: string; lignes: LigneDomaine[] }) {
  const { csrf } = useAdmin();
  const [lignes, setLignes] = useState(initiales);
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const presentes = lignes.filter((l) => l.domaine.present);
  const absentes = lignes.filter((l) => !l.domaine.present);

  function recevoir(r: Retour) {
    if ("erreur" in r) {
      setMessage({ erreur: true, texte: r.erreur });
      return;
    }
    const domaine = r.fiche.domaines.find((d) => d.cle === cle)!;
    setLignes((ls) => ls.map((l) => (l.route === r.fiche.route ? { ...l, domaine } : l)));
    setMessage({ erreur: false, texte: r.succes });
  }

  return (
    <>
      <div className="rea-barre">
        <b>
          {libelle} : {presentes.length} réalisation{presentes.length > 1 ? "s" : ""}
        </b>
        <div className="svc-actions">
          <a className="adm-btn" href={pageDomaine} target="_blank" rel="noopener">
            Page du domaine ↗
          </a>
          <a className="adm-btn" href={"/pages/entreprise/references#" + cle} target="_blank" rel="noopener">
            Réalisations filtrées ↗
          </a>
          <Link className="adm-btn primaire" href="/admin#w-publier">
            Aller publier
          </Link>
        </div>
      </div>

      <p className="rea-regle">
        <b>Chaque photo est indépendante.</b> En changer une ne change que cet emplacement.
      </p>

      {message !== null && (
        <p className={"rea-message adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
          <button type="button" aria-label="Fermer le message" onClick={() => setMessage(null)}>
            ×
          </button>
        </p>
      )}

      {absentes.length > 0 && (
        <details className="rea-ajouter">
          <summary>+ Ajouter une réalisation à ce domaine ({absentes.length} disponibles)</summary>
          <div className="rea-puces">
            {absentes.map((l) => (
              <button
                key={l.route}
                type="button"
                disabled={occupe}
                onClick={() => {
                  setOccupe(true);
                  void agirRealisation(csrf, l.route, { type: "domaine", domaine: cle, present: true }, `« ${l.libelle} » ajoutée au domaine ${libelle}.`).then((r) => {
                    recevoir(r);
                    setOccupe(false);
                  });
                }}
              >
                + {l.libelle}
              </button>
            ))}
          </div>
        </details>
      )}

      <section className="rea-section">
        {presentes.map((l) => (
          <DomaineRealisation key={l.route} route={l.route} domaine={l.domaine} titre={l.libelle} lien={<Link href={"/admin/produits?page=" + encodeURIComponent(l.route)}>Ouvrir la réalisation</Link>} onRetour={recevoir} />
        ))}
        {presentes.length === 0 && <p className="adm-vide">Aucune réalisation dans ce domaine.</p>}
      </section>
    </>
  );
}
