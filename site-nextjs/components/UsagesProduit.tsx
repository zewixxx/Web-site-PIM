/* Volets « Ce produit chez vous » des fiches dont les volets sont écrits dans le code sous forme de liste (`items`).
   L'affichage vient de lib/contenu/produits-domaines.ts : domaines où le produit est présent, photo choisie pour
   chaque domaine (sinon celle du code), texte réglé dans Administration › Produits par domaine (sinon celui du code).
   `items` reste la description d'origine, lue par scripts/produits-domaines.mjs. */
import Link from "next/link";
import { contenuCourant } from "@/lib/contenu/courant";
import { ancreVolet } from "@/lib/contenu/domaines";
import { domainesDuProduit } from "@/lib/contenu/produits-domaines";

export type PhotoUsage = {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
};

export default async function UsagesProduit({ route }: { route: string; items: { id: string; texte: string; img: PhotoUsage }[] }) {
  const pages = (await contenuCourant()).pages;
  const volets = domainesDuProduit(pages, route).filter((d) => d.present);
  if (volets.length === 0) return null;
  return (
    <section className="plain tight" id="usages">
      <div className="wrap">
        <div className="split head">
          <div>
            <p className="k">Selon votre domaine</p>
            <h2>Ce produit chez vous.</h2>
          </div>
          <p className="copy">Ouvrez le volet de votre secteur pour voir comment ce produit y est utilisé.</p>
        </div>
        <div className="acc">
          {volets.map((d) => (
            <details key={d.domaine.cle} id={ancreVolet(d.domaine.cle)}>
              <summary>{d.domaine.libelle}</summary>
              <div className="in">
                {d.photo !== null && (
                  <img src={d.photo.src} srcSet={d.photo.srcSet} sizes="(max-width: 900px) 480px, 300px" alt={d.photo.alt} loading="lazy" width={d.photo.width} height={d.photo.height} />
                )}
                <p>
                  {d.texte.valeur}{" "}
                  <Link className="link" href={d.domaine.route}>
                    Le domaine {d.domaine.libelle.toLowerCase()}
                  </Link>
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
