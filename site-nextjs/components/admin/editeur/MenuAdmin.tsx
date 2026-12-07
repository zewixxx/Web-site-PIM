/* Menu de l'administration ouvert depuis l'éditeur. */
import { useEffect, useRef } from "react";

const RUBRIQUES_ADMIN: [string, string][] = [
  ["/admin", "Tableau de bord"],
  ["/admin/pages", "Toutes les pages"],
  ["/admin/produits", "Réalisations"],
  ["/admin/medias", "Médias"],
  ["/admin/apparence", "Menu et apparence"],
  ["/admin/versions", "Versions"],
];

/** Menu de l'administration ouvert depuis l'éditeur (le brouillon est enregistré avant de partir). */
export default function MenuAdmin({ onFermer, onAller }: { onFermer: () => void; onAller: (href: string) => void }) {
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dehors = (e: MouseEvent) => {
      if (boite.current !== null && !boite.current.contains(e.target as Node) && !(e.target as Element | null)?.closest?.(".wpe-retour")) onFermer();
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    document.addEventListener("mousedown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [onFermer]);
  return (
    <div className="wpe-menu-liste" role="menu" ref={boite}>
      <p className="wpe-pages-groupe">Administration</p>
      {RUBRIQUES_ADMIN.map(([href, libelle]) => (
        <button key={href} type="button" role="menuitem" onClick={() => onAller(href)}>
          {libelle}
        </button>
      ))}
      <hr />
      <a role="menuitem" href="/" target="_blank" rel="noopener">
        Voir le site ↗
      </a>
    </div>
  );
}
