/* Grille « produits adaptés » d’une page domaine : les tuiles d’origine, moins celles retirées depuis l’admin,
   plus les produits ajoutés. Une photo choisie sur le produit remplace celle de la tuile. */
import Link from "next/link";
import { champs } from "@/lib/contenu/champs";
import { contenuCourant } from "@/lib/contenu/courant";
import { imageEffective, ROUTE_IMAGES } from "@/lib/contenu/images";
import { tuilesDomaines, type TuileDomaine } from "@/lib/contenu/tuiles-domaines";
import { manifeste } from "@/lib/server/contenu";

function srcMedia(id: string, largeur: number): { src: string; srcSet?: string } {
  const base = `/media/${id}`;
  return largeur > 800 ? { src: `${base}.webp`, srcSet: `${base}-800.webp 800w, ${base}.webp ${Math.min(1600, largeur)}w` } : { src: `${base}.webp` };
}

export default async function GrilleDomaine({ route }: { route: string }) {
  const { T, Img } = champs(route);
  const pages = (await contenuCourant()).pages;
  const prevues = tuilesDomaines[route] ?? [];
  const deja = new Set(prevues.map((t) => t.produit));

  const ajoutes = Object.entries(pages)
    .filter(([r, page]) => {
      const lien = page.domaines?.[route];
      const connue = manifeste[r] !== undefined || page.creee !== undefined;
      return lien !== undefined && lien.absent !== true && !deja.has(r) && connue && page.masquee !== true;
    })
    .sort((a, b) => (manifeste[a[0]]?.libelle ?? a[1].creee?.titre ?? a[0]).localeCompare(manifeste[b[0]]?.libelle ?? b[1].creee?.titre ?? b[0], "fr"));

  return (
    <div className="tiles">
      {prevues.map((t) => {
        const page = pages[t.produit];
        if (page?.masquee === true || page?.domaines?.[route]?.absent === true) return null;
        return <TuilePrevue key={t.produit} tuile={t} media={page?.domaines?.[route]?.media} T={T} Img={Img} />;
      })}
      {ajoutes.map(([r, page]) => {
        const fiche = manifeste[r];
        const libelle = fiche?.libelle ?? page.creee?.titre ?? r;
        const premiere = fiche?.images[0];
        const principale = premiere !== undefined ? imageEffective(page.images?.[premiere.k], pages[ROUTE_IMAGES]?.images?.[premiere.src]).modif : undefined;
        const media = page.domaines?.[route]?.media ?? principale?.media;
        const photo = media !== undefined ? srcMedia(media, premiere?.width ?? 1600) : principale?.src !== undefined ? { src: principale.src } : null;
        const imageCreee = photo === null && page.creee?.image !== undefined ? page.creee.image : null;
        return (
          <Link className="tile" href={r} key={r}>
            {photo !== null ? (
              <img src={photo.src} srcSet={photo.srcSet} alt={premiere?.alt ?? libelle} width={premiere?.width ?? 1600} height={premiere?.height ?? 1200} loading="lazy" />
            ) : imageCreee !== null ? (
              <img src={imageCreee} alt={libelle} width={1600} height={1200} loading="lazy" />
            ) : (
              premiere !== undefined && <img src={premiere.src} alt={premiere.alt} width={premiere.width} height={premiere.height} loading="lazy" />
            )}
            <span className="body">
              <h3>{libelle}</h3>
              {page.creee?.resume !== undefined && page.creee.resume !== "" && <p>{page.creee.resume}</p>}
              <span className="more">Voir la fiche</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function TuilePrevue({
  tuile,
  media,
  T,
  Img,
}: {
  tuile: TuileDomaine;
  media: string | undefined;
  T: ReturnType<typeof champs>["T"];
  Img: ReturnType<typeof champs>["Img"];
}) {
  const photo = media !== undefined ? srcMedia(media, tuile.image.width) : null;
  return (
    <Link className="tile" href={tuile.href}>
      <Img k={tuile.image.k} partage={photo !== null ? false : tuile.image.cle} src={photo?.src ?? tuile.image.src} srcSet={photo?.srcSet ?? tuile.image.srcSet} sizes={tuile.image.sizes} alt={tuile.image.alt} width={tuile.image.width} height={tuile.image.height} loading="lazy" />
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
