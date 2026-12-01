/* Pages et produits créés dans l’administration, ajoutés au plan du site. Rien n’est affiché tant qu’il n’y en a pas. */
import Link from "next/link";
import { contenuCourant } from "@/lib/contenu/courant";

export default async function PagesAjoutees() {
  const pages = Object.entries((await contenuCourant()).pages).flatMap(([route, page]) => {
    if (page.creee === undefined || page.masquee === true || page.creee.noindex === true) return [];
    return [{ route, titre: page.creee.titre, groupe: page.creee.groupe || "Pages ajoutées" }];
  })
    .sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
  if (pages.length === 0) return null;

  const groupes = [...new Set(pages.map((p) => p.groupe))].sort((a, b) => a.localeCompare(b, "fr"));
  return (
    <section className="plain tight">
      <div className="wrap plan">
        {groupes.map((groupe) => (
          <div key={groupe}>
            <h2>{groupe}</h2>
            <ul>
              {pages
                .filter((p) => p.groupe === groupe)
                .map((p) => (
                  <li key={p.route}>
                    <Link href={p.route}>{p.titre}</Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
