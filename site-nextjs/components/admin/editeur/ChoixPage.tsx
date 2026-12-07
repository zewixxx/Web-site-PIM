/* Choix d'une autre page à modifier, sans quitter l'éditeur. */
import { useEffect, useRef, useState } from "react";
import type { InfoPage } from "@/components/blocs/RenduBloc";

/** Liste des pages du site, avec recherche, pour passer d'une page à l'autre sans quitter l'éditeur. */
export default function ChoixPage({ pages, actuelle, onChoisir, onFermer }: { pages: InfoPage[]; actuelle: string; onChoisir: (route: string) => void; onFermer: () => void }) {
  const [q, setQ] = useState("");
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dehors = (e: MouseEvent) => {
      if (boite.current !== null && !boite.current.contains(e.target as Node) && !(e.target as Element | null)?.closest?.(".wpe-choix-page")) onFermer();
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    document.addEventListener("mousedown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [onFermer]);
  const recherche = q.trim().toLowerCase();
  const liste = pages.filter((p) => recherche === "" || p.libelle.toLowerCase().includes(recherche) || p.route.toLowerCase().includes(recherche) || p.groupe.toLowerCase().includes(recherche));
  const groupes = [...new Set(liste.map((p) => p.groupe || "Pages"))];
  return (
    <div className="wpe-pages" ref={boite} role="dialog" aria-label="Modifier une autre page">
      <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une page…" aria-label="Chercher une page" />
      <div className="wpe-pages-liste">
        {groupes.map((g) => (
          <div key={g}>
            <p className="wpe-pages-groupe">{g}</p>
            <ul>
              {liste
                .filter((p) => (p.groupe || "Pages") === g)
                .map((p) => (
                  <li key={p.route}>
                    <button type="button" className={p.route === actuelle ? "actuelle" : undefined} aria-current={p.route === actuelle ? "page" : undefined} onClick={() => onChoisir(p.route)}>
                      {p.libelle}
                      {p.masquee ? <small> · retirée du site</small> : null}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {liste.length === 0 && <p className="adm-note">Aucune page trouvée.</p>}
      </div>
    </div>
  );
}
