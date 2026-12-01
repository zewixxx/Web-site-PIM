/* Services ajoutés sur une fiche produit depuis l’administration. Le brouillon est affiché dans l’aperçu,
   le contenu publié partout ailleurs. Rien n’est affiché tant qu’aucun service n’existe. */
import { contenuCourant } from "@/lib/contenu/courant";

export default async function ServicesProduit({ route }: { route: string }) {
  const services = (await contenuCourant()).pages[route]?.services;
  if (services === undefined || services.length === 0) return null;

  return (
    <section className="plain tight" id="services">
      <div className="wrap">
        <div className="split head">
          <div>
            <p className="k">Services</p>
            <h2>Autour de ce produit.</h2>
          </div>
        </div>
        <div className="tiles three">
          {services.map((s) => (
            <article className="tile" key={s.id}>
              {s.media !== undefined && (
                <img
                  src={`/media/${s.media}.webp`}
                  srcSet={`/media/${s.media}-800.webp 800w, /media/${s.media}.webp 1280w`}
                  sizes="(max-width: 700px) 100vw, 33vw"
                  alt={s.alt || s.titre}
                  width={1280}
                  height={720}
                  loading="lazy"
                />
              )}
              <span className="body">
                <h3>{s.titre}</h3>
                <p>{s.texte}</p>
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
