"use client";
/* Navigation de l'administration.
   - Barre latérale : rubriques groupées (Pilotage, Contenu, Site), carte « à publier » toujours visible, accès au site, déconnexion.
     Sur petit écran elle devient un tiroir ouvert par le bouton ☰ (fermé à chaque changement d'écran ou avec Échap).
   - Barre du haut : fil d'Ariane et recherche rapide (Ctrl+K / ⌘K) qui ouvre directement une page dans l'éditeur ou une rubrique. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type Rubrique = "tableau" | "stats" | "pages" | "produits" | "domaines" | "medias" | "apparence" | "versions";

interface PageNav {
  route: string;
  libelle: string;
  groupe: string;
  masquee: boolean;
}

const ICONES: Record<Rubrique | "site" | "sortie" | "chercher" | "menu", string> = {
  tableau: "M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z",
  stats: "M3 3v18h18 M7 16v-5 M12 16V7 M17 16v-8",
  pages: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z M14 3v6h6 M8 13h8 M8 17h6",
  produits: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.3 7L12 12l8.7-5 M12 22V12",
  domaines: "M12 2l9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 17l9 5 9-5",
  medias: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21",
  apparence: "M4 6h16 M4 12h10 M4 18h16 M18 10l2 2-2 2",
  versions: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2",
  site: "M15 3h6v6 M10 14L21 3 M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
  sortie: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
  chercher: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
  menu: "M3 6h18 M3 12h18 M3 18h18",
};

const SECTIONS: { titre: string; liens: { id: Rubrique; href: string; libelle: string; aide: string }[] }[] = [
  {
    titre: "Pilotage",
    liens: [
      { id: "tableau", href: "/admin", libelle: "Tableau de bord", aide: "Vue d’ensemble, publication" },
      { id: "stats", href: "/admin/statistiques", libelle: "Statistiques", aide: "Visites et pages vues" },
    ],
  },
  {
    titre: "Contenu",
    liens: [
      { id: "pages", href: "/admin/pages", libelle: "Pages", aide: "Toutes les pages du site" },
      { id: "produits", href: "/admin/produits", libelle: "Réalisations", aide: "Fiches réalisation" },
      { id: "domaines", href: "/admin/domaines", libelle: "Réalisations par domaine", aide: "Photo et volet de chaque réalisation, domaine par domaine" },
      { id: "medias", href: "/admin/medias", libelle: "Médias", aide: "Photos et images du site" },
    ],
  },
  {
    titre: "Site",
    liens: [
      { id: "apparence", href: "/admin/apparence", libelle: "Menu et apparence", aide: "Menu, pied de page, couleurs" },
      { id: "versions", href: "/admin/versions", libelle: "Versions", aide: "Anciennes publications" },
    ],
  },
];

const LIBELLES: Record<Rubrique, string> = Object.fromEntries(SECTIONS.flatMap((s) => s.liens.map((l) => [l.id, l.libelle]))) as Record<Rubrique, string>;

function Icone({ nom, taille = 20 }: { nom: keyof typeof ICONES; taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICONES[nom]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function NavigationAdmin({ csrf, actif, enAttente, pages, children }: { csrf: string; actif: Rubrique; enAttente: number; pages: PageNav[]; children: ReactNode }) {
  const chemin = usePathname();
  const [tiroir, setTiroir] = useState(false);
  const [recherche, setRecherche] = useState(false);
  const [cheminVu, setCheminVu] = useState(chemin);
  /* le tiroir se referme à chaque changement d'écran */
  if (cheminVu !== chemin) {
    setCheminVu(chemin);
    setTiroir(false);
    setRecherche(false);
  }

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setRecherche((v) => !v);
      } else if (e.key === "Escape") setTiroir(false);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, []);

  return (
    <div className={"adm-console" + (tiroir ? " tiroir-ouvert" : "")}>
      <aside className="adm-nav" id="adm-nav" aria-label="Administration">
        <Link className="adm-nav-marque" href="/admin">
          <img src="/img/logo-pim-industrie.webp" alt="PIM Industrie" width={120} height={25} />
          <span>Administration</span>
        </Link>

        <button type="button" className="adm-nav-chercher" onClick={() => setRecherche(true)}>
          <Icone nom="chercher" taille={17} />
          <span>Aller à une page…</span>
          <kbd>Ctrl K</kbd>
        </button>

        <nav className="adm-nav-liens">
          {SECTIONS.map((s) => (
            <div key={s.titre}>
              <p className="adm-nav-titre">{s.titre}</p>
              <ul>
                {s.liens.map((l) => (
                  <li key={l.id}>
                    <Link href={l.href} className={l.id === actif ? "actif" : undefined} aria-current={l.id === actif ? "page" : undefined} title={l.aide}>
                      <Icone nom={l.id} />
                      <span>{l.libelle}</span>
                      {l.id === "tableau" && enAttente > 0 && <b className="adm-bulle" aria-label={`${enAttente} modification(s) à publier`}>{enAttente}</b>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="adm-nav-bas">
          {enAttente > 0 ? (
            <Link className="adm-nav-publier" href="/admin#w-publier">
              <span className="pastille" aria-hidden="true" />
              <span>
                <b>
                  {enAttente} modification{enAttente > 1 ? "s" : ""}
                </b>
                <small>pas encore en ligne · Revoir et publier</small>
              </span>
            </Link>
          ) : (
            <p className="adm-nav-publier a-jour">
              <span className="pastille" aria-hidden="true" />
              <span>
                <b>Site à jour</b>
                <small>tout est publié</small>
              </span>
            </p>
          )}
          <a className="adm-nav-action" href="/" target="_blank" rel="noopener">
            <Icone nom="site" taille={18} />
            <span>Voir le site</span>
            <span className="sr"> (nouvel onglet)</span>
          </a>
          <form method="post" action="/admin/api/deconnexion">
            <input type="hidden" name="csrf" value={csrf} />
            <button type="submit" className="adm-nav-action">
              <Icone nom="sortie" taille={18} />
              <span>Se déconnecter</span>
            </button>
          </form>
        </div>
      </aside>
      <button type="button" className="adm-nav-voile" aria-label="Fermer le menu" tabIndex={tiroir ? 0 : -1} onClick={() => setTiroir(false)} />

      <div className="adm-zone">
        <header className="adm-barre">
          <button type="button" className="adm-barre-menu" aria-expanded={tiroir} aria-controls="adm-nav" onClick={() => setTiroir((v) => !v)}>
            <Icone nom="menu" />
            <span className="sr">Menu de l’administration</span>
          </button>
          <nav className="adm-ariane" aria-label="Fil d’Ariane">
            <Link href="/admin">Administration</Link>
            {actif !== "tableau" && (
              <>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{LIBELLES[actif]}</span>
              </>
            )}
          </nav>
          <span className="adm-espace" />
          <button type="button" className="adm-barre-chercher" onClick={() => setRecherche(true)} aria-label="Aller à une page (Ctrl+K)">
            <Icone nom="chercher" taille={18} />
          </button>
          <a className="adm-btn" href="/" target="_blank" rel="noopener">
            Voir le site ↗<span className="sr"> (nouvel onglet)</span>
          </a>
        </header>
        <main className="adm-contenu" id="contenu">
          {children}
        </main>
      </div>

      {recherche && <RechercheRapide pages={pages} onFermer={() => setRecherche(false)} />}
    </div>
  );
}

type Resultat = { cle: string; titre: string; detail: string; href: string };

/** Palette de recherche : rubriques de l'administration et toutes les pages (ouvertes dans l'éditeur). */
function RechercheRapide({ pages, onFermer }: { pages: PageNav[]; onFermer: () => void }) {
  const routeur = useRouter();
  const [q, setQ] = useState("");
  const [choix, setChoix] = useState(0);
  const liste = useRef<HTMLUListElement>(null);

  const tous = useMemo<Resultat[]>(
    () => [
      ...SECTIONS.flatMap((s) => s.liens.map((l) => ({ cle: "r" + l.id, titre: l.libelle, detail: l.aide, href: l.href }))),
      ...pages.map((p) => ({ cle: "p" + p.route, titre: p.libelle, detail: `${p.groupe || "Page"} · modifier${p.masquee ? " · retirée du site" : ""}`, href: "/admin/editer?page=" + encodeURIComponent(p.route) })),
    ],
    [pages],
  );
  const normal = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const mots = normal(q.trim()).split(/\s+/).filter(Boolean);
  const resultats = tous.filter((r) => mots.every((m) => normal(r.titre + " " + r.detail + " " + r.href).includes(m))).slice(0, 40);
  const actuel = Math.min(choix, Math.max(0, resultats.length - 1));

  const ouvrir = (r: Resultat | undefined) => {
    if (r === undefined) return;
    onFermer();
    routeur.push(r.href);
  };

  useEffect(() => {
    liste.current?.querySelector<HTMLElement>("[aria-selected='true']")?.scrollIntoView({ block: "nearest" });
  }, [actuel]);

  return (
    <div className="adm-palette-fond" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <div className="adm-palette" role="dialog" aria-modal="true" aria-label="Aller à une page">
        <input
          type="search"
          autoFocus
          value={q}
          placeholder="Chercher une page, une réalisation, une rubrique…"
          aria-label="Chercher"
          aria-controls="adm-palette-liste"
          onChange={(e) => {
            setQ(e.target.value);
            setChoix(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setChoix(Math.min(resultats.length - 1, actuel + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setChoix(Math.max(0, actuel - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              ouvrir(resultats[actuel]);
            } else if (e.key === "Escape") onFermer();
          }}
        />
        <ul id="adm-palette-liste" role="listbox" ref={liste}>
          {resultats.map((r, i) => (
            <li key={r.cle} role="option" aria-selected={i === actuel} onMouseEnter={() => setChoix(i)} onClick={() => ouvrir(r)}>
              <strong>{r.titre}</strong>
              <small>{r.detail}</small>
            </li>
          ))}
          {resultats.length === 0 && <li className="vide">Aucun résultat.</li>}
        </ul>
        <p className="adm-palette-aide">
          <kbd>↑</kbd> <kbd>↓</kbd> pour choisir · <kbd>Entrée</kbd> pour ouvrir · <kbd>Échap</kbd> pour fermer
        </p>
      </div>
    </div>
  );
}
