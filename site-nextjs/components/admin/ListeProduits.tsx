"use client";
/* Catalogue des produits (fiches codées et produits ajoutés) : une carte par produit (image, services, accès à l'éditeur) ;
   « Ajouter une réalisation » en crée un nouveau ; le bouton « Sélectionner » du haut active les cases à cocher pour retirer des produits du site (réversible). */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import BoutonCreation from "./BoutonCreation";

export interface CarteProduit {
  route: string;
  libelle: string;
  groupe: string;
  image: string | null;
  services: number;
  masque: boolean;
  /** produit ajouté depuis l'administration (supprimable ; les fiches codées se retirent du site) */
  cree: boolean;
  nonPublie: boolean;
}

export default function ListeProduits({ produits, csrf, groupes, groupesExistants }: { produits: CarteProduit[]; csrf: string; groupes: string[]; groupesExistants: string[] }) {
  const routeur = useRouter();
  const [mode, setMode] = useState(false);
  const [choix, setChoix] = useState<Set<string>>(new Set());
  const [groupe, setGroupe] = useState("");
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);

  const q = recherche.trim().toLowerCase();
  const visibles = produits.filter((p) => (groupe === "" || p.groupe === groupe) && (q === "" || p.libelle.toLowerCase().includes(q)));
  const choisis = produits.filter((p) => choix.has(p.route));
  const aRetirer = choisis.filter((p) => !p.masque);
  const aReafficher = choisis.filter((p) => p.masque);

  function basculer(route: string) {
    setChoix((c) => {
      const n = new Set(c);
      if (!n.delete(route)) n.add(route);
      return n;
    });
  }

  function quitter() {
    setMode(false);
    setChoix(new Set());
  }

  async function appliquer(cibles: CarteProduit[], masquee: boolean) {
    if (cibles.length === 0) return;
    const nom = cibles.length === 1 ? `« ${cibles[0].libelle} »` : `${cibles.length} produits`;
    const question = masquee
      ? `Retirer ${nom} du site ? La page ne sera plus accessible aux visiteurs ni dans Google. Rien n’est effacé : vous pourrez la réafficher ici à tout moment.`
      : `Réafficher ${nom} sur le site ?`;
    if (!(await confirmer(question, { titre: masquee ? "Retirer du site ?" : "Réafficher sur le site ?", confirmer: masquee ? "Retirer" : "Réafficher", danger: masquee }))) return;
    setOccupe(true);
    const r = await appelerApi("/admin/api/masquer", csrf, { routes: cibles.map((p) => p.route), masquee });
    setOccupe(false);
    setMessage({ erreur: !r.ok, texte: r.ok ? (masquee ? `${nom} : retiré du site.` : `${nom} : de nouveau en ligne.`) : (r.message ?? "Action impossible.") });
    if (r.ok) {
      setChoix(new Set());
      routeur.refresh();
    }
  }

  async function supprimer(p: CarteProduit) {
    const compte = await appelerApi("/admin/api/pages", csrf, { action: "compter", route: p.route });
    const liens = typeof compte.liens === "number" ? compte.liens : 0;
    const avertissement = liens > 0 ? ` ${liens} lien${liens > 1 ? "s" : ""} mène${liens > 1 ? "nt" : ""} à cette réalisation.` : "";
    if (!(await confirmer(`« ${p.libelle} » sera supprimé du site immédiatement.${avertissement} Une copie reste dans « Versions » s’il était publié.`, { titre: "Supprimer cette réalisation ?", confirmer: "Supprimer", danger: true }))) return;
    setOccupe(true);
    const r = await appelerApi("/admin/api/pages", csrf, { action: "supprimer", route: p.route });
    setOccupe(false);
    setMessage({ erreur: !r.ok, texte: r.ok ? `« ${p.libelle} » est supprimé.` : (r.message ?? "Suppression impossible.") });
    if (r.ok) routeur.refresh();
  }

  async function dupliquer(p: CarteProduit) {
    setOccupe(true);
    const r = await appelerApi("/admin/api/pages", csrf, { action: "dupliquer", route: p.route, titre: `${p.libelle} (copie)` });
    setOccupe(false);
    setMessage({ erreur: !r.ok, texte: r.ok ? `« ${p.libelle} » est dupliqué : la copie est dans la liste.` : (r.message ?? "Duplication impossible.") });
    if (r.ok) routeur.refresh();
  }

  return (
    <>
      <div className="prd-barre">
        <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher une réalisation…" aria-label="Rechercher une réalisation" />
        <select value={groupe} onChange={(e) => setGroupe(e.target.value)} aria-label="Filtrer par catégorie">
          <option value="">Toutes les catégories</option>
          {groupes.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <span className="adm-espace" />
        {mode ? (
          <>
            <span className="adm-note">
              {choisis.length} sélectionné{choisis.length > 1 ? "s" : ""}
            </span>
            <button type="button" className="adm-btn" disabled={occupe} onClick={() => setChoix(new Set(visibles.map((p) => p.route)))}>
              Tout sélectionner
            </button>
            {aReafficher.length > 0 && (
              <button type="button" className="adm-btn" disabled={occupe} onClick={() => void appliquer(aReafficher, false)}>
                Réafficher ({aReafficher.length})
              </button>
            )}
            <button type="button" className="adm-btn danger" disabled={occupe || aRetirer.length === 0} onClick={() => void appliquer(aRetirer, true)}>
              Retirer du site ({aRetirer.length})
            </button>
            <button type="button" className="adm-btn primaire" onClick={quitter}>
              Terminer
            </button>
          </>
        ) : (
          <>
            <button type="button" className="adm-btn" onClick={() => setMode(true)}>
              Sélectionner
            </button>
            <BoutonCreation csrf={csrf} groupes={groupesExistants} modele="produit" libelle="Ajouter une réalisation" />
          </>
        )}
      </div>

      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}

      {visibles.length === 0 && <p className="adm-vide">Aucune réalisation ne correspond.</p>}

      {groupes
        .filter((g) => visibles.some((p) => p.groupe === g))
        .map((g) => (
          <section key={g} className="prd-groupe">
            <h2>{g}</h2>
            <ul className="prd-grille">
              {visibles
                .filter((p) => p.groupe === g)
                .map((p) => {
                  const coche = choix.has(p.route);
                  return (
                    <li key={p.route} className={"prd-carte" + (p.masque ? " masque" : "") + (coche ? " choisi" : "")}>
                      <div className="prd-image">
                        {p.image !== null ? <img src={p.image} alt="" loading="lazy" /> : <span>Sans image</span>}
                        {p.masque && <em className="prd-badge">Retiré du site</em>}
                        {!p.masque && p.nonPublie && <em className="prd-badge brouillon">Brouillon</em>}
                        {mode && (
                          <label className="prd-case">
                            <input type="checkbox" checked={coche} onChange={() => basculer(p.route)} />
                            <span className="sr">Sélectionner {p.libelle}</span>
                          </label>
                        )}
                      </div>
                      <div className="prd-corps">
                        <h3>{p.libelle}</h3>
                        <small>{p.cree ? "Réalisation ajoutée" : `${p.services} service${p.services > 1 ? "s" : ""}`}</small>
                        <div className="prd-boutons">
                          {p.cree ? (
                            <>
                              <Link className="adm-btn primaire" href={"/admin/editer?page=" + encodeURIComponent(p.route)}>
                                Modifier
                              </Link>
                              <button type="button" className="adm-btn" disabled={occupe} onClick={() => void dupliquer(p)}>
                                Dupliquer
                              </button>
                              <button type="button" className="adm-btn danger" disabled={occupe} onClick={() => void supprimer(p)}>
                                Supprimer
                              </button>
                            </>
                          ) : (
                            <>
                              <Link className="adm-btn primaire" href={"/admin/editer?page=" + encodeURIComponent(p.route)}>
                                Modifier la page
                              </Link>
                              <Link className="adm-btn" href={"/admin/produits?page=" + encodeURIComponent(p.route)}>
                                Fiche
                              </Link>
                              <Link className="adm-btn" href={"/admin/produits?onglet=services&page=" + encodeURIComponent(p.route)}>
                                Services
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
    </>
  );
}
