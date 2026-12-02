"use client";
/* Liste des pages, comme l'écran « Pages » de WordPress : filtres par statut et par catégorie, recherche, tri, actions au survol
   (modifier, afficher, publier, dupliquer, retirer du site, supprimer) et bouton « Ajouter une page ». */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import BoutonCreation from "./BoutonCreation";

export interface LignePage {
  route: string;
  libelle: string;
  groupe: string;
  modifiee: boolean;
  /** date ISO de la dernière publication de la page, ou null (contenu d'origine) */
  date: string | null;
  /** page créée dans l'administration (les autres sont codées) */
  creee: boolean;
  produit: boolean;
  /** retirée du site (404 pour les visiteurs) */
  masquee: boolean;
  /** page créée qui n'a pas encore été publiée */
  jamaisPubliee: boolean;
  /** accueil et pages du formulaire de contact : ne se retirent pas */
  protegee: boolean;
}

type Statut = "tous" | "brouillons" | "publiees" | "retirees";

export default function ListePages({ pages, csrf, filtreInitial, ordreGroupes, groupes: groupesExistants }: { pages: LignePage[]; csrf: string; filtreInitial: "tous" | "brouillons"; ordreGroupes: string[]; groupes: string[] }) {
  const routeur = useRouter();
  const [statut, setStatut] = useState<Statut>(filtreInitial);
  const [groupe, setGroupe] = useState("");
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);

  const nbBrouillons = pages.filter((p) => p.modifiee && !p.masquee).length;
  const nbRetirees = pages.filter((p) => p.masquee).length;
  const groupes = useMemo(() => [...new Set(pages.map((p) => p.groupe))].sort((a, b) => (ordreGroupes.includes(a) ? ordreGroupes.indexOf(a) : 99) - (ordreGroupes.includes(b) ? ordreGroupes.indexOf(b) : 99) || a.localeCompare(b, "fr")), [pages, ordreGroupes]);

  const q = recherche.trim().toLowerCase();
  const lignes = pages
    .filter((p) => (statut === "retirees" ? p.masquee : !p.masquee))
    .filter((p) => (statut === "brouillons" ? p.modifiee : statut === "publiees" ? !p.modifiee : true))
    .filter((p) => groupe === "" || p.groupe === groupe)
    .filter((p) => q === "" || p.libelle.toLowerCase().includes(q) || p.route.toLowerCase().includes(q) || p.groupe.toLowerCase().includes(q));
  lignes.sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"));

  async function agir(url: string, corps: object, confirmation: string | null, succes: string, options?: { titre?: string; confirmer?: string; danger?: boolean }) {
    if (confirmation !== null && !(await confirmer(confirmation, options))) return;
    setOccupe(true);
    const r = await appelerApi(url, csrf, corps);
    setOccupe(false);
    setMessage({ erreur: !r.ok, texte: r.ok ? succes : (r.message ?? "Échec.") });
    if (r.ok) routeur.refresh();
  }

  async function supprimer(p: LignePage) {
    const compte = await appelerApi("/admin/api/pages", csrf, { action: "compter", route: p.route });
    const liens = typeof compte.liens === "number" ? compte.liens : 0;
    const avertissement = liens > 0 ? ` ${liens} lien${liens > 1 ? "s" : ""} (menus, boutons, pied de page…) mène${liens > 1 ? "nt" : ""} à cette page.` : "";
    await agir("/admin/api/pages", { action: "supprimer", route: p.route }, `« ${p.libelle} » sera supprimée du site immédiatement.${avertissement} Une copie reste dans « Versions » si elle était publiée.`, `« ${p.libelle} » est supprimée.`, {
      titre: "Supprimer cette page ?",
      confirmer: "Supprimer",
      danger: true,
    });
  }

  const adresse = (route: string) => route;

  return (
    <>
      <div className="adm-entete">
        <ul className="adm-filtres" aria-label="Filtrer par statut">
          {(
            [
              ["tous", "Toutes", pages.filter((p) => !p.masquee).length],
              ["brouillons", "Brouillons à publier", nbBrouillons],
              ["publiees", "Publiées", pages.filter((p) => !p.masquee && !p.modifiee).length],
              ["retirees", "Retirées du site", nbRetirees],
            ] as const
          ).map(([id, libelle, n], i) => (
            <li key={id}>
              {i > 0 && <span aria-hidden="true"> | </span>}
              <button type="button" className={statut === id ? "actif" : undefined} aria-pressed={statut === id} onClick={() => setStatut(id)}>
                {libelle} <span className="adm-compte">({n})</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="svc-actions">
          <BoutonCreation csrf={csrf} groupes={groupesExistants} modele="produit" libelle="Ajouter un produit" primaire={false} />
          <BoutonCreation csrf={csrf} groupes={groupesExistants} modele="page" libelle="Ajouter une page" />
        </div>
      </div>

      <div className="pgl-cherche">
        <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Tapez le nom de la page, par exemple « clavier plat » ou « contact »…" aria-label="Rechercher une page" autoFocus />
      </div>
      <div className="pgl-cats" role="group" aria-label="Filtrer par catégorie">
        <button type="button" className={groupe === "" ? "actif" : undefined} aria-pressed={groupe === ""} onClick={() => setGroupe("")}>
          Toutes <span className="adm-compte">({pages.filter((p) => !p.masquee).length})</span>
        </button>
        {groupes.map((g) => (
          <button key={g} type="button" className={groupe === g ? "actif" : undefined} aria-pressed={groupe === g} onClick={() => setGroupe(groupe === g ? "" : g)}>
            {g} <span className="adm-compte">({pages.filter((p) => p.groupe === g && !p.masquee).length})</span>
          </button>
        ))}
      </div>

      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}

      {lignes.length === 0 && <p className="adm-vide">Aucune page ne correspond.</p>}
      {groupes
        .filter((g) => lignes.some((p) => p.groupe === g))
        .map((g) => (
          <section key={g} className="pgl-groupe">
            <h2>
              {g} <span className="adm-compte">({lignes.filter((p) => p.groupe === g).length})</span>
            </h2>
            <ul className="pgl-grille">
              {lignes
                .filter((p) => p.groupe === g)
                .map((p) => (
                  <li key={p.route}>
                    <Link className="pgl-titre" href={"/admin/editer?page=" + encodeURIComponent(p.route)}>
                      {p.libelle}
                    </Link>
                    {p.creee && <span className="adm-pastille">{p.produit ? "Produit" : "Page"} ajouté{p.produit ? "" : "e"}</span>}
                    {p.jamaisPubliee ? <span className="adm-etat-ligne"> — Brouillon</span> : p.modifiee && <span className="adm-etat-ligne"> — À publier</span>}
                    {p.masquee && <span className="adm-etat-ligne"> — Retirée</span>}
                    <small className="adm-url">{p.route}</small>
                    <div className="pgl-actions">
                  <Link href={"/admin/editer?page=" + encodeURIComponent(p.route)}>Modifier</Link>
                  <span aria-hidden="true"> | </span>
                  <a href={adresse(p.route)} target="_blank" rel="noopener">
                    {p.jamaisPubliee ? "Aperçu" : "Afficher"}
                    <span className="sr"> (nouvel onglet)</span>
                  </a>
                  {p.modifiee && (
                    <>
                      <span aria-hidden="true"> | </span>
                      <button type="button" disabled={occupe} onClick={() => void agir("/admin/api/publier", { route: p.route }, `Publier « ${p.libelle} » ? Les modifications seront visibles par tous les visiteurs.`, `« ${p.libelle} » est publiée.`)}>
                        Publier
                      </button>
                      {!p.jamaisPubliee && (
                        <>
                          <span aria-hidden="true"> | </span>
                          <button type="button" className="supprimer" disabled={occupe} onClick={() => void agir("/admin/api/annuler", { route: p.route }, `Abandonner les modifications non publiées de « ${p.libelle} » ?`, `Brouillon de « ${p.libelle} » abandonné.`)}>
                            Annuler les modifications
                          </button>
                        </>
                      )}
                    </>
                  )}
                  {p.creee && (
                    <>
                      <span aria-hidden="true"> | </span>
                      <button type="button" disabled={occupe} onClick={() => void agir("/admin/api/pages", { action: "dupliquer", route: p.route, titre: `${p.libelle} (copie)` }, null, `« ${p.libelle} » est dupliquée (voir la liste).`)}>
                        Dupliquer
                      </button>
                    </>
                  )}
                  {!p.protegee && !p.jamaisPubliee && (
                    <>
                      <span aria-hidden="true"> | </span>
                      <button
                        type="button"
                        className={p.masquee ? undefined : "supprimer"}
                        disabled={occupe}
                        onClick={() =>
                          void agir(
                            "/admin/api/masquer",
                            { routes: [p.route], masquee: !p.masquee },
                            p.masquee ? `Réafficher « ${p.libelle} » sur le site ?` : `Retirer « ${p.libelle} » du site ? La page ne sera plus accessible aux visiteurs ni dans Google. Rien n’est effacé : vous pourrez la réafficher ici à tout moment.`,
                            p.masquee ? `« ${p.libelle} » est de nouveau en ligne.` : `« ${p.libelle} » est retirée du site.`,
                            { titre: p.masquee ? "Réafficher sur le site ?" : "Retirer du site ?", confirmer: p.masquee ? "Réafficher" : "Retirer", danger: !p.masquee },
                          )
                        }
                      >
                        {p.masquee ? "Réafficher" : "Retirer du site"}
                      </button>
                    </>
                  )}
                  {p.creee && (
                    <>
                      <span aria-hidden="true"> | </span>
                      <button type="button" className="supprimer" disabled={occupe} onClick={() => void supprimer(p)}>
                        Supprimer
                      </button>
                    </>
                  )}
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      <p className="adm-note">{lignes.length} page{lignes.length > 1 ? "s" : ""}</p>
    </>
  );
}
