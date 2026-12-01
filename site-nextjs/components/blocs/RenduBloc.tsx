/* Rendu d'un bloc ajouté depuis l'administration. Composant sans état et sans accès serveur : il sert au site public
   (rendu serveur) et à l'aperçu de l'éditeur (rendu dans le navigateur, avec `apercu`), pour que ce que voit
   l'administrateur soit exactement ce que voient les visiteurs. */
import type { CSSProperties, ReactNode } from "react";
import { estLienExterne, imageValide, srcSet800, videoIntegrable } from "@/lib/contenu/liens";
import { TexteRiche } from "@/lib/contenu/riche";
import type { ReglagesEffectifs } from "@/lib/contenu/reglages";
import type { BlocPerso, DonneesBloc } from "@/lib/contenu/types";
import { LienRendu } from "./LienRendu";

/** Page du site telle que les listes automatiques et les sélecteurs de lien la voient. */
export interface InfoPage {
  route: string;
  libelle: string;
  groupe: string;
  description: string;
  image: string | null;
  produit: boolean;
  creee: boolean;
  masquee: boolean;
}

export interface ContexteBloc {
  /** aperçu dans l'éditeur : liens inertes, zones vides visibles, texte déplaçable */
  apercu?: boolean;
  catalogue?: InfoPage[];
  reglages?: ReglagesEffectifs;
  /** adresse de la page affichée (exclue de ses propres listes automatiques) */
  route?: string;
}

/* ---------- lecture des données ---------- */

const txt = (d: DonneesBloc, k: string): string => (typeof d[k] === "string" ? (d[k] as string) : "");
const nb = (d: DonneesBloc, k: string, defaut: number): number => (typeof d[k] === "number" && Number.isFinite(d[k]) ? (d[k] as number) : defaut);
const oui = (d: DonneesBloc, k: string, defaut = false): boolean => (typeof d[k] === "boolean" ? (d[k] as boolean) : defaut);
const objet = (v: unknown): DonneesBloc => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as DonneesBloc) : {});
const liste = (d: DonneesBloc, k: string): DonneesBloc[] => (Array.isArray(d[k]) ? (d[k] as unknown[]).map(objet) : []);

function image(v: unknown): { src: string; alt: string } | null {
  const o = objet(v);
  const src = imageValide(o.src);
  return src === "" ? null : { src, alt: typeof o.alt === "string" ? o.alt : "" };
}

/* ---------- éléments communs ---------- */

const CLASSE_FOND: Record<string, string> = { blanc: "plain", gris: "band", teinte: "pb-teinte", bordeaux: "dark", rouge: "pb-rouge" };
const FONDS_SOMBRES = new Set(["bordeaux", "rouge"]);

function Section({ d, classe = "", sombre, children, forceFond }: { d: DonneesBloc; classe?: string; sombre?: boolean; children: ReactNode; forceFond?: string }) {
  const fond = forceFond ?? (CLASSE_FOND[txt(d, "fond")] !== undefined ? txt(d, "fond") : "blanc");
  const espace = ["aucun", "petit", "normal", "grand"].includes(txt(d, "espace")) ? txt(d, "espace") : "normal";
  const align = txt(d, "alignement") === "centre" ? "pim-al-centre" : txt(d, "alignement") === "droite" ? "pim-al-droite" : "";
  const ancre = txt(d, "ancre");
  return (
    <section className={`pb-bloc ${CLASSE_FOND[fond]} pb-esp-${espace} ${align} ${classe}`.trim()} id={/^[a-z0-9-]{1,40}$/.test(ancre) ? ancre : undefined} data-sombre={(sombre ?? FONDS_SOMBRES.has(fond)) ? "1" : undefined}>
      {children}
    </section>
  );
}

const estSombre = (d: DonneesBloc): boolean => FONDS_SOMBRES.has(txt(d, "fond"));

/** Boutons : le style choisi s'adapte au fond (un bouton blanc sur fond blanc deviendrait invisible). */
function classeBouton(style: string, sombre: boolean): string {
  if (sombre) return style === "contour" || style === "fantome" ? "btn ghost" : style === "blanc" || style === "plein" ? "btn white" : "btn white";
  return style === "contour" || style === "fantome" ? "btn line" : "btn";
}

function Boutons({ d, cle = "boutons", sombre, ctx, aligne }: { d: DonneesBloc; cle?: string; sombre: boolean; ctx: ContexteBloc; aligne?: string }) {
  const items = liste(d, cle).filter((b) => txt(b, "texte").trim() !== "");
  if (items.length === 0) return null;
  return (
    <div className={"actions pb-actions" + (aligne === "centre" ? " centre" : aligne === "droite" ? " droite" : "")}>
      {items.map((b, i) => (
        <LienRendu key={i} href={txt(b, "lien") || "#"} className={classeBouton(txt(b, "style"), sombre)} apercu={ctx.apercu}>
          {txt(b, "texte")}
        </LienRendu>
      ))}
    </div>
  );
}

function Entete({ d, centre = false }: { d: DonneesBloc; centre?: boolean }) {
  const surtitre = txt(d, "surtitre");
  const titre = txt(d, "titre");
  if (surtitre === "" && titre === "") return null;
  return (
    <div className={"pb-entete" + (centre ? " centre" : "")}>
      {surtitre !== "" && <p className="k">{surtitre}</p>}
      {titre !== "" && <h2>{titre}</h2>}
    </div>
  );
}

function Photo({ img, classe, ctx, alt, sizes = "(max-width: 900px) 100vw, 50vw", style }: { img: { src: string; alt: string } | null; classe: string; ctx: ContexteBloc; alt?: string; sizes?: string; style?: CSSProperties }) {
  if (img === null) {
    return ctx.apercu === true ? (
      <div className={classe + " pb-vide"} style={style}>
        Choisissez une image dans le panneau de gauche
      </div>
    ) : null;
  }
  return <img className={classe} src={img.src} srcSet={srcSet800(img.src)} sizes={srcSet800(img.src) === undefined ? undefined : sizes} alt={img.alt || alt || ""} loading="lazy" decoding="async" style={style} />;
}

const FORMATS: Record<string, string> = { paysage: "pb-f-paysage", carre: "pb-f-carre", portrait: "pb-f-portrait", original: "pb-f-original" };

/* ---------- les blocs ---------- */

function Hero({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const centre = txt(d, "alignement") === "centre";
  const sombre = estSombre(d);
  const img = image(d.image);
  const intro = txt(d, "intro");
  return (
    <Section d={d} classe={"pb-hero" + (centre ? " centre" : "")}>
      <div className="wrap">
        {centre ? (
          <div className="head-center pb-hero-centre">
            {txt(d, "surtitre") !== "" && <p className="k">{txt(d, "surtitre")}</p>}
            <h1>{txt(d, "titre")}</h1>
            {intro !== "" && <p className="lead">{intro}</p>}
            <Boutons d={d} sombre={sombre} ctx={ctx} aligne="centre" />
          </div>
        ) : (
          <div className="split">
            <div>
              {txt(d, "surtitre") !== "" && <p className="k">{txt(d, "surtitre")}</p>}
              <h1>{txt(d, "titre")}</h1>
            </div>
            <div>
              {intro !== "" && <p className="lead">{intro}</p>}
              <Boutons d={d} sombre={sombre} ctx={ctx} />
            </div>
          </div>
        )}
        {img !== null && <Photo img={img} classe="photo hero-img" ctx={ctx} sizes="100vw" />}
      </div>
    </Section>
  );
}

function BlocTexte({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const centre = txt(d, "alignement") === "centre";
  const largeur = ["etroite", "normale", "large"].includes(txt(d, "largeur")) ? txt(d, "largeur") : "normale";
  const texte = txt(d, "texte");
  return (
    <Section d={d}>
      <div className="wrap">
        <div className={`pb-texte pb-l-${largeur}` + (centre ? " centre" : "")}>
          <Entete d={d} centre={centre} />
          {texte.trim() !== "" && <TexteRiche texte={texte} apercu={ctx.apercu} />}
          <Boutons d={d} sombre={estSombre(d)} ctx={ctx} aligne={centre ? "centre" : undefined} />
        </div>
      </div>
    </Section>
  );
}

function ImageTexte({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const img = image(d.image);
  const gauche = txt(d, "position") === "gauche";
  const format = FORMATS[txt(d, "format")] ?? FORMATS.paysage;
  const haut = txt(d, "alignementVertical") === "haut";
  const texte = txt(d, "texte");
  const avecImage = img !== null || ctx.apercu === true;
  return (
    <Section d={d}>
      <div className="wrap">
        <div className={"split pb-imgtxt" + (haut ? " start" : " mid") + (gauche ? " rev" : "") + (avecImage ? "" : " solo")}>
          <div>
            <Entete d={d} />
            {texte.trim() !== "" && <TexteRiche texte={texte} apercu={ctx.apercu} />}
            <Boutons d={d} sombre={estSombre(d)} ctx={ctx} />
          </div>
          {avecImage && (
            <div>
              <Photo img={img} classe={"pb-photo " + format} ctx={ctx} alt={txt(d, "titre")} />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

const TAILLES_TITRE: Record<string, string> = { petit: "pb-t-petit", moyen: "pb-t-moyen", grand: "pb-t-grand" };

function Banniere({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const img = image(d.image);
  const x = Math.min(100, Math.max(0, nb(d, "x", 50)));
  const y = Math.min(100, Math.max(0, nb(d, "y", 55)));
  const largeurTexte = Math.min(100, Math.max(20, nb(d, "largeurTexte", 60)));
  const voile = Math.min(90, Math.max(0, nb(d, "voile", 35)));
  const hauteur = Math.min(900, Math.max(240, nb(d, "hauteur", 460)));
  const alignement = ["gauche", "centre", "droite"].includes(txt(d, "alignement")) ? txt(d, "alignement") : "centre";
  const clair = txt(d, "couleurTexte") === "noir";
  const pleine = oui(d, "pleineLargeur", true);
  const ancre = txt(d, "ancre");
  const espace = ["aucun", "petit", "normal", "grand"].includes(txt(d, "espace")) ? txt(d, "espace") : "aucun";
  const cadre = (
    <div className={"pb-ban" + (pleine ? " pleine" : "")} style={{ height: `min(${hauteur}px, 92vh)` }}>
      <Photo img={img} classe="pb-ban-img" ctx={ctx} sizes="100vw" alt={txt(d, "titre")} />
      {voile > 0 && <div className="pb-ban-voile" style={{ background: `rgba(10,5,8,${voile / 100})` }} />}
      <div
        className={"pb-ban-texte " + (clair ? "noir" : "blanc")}
        data-pim-glisser={ctx.apercu === true ? "1" : undefined}
        style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-${x}%, -${y}%)`, width: `${largeurTexte}%`, textAlign: alignement as CSSProperties["textAlign"] }}
      >
        {txt(d, "surtitre") !== "" && <p className="k">{txt(d, "surtitre")}</p>}
        {txt(d, "titre") !== "" && <h2 className={TAILLES_TITRE[txt(d, "tailleTitre")] ?? "pb-t-moyen"}>{txt(d, "titre")}</h2>}
        {txt(d, "texte") !== "" && <p className="pb-ban-p">{txt(d, "texte")}</p>}
        <Boutons d={d} sombre={!clair} ctx={ctx} aligne={alignement === "centre" ? "centre" : alignement === "droite" ? "droite" : undefined} />
      </div>
    </div>
  );
  return (
    <section className={`pb-bloc pb-banniere pb-esp-${espace}`} id={/^[a-z0-9-]{1,40}$/.test(ancre) ? ancre : undefined}>
      {pleine ? cadre : <div className="wrap">{cadre}</div>}
    </section>
  );
}

function ImageSeule({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const img = image(d.image);
  if (img === null && ctx.apercu !== true) return null;
  const largeur = ["etroite", "contenu", "pleine"].includes(txt(d, "largeur")) ? txt(d, "largeur") : "contenu";
  const arrondi = oui(d, "arrondi", true);
  const lien = txt(d, "lien");
  const photo = <Photo img={img} classe={"pb-seule" + (arrondi && largeur !== "pleine" ? " arrondi" : "")} ctx={ctx} sizes="100vw" alt={txt(d, "legende")} />;
  const contenu = (
    <figure className="pb-figure">
      {lien !== "" ? (
        <LienRendu href={lien} apercu={ctx.apercu}>
          {photo}
        </LienRendu>
      ) : (
        photo
      )}
      {txt(d, "legende") !== "" && <figcaption>{txt(d, "legende")}</figcaption>}
    </figure>
  );
  return <Section d={d}>{largeur === "pleine" ? contenu : <div className={"wrap" + (largeur === "etroite" ? " pb-etroit" : "")}>{contenu}</div>}</Section>;
}

function Galerie({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "images").filter((it) => image(it.image) !== null);
  const colonnes = ["2", "3", "4", "5"].includes(txt(d, "colonnes")) ? txt(d, "colonnes") : "3";
  const format = FORMATS[txt(d, "format")] ?? FORMATS.paysage;
  if (items.length === 0 && ctx.apercu !== true && txt(d, "titre") === "") return null;
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        {items.length === 0 ? (
          <p className="pb-vide pb-vide-texte">Ajoutez des photos dans le panneau de gauche.</p>
        ) : (
          <div className="pb-grille pb-galerie" data-n={colonnes}>
            {items.map((it, i) => (
              <figure key={i} className="pb-galerie-i">
                <Photo img={image(it.image)} classe={"pb-photo " + format} ctx={ctx} alt={txt(it, "legende")} sizes="(max-width: 900px) 50vw, 25vw" />
                {txt(it, "legende") !== "" && <figcaption>{txt(it, "legende")}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

function Video({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const url = videoIntegrable(txt(d, "url"));
  if (url === "" && ctx.apercu !== true) return null;
  return (
    <Section d={d}>
      <div className={"wrap" + (txt(d, "largeur") === "etroite" ? " pb-etroit" : "")}>
        <Entete d={d} />
        {url === "" ? (
          <p className="pb-vide pb-vide-texte">Collez l’adresse d’une vidéo YouTube ou Vimeo dans le panneau de gauche.</p>
        ) : (
          <div className="pb-video">
            <iframe src={url} title={txt(d, "titre") || "Vidéo"} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        )}
        {txt(d, "legende") !== "" && <p className="note">{txt(d, "legende")}</p>}
      </div>
    </Section>
  );
}

function Tuile({ href, img, titre, texte, lien, ctx }: { href: string; img: { src: string; alt: string } | null; titre: string; texte: string; lien: string; ctx: ContexteBloc }) {
  const contenu = (
    <>
      {img !== null ? <Photo img={img} classe="pb-tuile-img" ctx={ctx} alt={titre} sizes="(max-width: 900px) 100vw, 33vw" /> : ctx.apercu === true ? <div className="pb-tuile-img pb-vide">Sans photo</div> : null}
      <span className="body">
        <h3>{titre}</h3>
        {texte !== "" && <p>{texte}</p>}
        {lien !== "" && href !== "" && <span className="more">{lien}</span>}
      </span>
    </>
  );
  return href !== "" ? (
    <LienRendu href={href} className="tile pb-tuile" apercu={ctx.apercu}>
      {contenu}
    </LienRendu>
  ) : (
    <div className="tile pb-tuile">{contenu}</div>
  );
}

function Cartes({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "cartes").filter((c) => ctx.apercu === true || txt(c, "titre").trim() !== "" || txt(c, "texte").trim() !== "" || image(c.image) !== null);
  const colonnes = ["2", "3", "4"].includes(txt(d, "colonnes")) ? txt(d, "colonnes") : "3";
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        <div className="pb-grille" data-n={colonnes}>
          {items.map((c, i) => (
            <Tuile key={i} href={txt(c, "lien")} img={image(c.image)} titre={txt(c, "titre")} texte={txt(c, "texte")} lien={txt(c, "texteLien")} ctx={ctx} />
          ))}
        </div>
      </div>
    </Section>
  );
}

function Collection({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const groupe = txt(d, "groupe");
  const colonnes = ["2", "3", "4"].includes(txt(d, "colonnes")) ? txt(d, "colonnes") : "3";
  const max = Math.min(48, Math.max(1, nb(d, "max", 12)));
  const pages = (ctx.catalogue ?? [])
    .filter((p) => p.groupe === groupe && p.route !== ctx.route && !p.masquee)
    .sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"))
    .slice(0, max);
  if (pages.length === 0 && ctx.apercu !== true) return null;
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        {txt(d, "intro") !== "" && <p className="lead pb-intro">{txt(d, "intro")}</p>}
        {pages.length === 0 ? (
          <p className="pb-vide pb-vide-texte">{groupe === "" ? "Choisissez une catégorie dans le panneau de gauche." : `Aucune page dans la catégorie « ${groupe} » pour le moment.`}</p>
        ) : (
          <div className="pb-grille" data-n={colonnes}>
            {pages.map((p) => (
              <Tuile key={p.route} href={p.route} img={p.image !== null ? { src: p.image, alt: p.libelle } : null} titre={p.libelle} texte={p.description} lien={txt(d, "texteLien") || "Découvrir"} ctx={ctx} />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

function Colonnes({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "elements");
  const colonnes = ["2", "3", "4"].includes(txt(d, "colonnes")) ? txt(d, "colonnes") : "3";
  const style = ["simple", "cartes", "numerote"].includes(txt(d, "style")) ? txt(d, "style") : "simple";
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        <div className={"pb-grille pb-cols " + style} data-n={colonnes}>
          {items.map((c, i) => (
            <article key={i}>
              {style === "numerote" && <p className="num">{String(i + 1).padStart(2, "0")}</p>}
              <h3>{txt(c, "titre")}</h3>
              {txt(c, "texte").trim() !== "" && <TexteRiche texte={txt(c, "texte")} apercu={ctx.apercu} classe="pb-p" />}
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Tableau({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const lignes = liste(d, "lignes");
  return (
    <Section d={d}>
      <div className="wrap split start pb-tableau">
        <div>
          <Entete d={d} />
          {txt(d, "intro") !== "" && <p className="copy">{txt(d, "intro")}</p>}
          <Boutons d={d} sombre={estSombre(d)} ctx={ctx} />
        </div>
        <table className="spec">
          <tbody>
            {lignes.map((l, i) => (
              <tr key={i}>
                <th scope="row">{txt(l, "cle")}</th>
                <td>{txt(l, "valeur")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function Chiffres({ d }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "elements");
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        <div className="pb-chiffres">
          {items.map((c, i) => (
            <div key={i}>
              <b>{txt(c, "valeur")}</b>
              <span>{txt(c, "libelle")}</span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Faq({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "questions");
  return (
    <Section d={d}>
      <div className="wrap pb-etroit">
        <Entete d={d} />
        <div className="acc">
          {items.map((q, i) => (
            <details key={i}>
              <summary>{txt(q, "question")}</summary>
              <div className="in solo">
                <div>
                  <TexteRiche texte={txt(q, "reponse")} apercu={ctx.apercu} />
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

function ListePuces({ d }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "elements");
  const style = ["coches", "puces", "numerotee"].includes(txt(d, "style")) ? txt(d, "style") : "coches";
  const colonnes = txt(d, "colonnes") === "2" ? "2" : "1";
  const lis = items.map((it, i) => <li key={i}>{txt(it, "texte")}</li>);
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        <div className={"pb-liste c" + colonnes}>{style === "coches" ? <ul className="ticks">{lis}</ul> : style === "puces" ? <ul className="pb-puces">{lis}</ul> : <ol className="pb-liste-num">{lis}</ol>}</div>
      </div>
    </Section>
  );
}

function Citation({ d }: { d: DonneesBloc; ctx: ContexteBloc }) {
  return (
    <Section d={d}>
      <div className="wrap pb-etroit">
        <blockquote className="pb-citation">
          <p>{txt(d, "texte")}</p>
          {(txt(d, "auteur") !== "" || txt(d, "role") !== "") && (
            <footer>
              <b>{txt(d, "auteur")}</b>
              {txt(d, "role") !== "" && <span> · {txt(d, "role")}</span>}
            </footer>
          )}
        </blockquote>
      </div>
    </Section>
  );
}

function Logos({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const items = liste(d, "logos").filter((l) => image(l.image) !== null);
  const colonnes = ["3", "4", "5", "6"].includes(txt(d, "colonnes")) ? txt(d, "colonnes") : "5";
  if (items.length === 0 && ctx.apercu !== true) return null;
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        {items.length === 0 ? (
          <p className="pb-vide pb-vide-texte">Ajoutez des logos dans le panneau de gauche.</p>
        ) : (
          <div className="pb-grille pb-logos" data-n={colonnes}>
            {items.map((l, i) => {
              const img = image(l.image);
              const contenu = <Photo img={img} classe="pb-logo" ctx={ctx} alt={txt(l, "nom")} sizes="200px" />;
              return (
                <div key={i}>
                  {txt(l, "lien") !== "" ? (
                    <LienRendu href={txt(l, "lien")} apercu={ctx.apercu} aria-label={txt(l, "nom") || undefined}>
                      {contenu}
                    </LienRendu>
                  ) : (
                    contenu
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Section>
  );
}

function RangeeBoutons({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const a = txt(d, "alignement");
  return (
    <Section d={d} classe="pb-rangee">
      <div className="wrap">
        <Boutons d={d} sombre={estSombre(d)} ctx={ctx} aligne={a} />
      </div>
    </Section>
  );
}

function Appel({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const sombre = estSombre(d);
  return (
    <Section d={d} classe="pb-appel" forceFond={txt(d, "fond") === "blanc" ? "bordeaux" : undefined} sombre={sombre || txt(d, "fond") === "blanc"}>
      <div className="wrap">
        {txt(d, "surtitre") !== "" && <p className="k">{txt(d, "surtitre")}</p>}
        <h2>{txt(d, "titre")}</h2>
        {txt(d, "texte") !== "" && <p>{txt(d, "texte")}</p>}
        <Boutons d={d} sombre={sombre || txt(d, "fond") === "blanc"} ctx={ctx} aligne="centre" />
      </div>
    </Section>
  );
}

function Coordonnees({ d, ctx }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const pied = ctx.reglages?.pied;
  return (
    <Section d={d}>
      <div className="wrap">
        <Entete d={d} />
        {txt(d, "texte") !== "" && <p className="copy">{txt(d, "texte")}</p>}
        {pied !== undefined && (
          <div className="pb-coord">
            <p>
              {pied.adresse.map((l, i) => (
                <span key={i}>
                  {l}
                  <br />
                </span>
              ))}
            </p>
            <p>
              {pied.contacts
                .filter((c) => /^(tel|mailto):/.test(c.href) || estLienExterne(c.href))
                .map((c, i) => (
                  <span key={i}>
                    <LienRendu href={c.href} className="link" apercu={ctx.apercu}>
                      {c.texte}
                    </LienRendu>
                    <br />
                  </span>
                ))}
            </p>
          </div>
        )}
        <Boutons d={d} sombre={estSombre(d)} ctx={ctx} />
      </div>
    </Section>
  );
}

function Separateur({ d }: { d: DonneesBloc; ctx: ContexteBloc }) {
  const h = Math.min(240, Math.max(8, nb(d, "hauteur", 48)));
  return (
    <div className="pb-sep" style={{ height: h }} aria-hidden="true">
      {oui(d, "ligne") && <hr className="wrap" />}
    </div>
  );
}

const RENDUS: Record<string, (p: { d: DonneesBloc; ctx: ContexteBloc }) => ReactNode> = {
  hero: Hero,
  texte: BlocTexte,
  "image-texte": ImageTexte,
  banniere: Banniere,
  image: ImageSeule,
  galerie: Galerie,
  video: Video,
  cartes: Cartes,
  collection: Collection,
  colonnes: Colonnes,
  tableau: Tableau,
  chiffres: Chiffres,
  faq: Faq,
  liste: ListePuces,
  citation: Citation,
  logos: Logos,
  boutons: RangeeBoutons,
  appel: Appel,
  coordonnees: Coordonnees,
  separateur: Separateur,
};

export default function RenduBloc({ bloc, ctx = {} }: { bloc: BlocPerso; ctx?: ContexteBloc }) {
  const Rendu = RENDUS[bloc.type];
  if (Rendu === undefined) return null;
  return <Rendu d={bloc.donnees} ctx={ctx} />;
}
