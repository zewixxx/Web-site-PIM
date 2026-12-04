/* Choix « toutes les réalisations » ou un domaine d'activité, en haut de l'écran Réalisations. */
import Link from "next/link";

export default function FiltreDomaine({ valeur, options }: { valeur: string; options: { cle: string; libelle: string; nombre: number }[] }) {
  return (
    <nav className="rea-puces rea-filtre" aria-label="Voir par domaine d’activité">
      <Link href="/admin/produits" className={valeur === "" ? "actif" : undefined} aria-current={valeur === "" ? "page" : undefined}>
        Toutes
      </Link>
      {options.map((o) => (
        <Link key={o.cle} href={"/admin/produits?domaine=" + o.cle} className={valeur === o.cle ? "actif" : undefined} aria-current={valeur === o.cle ? "page" : undefined}>
          {o.libelle} <span>{o.nombre}</span>
        </Link>
      ))}
    </nav>
  );
}
