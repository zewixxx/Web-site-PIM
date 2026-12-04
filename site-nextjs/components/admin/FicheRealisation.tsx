"use client";
/* Une réalisation, tout sur une seule page : ses photos, ses domaines, ses textes, ses services. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import type { ServiceProduit } from "@/lib/contenu/types";
import type { FicheRealisation as Fiche } from "@/lib/server/realisation";
import { useAdmin } from "./ContexteAdmin";
import DomaineRealisation from "./DomaineRealisation";
import GestionServices from "./GestionServices";
import PhotoRealisation, { agirRealisation, type Retour } from "./PhotoRealisation";

export default function FicheRealisation({ initial, services }: { initial: Fiche; services: ServiceProduit[] }) {
  const { csrf } = useAdmin();
  const routeur = useRouter();
  const [fiche, setFiche] = useState(initial);
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState("");
  const [saisies, setSaisies] = useState<Record<string, string>>({});
  const [recherche, setRecherche] = useState("");
  const editeur = "/admin/editer?page=" + encodeURIComponent(fiche.route);

  function recevoir(r: Retour) {
    if ("erreur" in r) setMessage({ erreur: true, texte: r.erreur });
    else {
      setFiche(r.fiche);
      setMessage({ erreur: false, texte: r.succes });
      routeur.refresh();
    }
  }

  async function ajouter(cle: string, libelle: string) {
    setOccupe(cle);
    recevoir(await agirRealisation(csrf, fiche.route, { type: "domaine", domaine: cle, present: true }, `Ajoutée au domaine ${libelle}.`));
    setOccupe("");
  }

  const modifies = fiche.textes.filter((t) => saisies[t.k] !== undefined && saisies[t.k] !== t.valeur);
  async function enregistrerTextes() {
    setOccupe("textes");
    const r = await agirRealisation(csrf, fiche.route, { type: "textes", textes: Object.fromEntries(modifies.map((t) => [t.k, saisies[t.k]])) }, "Textes enregistrés.");
    setOccupe("");
    if (!("erreur" in r)) setSaisies({});
    recevoir(r);
  }

  async function publier() {
    if (!(await confirmer("Les modifications de cette réalisation seront visibles par tous les visiteurs.", { titre: "Publier cette réalisation ?", confirmer: "Publier" }))) return;
    setOccupe("publier");
    const r = await appelerApi("/admin/api/publier", csrf, { route: fiche.route });
    setOccupe("");
    setMessage({ erreur: !r.ok, texte: r.ok ? "Réalisation publiée : les modifications sont en ligne." : (r.message ?? "Publication impossible.") });
    if (r.ok) {
      /* plus rien à publier : on retire les repères */
      const calme = <T extends { aPublier: boolean }>(p: T): T => ({ ...p, aPublier: false });
      setFiche((f) => ({ ...f, aPublier: false, photos: f.photos.map(calme), domaines: f.domaines.map((d) => ({ ...d, volet: d.volet && calme(d.volet), vignette: calme(d.vignette) })) }));
      routeur.refresh();
    }
  }

  const presents = fiche.domaines.filter((d) => d.present);
  const q = recherche.trim().toLowerCase();
  const textes = fiche.textes.filter((t) => q === "" || t.libelle.toLowerCase().includes(q) || (saisies[t.k] ?? t.valeur).toLowerCase().includes(q));
  const groupes = [...new Set(textes.map((t) => t.groupe))];

  return (
    <>
      <div className="rea-barre">
        <nav aria-label="Aller à">
          {fiche.codee && <a href="#photos">Photos</a>}
          <a href="#domaines">Domaines ({presents.length})</a>
          {fiche.codee && <a href="#textes">Textes</a>}
          {fiche.codee && <a href="#services">Services</a>}
        </nav>
        <div className="svc-actions">
          {fiche.aPublier && <span className="svc-attente">Modifications à publier</span>}
          <Link className="adm-btn" href={editeur}>
            {fiche.codee ? "Éditeur visuel" : "Composer la page"}
          </Link>
          <a className="adm-btn" href={fiche.route} target="_blank" rel="noopener">
            Voir la page ↗
          </a>
          <button type="button" className="adm-btn primaire" disabled={occupe !== "" || !fiche.aPublier} onClick={() => void publier()}>
            {occupe === "publier" ? "Publication…" : "Publier"}
          </button>
        </div>
      </div>

      <p className="rea-regle">
        <b>Chaque photo est indépendante.</b> En changer une ne change que cet emplacement. Cliquez sur une photo (ou déposez un fichier dessus), puis publiez.
      </p>

      {message !== null && (
        <p className={"rea-message adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
          <button type="button" aria-label="Fermer le message" onClick={() => setMessage(null)}>
            ×
          </button>
        </p>
      )}

      {fiche.codee && (
        <section className="rea-section" id="photos">
          <h2>Photos de la page</h2>
          {fiche.photos.length === 0 ? (
            <p className="adm-vide">Cette page n’a pas de photo modifiable.</p>
          ) : (
            <div className="rea-grille">
              {fiche.photos.map((p) => (
                <PhotoRealisation key={p.lieu.type === "image" ? p.lieu.k : p.titre} route={fiche.route} photo={p} titre={p.titre} aide={p.description} onRetour={recevoir} />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="rea-section" id="domaines">
        <h2>Domaines d’activité</h2>
        <p className="adm-note">Les domaines allumés sont ceux où cette réalisation figure.</p>
        <div className="rea-puces">
          {fiche.domaines.map((d) => (
            <button
              key={d.cle}
              type="button"
              className={d.present ? "actif" : undefined}
              aria-pressed={d.present}
              disabled={occupe !== ""}
              onClick={() => (d.present ? document.getElementById("domaine-" + d.cle)?.scrollIntoView({ behavior: "smooth", block: "start" }) : void ajouter(d.cle, d.libelle))}
            >
              {d.present ? "✓ " : "+ "}
              {d.libelle}
            </button>
          ))}
        </div>
        {presents.map((d) => (
          <DomaineRealisation key={d.cle} route={fiche.route} domaine={d} titre={d.libelle} onRetour={recevoir} />
        ))}
      </section>

      {fiche.codee && (
        <section className="rea-section" id="textes">
          <h2>Textes de la page</h2>
          <div className="rea-recherche">
            <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un texte…" aria-label="Rechercher un texte" />
            <span className="adm-note">{modifies.length > 0 ? `${modifies.length} texte${modifies.length > 1 ? "s" : ""} à enregistrer` : "Ouvrez une partie de la page pour modifier ses textes."}</span>
            {modifies.length > 0 && (
              <button type="button" className="adm-btn primaire" disabled={occupe !== ""} onClick={() => void enregistrerTextes()}>
                {occupe === "textes" ? "Enregistrement…" : "Enregistrer les textes"}
              </button>
            )}
          </div>
          {groupes.map((g) => (
            <details key={g} className="prd-texte-groupe" open={q !== "" || undefined}>
              <summary>{g}</summary>
              {textes
                .filter((t) => t.groupe === g)
                .map((t) => {
                  const valeur = saisies[t.k] ?? t.valeur;
                  return (
                    <label key={t.k} className="prd-texte">
                      <span>{t.libelle}</span>
                      <textarea value={valeur} rows={Math.min(8, Math.max(1, Math.ceil(valeur.length / 90)))} maxLength={4000} onChange={(e) => setSaisies((s) => ({ ...s, [t.k]: e.target.value }))} />
                    </label>
                  );
                })}
            </details>
          ))}
          {groupes.length === 0 && <p className="adm-vide">Aucun texte ne correspond.</p>}
        </section>
      )}

      {fiche.codee && (
        <section className="rea-section" id="services">
          <h2>Services</h2>
          <GestionServices route={fiche.route} csrf={csrf} services={services} />
        </section>
      )}
    </>
  );
}
