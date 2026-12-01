/* Volets « Ce produit chez vous » ajoutés depuis l'administration, placés à la suite des volets écrits dans la fiche :
   un volet par domaine où le produit est présent sans en avoir un dans le code (photo et texte réglés dans
   Administration › Produits par domaine). `section` : crée aussi la section (fiche sans volets dans le code). */
import Link from "next/link";
import { contenuCourant } from "@/lib/contenu/courant";
import { ancreVolet } from "@/lib/contenu/domaines";
import { domainesDuProduit, PRODUITS_CODES } from "@/lib/contenu/produits-domaines";

export default async function VoletsDomaines({ route, section = false }: { route: string; section?: boolean }) {
  const pages = (await contenuCourant()).pages;
  const code = PRODUITS_CODES[route];
  const volets = domainesDuProduit(pages, route).filter((d) => d.present && code?.volets[d.domaine.cle] === undefined);
  if (volets.length === 0) return null;

  const liste = volets.map((d) => (
    <details key={d.domaine.cle} id={ancreVolet(d.domaine.cle)}>
      <summary>{d.domaine.libelle}</summary>
      <div className="in">
        {d.photo !== null && (
          <img src={d.photo.src} srcSet={d.photo.srcSet} sizes="(max-width: 900px) 480px, 300px" alt={d.photo.alt} loading="lazy" width={d.photo.width} height={d.photo.height} style={{ aspectRatio: "16 / 9", objectFit: "cover" }} />
        )}
        <p>
          {d.texte.valeur}{" "}
          <Link className="link" href={d.domaine.route}>
            Le domaine {d.domaine.libelle.toLowerCase()}
          </Link>
        </p>
      </div>
    </details>
  ));

  if (!section) return <>{liste}</>;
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
        <div className="acc">{liste}</div>
      </div>
    </section>
  );
}
