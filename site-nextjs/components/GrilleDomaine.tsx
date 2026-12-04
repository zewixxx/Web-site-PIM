/* Grille « produits adaptés » d'une page domaine. Tous les produits présents dans ce domaine (voir
   lib/contenu/produits-domaines.ts) : d'abord les tuiles prévues dans le code (titre et texte modifiables dans l'éditeur),
   puis les autres produits du domaine. Chaque tuile montre la vignette du produit pour ce domaine et ouvre la fiche
   sur le volet de ce domaine. */
import Link from "next/link";
import { champs } from "@/lib/contenu/champs";
import { contenuCourant } from "@/lib/contenu/courant";
import { DOMAINE_PAR_ROUTE } from "@/lib/contenu/domaines";
import { libelleProduit, produitDansDomaine, routesProduits, type ProduitDansDomaine } from "@/lib/contenu/produits-domaines";
import { tuilesDomaines, type TuileDomaine } from "@/lib/contenu/tuiles-domaines";

export default async function GrilleDomaine({ route }: { route: string }) {
  const { T, Img } = champs(route);
  const pages = (await contenuCourant()).pages;
  const domaine = DOMAINE_PAR_ROUTE.get(route);
  if (domaine === undefined) return null;
  const prevues = tuilesDomaines[route] ?? [];
  const deja = new Set(prevues.map((t) => t.produit));

  const autres = routesProduits(pages)
    .filter((r) => !deja.has(r))
    .map((r) => ({ route: r, infos: produitDansDomaine(pages, r, domaine) }))
    .filter((p) => p.infos.present)
    .sort((a, b) => libelleProduit(pages, a.route).localeCompare(libelleProduit(pages, b.route), "fr"));

  return (
    <div className="tiles">
      {prevues.map((t) => {
        const infos = produitDansDomaine(pages, t.produit, domaine);
        if (!infos.present) return null;
        return <TuilePrevue key={t.produit} tuile={t} infos={infos} T={T} Img={Img} />;
      })}
      {autres.map(({ route: r, infos }) => (
        <Link className="tile" href={infos.href} key={r}>
          {infos.vignette !== null && <img src={infos.vignette.src} srcSet={infos.vignette.srcSet} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" alt={infos.vignette.alt} width={infos.vignette.width} height={infos.vignette.height} loading="lazy" style={{ aspectRatio: "4 / 3", objectFit: "cover" }} />}
          <span className="body">
            <h3>{libelleProduit(pages, r)}</h3>
            <p>{infos.texte.valeur}</p>
            <span className="more">Voir la fiche</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

function TuilePrevue({ tuile, infos, T, Img }: { tuile: TuileDomaine; infos: ProduitDansDomaine; T: ReturnType<typeof champs>["T"]; Img: ReturnType<typeof champs>["Img"] }) {
  /* photo d'origine de la tuile seulement si aucune autre vignette n'est réglée ni reprise du volet */
  const photo = infos.vignette;
  const propre = photo !== null && (infos.vignetteChoisie || photo.src !== tuile.image.src);
  return (
    <Link className="tile" href={infos.href}>
      <Img
        k={tuile.image.k}
        partage={propre ? false : tuile.image.cle}
        src={propre ? photo.src : tuile.image.src}
        srcSet={propre ? photo.srcSet : tuile.image.srcSet}
        sizes={tuile.image.sizes ?? "(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"}
        alt={propre ? photo.alt : tuile.image.alt}
        width={tuile.image.width}
        height={tuile.image.height}
        loading="lazy"
        style={propre ? { aspectRatio: `${tuile.image.width} / ${tuile.image.height}`, objectFit: "cover" } : undefined}
      />
      <span className="body">
        <h3>
          <T k={tuile.titre.k}>{tuile.titre.defaut}</T>
        </h3>
        <p>
          <T k={tuile.texte.k}>{tuile.texte.defaut}</T>
        </p>
        <span className="more">
          <T k={tuile.lien.k}>{tuile.lien.defaut}</T>
        </span>
      </span>
    </Link>
  );
}
