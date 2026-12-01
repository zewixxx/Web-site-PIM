/* Volets « Ce produit chez vous » : un menu par domaine, chacun avec une image. */
import Link from "next/link";

const D: Record<string, [string, string]> = {
  "usage-medical": ["Médical", "/pages/industrie/domaines/domaine-medical"],
  "usage-aeronautique": ["Aéronautique et défense", "/pages/industrie/domaines/domaine-aeronautique"],
  "usage-automobile": ["Automobile", "/pages/industrie/domaines/domaine-automobile"],
  "usage-automatisation": ["Automatisation", "/pages/industrie/domaines/domaine-automatisation"],
  "usage-machines": ["Machines-outils", "/pages/industrie/domaines/domaine-machines-outils"],
  "usage-nautique": ["Nautique", "/pages/industrie/domaines/domaine-nautique"],
  "usage-electronique": ["Électronique", "/pages/industrie/domaines/domaine-electronique"],
  "usage-transports": ["Transports", "/pages/industrie/domaines/domaine-transports"],
};

export type PhotoUsage = {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  alt: string;
};

export default function UsagesProduit({ items }: { items: { id: string; texte: string; img: PhotoUsage }[] }) {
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
          {items.map((it) => (
            <details key={it.id} id={it.id}>
              <summary>{D[it.id][0]}</summary>
              <div className="in">
                <img
                  src={it.img.src}
                  srcSet={it.img.srcSet}
                  sizes="(max-width: 900px) 480px, 300px"
                  alt={it.img.alt}
                  loading="lazy"
                  width={it.img.width}
                  height={it.img.height}
                />
                <p>
                  {it.texte}{" "}
                  <Link className="link" href={D[it.id][1]}>
                    Le domaine {D[it.id][0].toLowerCase()}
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
