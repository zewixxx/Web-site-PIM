/* Cadre commun des écrans de gestion (tableau de bord, pages, médias, versions) : barre du haut et menu latéral. */
import Link from "next/link";
import type { ReactNode } from "react";

export type Rubrique = "tableau" | "stats" | "pages" | "produits" | "medias" | "apparence" | "versions";

const MENU: { id: Rubrique; href: string; libelle: string; icone: string }[] = [
  { id: "tableau", href: "/admin", libelle: "Tableau de bord", icone: "M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z" },
  { id: "stats", href: "/admin/statistiques", libelle: "Statistiques", icone: "M3 3v18h18 M7 16v-5 M12 16V7 M17 16v-8" },
  { id: "pages", href: "/admin/pages", libelle: "Pages", icone: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z M14 3v6h6 M8 13h8 M8 17h6" },
  { id: "produits", href: "/admin/produits", libelle: "Produits", icone: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.3 7L12 12l8.7-5 M12 22V12" },
  { id: "medias", href: "/admin/medias", libelle: "Médias", icone: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21" },
  { id: "apparence", href: "/admin/apparence", libelle: "Apparence", icone: "M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A3.7 3.7 0 0 0 21 10.7C21 6.4 17 3 12 3z M7.5 11a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M10.5 7.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M15.5 7.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" },
  { id: "versions", href: "/admin/versions", libelle: "Versions", icone: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2" },
];

function Icone({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Console({ csrf, actif, enAttente, children }: { csrf: string; actif: Rubrique; enAttente: number; children: ReactNode }) {
  return (
    <div className="adm-console">
      <header className="adm-haut">
        <a className="adm-haut-site" href="/" target="_blank" rel="noopener">
          PIM Industrie
          <span aria-hidden="true"> ↗</span>
          <span className="sr"> (ouvre le site dans un nouvel onglet)</span>
        </a>
        {enAttente > 0 && (
          <Link className="adm-haut-attente" href="/admin#w-publier">
            {enAttente} page{enAttente > 1 ? "s" : ""} à publier
          </Link>
        )}
        <span className="adm-espace" />
        <span className="adm-haut-bonjour">Bonjour, administrateur</span>
        <form method="post" action="/admin/api/deconnexion">
          <input type="hidden" name="csrf" value={csrf} />
          <button type="submit" className="adm-haut-sortie">
            Se déconnecter
          </button>
        </form>
      </header>

      <nav className="adm-menu" aria-label="Administration">
        <ul>
          {MENU.map((m) => (
            <li key={m.id}>
              <Link href={m.href} className={m.id === actif ? "actif" : undefined} aria-current={m.id === actif ? "page" : undefined}>
                <Icone d={m.icone} />
                <span>{m.libelle}</span>
                {m.id === "pages" && enAttente > 0 && <b className="adm-bulle">{enAttente}</b>}
              </Link>
            </li>
          ))}
          <li className="adm-menu-sep" aria-hidden="true" />
          <li>
            <a href="/" target="_blank" rel="noopener">
              <Icone d="M15 3h6v6 M10 14L21 3 M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <span>Voir le site</span>
            </a>
          </li>
        </ul>
      </nav>

      <main className="adm-contenu">{children}</main>
    </div>
  );
}
