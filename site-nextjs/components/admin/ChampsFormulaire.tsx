"use client";
/* Formulaire généré à partir de la description des champs d'un bloc (lib/contenu/blocs.ts) : texte, texte mis en forme,
   choix, curseur, case, image (médiathèque), lien (page du site ou adresse), catégorie, liste d'éléments (ajouter, déplacer, supprimer). */
import { useId, useRef, useState, type CSSProperties } from "react";
import { champsParDefaut, type Champ } from "@/lib/contenu/blocs";
import { lienValide } from "@/lib/contenu/liens";
import type { DonneesBloc } from "@/lib/contenu/types";
import { useAdmin } from "./ContexteAdmin";

type Valeur = unknown;
const FEMININ = new Set(["carte", "colonne", "ligne", "photo", "question"]);
const objet = (v: unknown): DonneesBloc => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as DonneesBloc) : {});

/* ---------- lien ---------- */

export function SelecteurLien({ valeur, onChange, id, placeholder = "/page-du-site ou https://…" }: { valeur: string; onChange: (v: string) => void; id?: string; placeholder?: string }) {
  const { pages } = useAdmin();
  const invalide = valeur.trim() !== "" && lienValide(valeur) === "";
  const groupes = [...new Set(pages.filter((p) => !p.masquee).map((p) => p.groupe || "Autres"))].sort((a, b) => a.localeCompare(b, "fr"));
  return (
    <div className="pbf-lien">
      <input id={id} type="text" value={valeur} placeholder={placeholder} aria-invalid={invalide} className={invalide ? "invalide" : undefined} onChange={(e) => onChange(e.target.value)} maxLength={500} />
      <select
        aria-label="Choisir une page du site"
        value=""
        onChange={(e) => {
          if (e.target.value !== "") onChange(e.target.value);
        }}
      >
        <option value="">Choisir une page…</option>
        {groupes.map((g) => (
          <optgroup key={g} label={g}>
            {pages
              .filter((p) => !p.masquee && (p.groupe || "Autres") === g)
              .sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"))
              .map((p) => (
                <option key={p.route} value={p.route}>
                  {p.libelle}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {invalide && <small className="pbf-erreur">Adresse non valide : commencez par / (page du site), https://, mailto: ou tel:.</small>}
    </div>
  );
}

/* ---------- image ---------- */

export function SelecteurImage({ valeur, onChange, alt = true }: { valeur: { src: string; alt: string } | undefined; onChange: (v: { src: string; alt: string } | undefined) => void; alt?: boolean }) {
  const { choisirImage } = useAdmin();
  const idAlt = useId();
  async function choisir() {
    const r = await choisirImage();
    if (r !== null) onChange({ src: r.src, alt: valeur?.alt || r.alt });
  }
  return (
    <div className="pbf-image">
      {valeur !== undefined ? (
        <button type="button" className="pbf-apercu" onClick={() => void choisir()} title="Changer l'image">
          <img src={valeur.src} alt="" />
          <span>Changer l’image</span>
        </button>
      ) : (
        <button type="button" className="pbf-vide" onClick={() => void choisir()}>
          <strong>+ Choisir une image</strong>
          <small>Médiathèque, envoi depuis l’ordinateur</small>
        </button>
      )}
      {valeur !== undefined && (
        <>
          {alt && (
            <>
              <label className="adm-etiquette" htmlFor={idAlt}>
                Description de l’image (accessibilité et Google)
              </label>
              <input id={idAlt} type="text" value={valeur.alt} maxLength={300} onChange={(e) => onChange({ src: valeur.src, alt: e.target.value })} />
            </>
          )}
          <button type="button" className="adm-btn" onClick={() => onChange(undefined)}>
            Retirer l’image
          </button>
        </>
      )}
    </div>
  );
}

/* ---------- texte mis en forme ---------- */

function ZoneRiche({ valeur, onChange, lignes, max, id }: { valeur: string; onChange: (v: string) => void; lignes: number; max: number; id: string }) {
  const zone = useRef<HTMLTextAreaElement>(null);
  const [lien, setLien] = useState<{ debut: number; fin: number; href: string } | null>(null);

  function envelopper(avant: string, apres: string, defaut: string) {
    const ta = zone.current;
    if (ta === null) return;
    const { selectionStart: debut, selectionEnd: fin } = ta;
    const selection = valeur.slice(debut, fin) || defaut;
    onChange(valeur.slice(0, debut) + avant + selection + apres + valeur.slice(fin));
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(debut + avant.length, debut + avant.length + selection.length);
    });
  }

  function prefixer(prefixe: string) {
    const ta = zone.current;
    if (ta === null) return;
    const { selectionStart: debut, selectionEnd: fin } = ta;
    const avant = valeur.lastIndexOf("\n", debut - 1) + 1;
    const bloc = valeur.slice(avant, fin) || "Élément";
    const nouveau = bloc
      .split("\n")
      .map((l) => (l.startsWith(prefixe) ? l : prefixe + l))
      .join("\n");
    onChange(valeur.slice(0, avant) + nouveau + valeur.slice(fin));
    requestAnimationFrame(() => ta.focus());
  }

  function insererLien() {
    if (lien === null) return;
    const href = lien.href.trim();
    if (lienValide(href) === "") return;
    const selection = valeur.slice(lien.debut, lien.fin) || "texte du lien";
    onChange(valeur.slice(0, lien.debut) + `[${selection}](${href})` + valeur.slice(lien.fin));
    setLien(null);
  }

  return (
    <div className="pbf-riche">
      <div className="pbf-barre" role="toolbar" aria-label="Mise en forme">
        <button type="button" onClick={() => envelopper("**", "**", "gras")} title="Gras" aria-label="Gras">
          <b>G</b>
        </button>
        <button type="button" onClick={() => envelopper("*", "*", "italique")} title="Italique" aria-label="Italique">
          <i>I</i>
        </button>
        <button type="button" onClick={() => prefixer("- ")} title="Liste à puces" aria-label="Liste à puces">
          • Liste
        </button>
        <button type="button" onClick={() => prefixer("## ")} title="Intertitre" aria-label="Intertitre">
          Titre
        </button>
        <button
          type="button"
          onClick={() => {
            const ta = zone.current;
            if (ta !== null) setLien({ debut: ta.selectionStart, fin: ta.selectionEnd, href: "" });
          }}
          title="Insérer un lien"
        >
          Lien
        </button>
      </div>
      {lien !== null && (
        <div className="pbf-lien-ins">
          <SelecteurLien valeur={lien.href} onChange={(href) => setLien({ ...lien, href })} />
          <div className="pbf-rangee">
            <button type="button" className="adm-btn primaire" disabled={lienValide(lien.href) === ""} onClick={insererLien}>
              Insérer le lien
            </button>
            <button type="button" className="adm-btn" onClick={() => setLien(null)}>
              Annuler
            </button>
          </div>
        </div>
      )}
      <textarea id={id} ref={zone} value={valeur} rows={lignes} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      <small className="adm-note">Une ligne vide sépare deux paragraphes. **gras** · *italique* · [texte](lien)</small>
    </div>
  );
}

/* ---------- champ ---------- */

function ChampUnique({ champ, valeur, onChange }: { champ: Champ; valeur: Valeur; onChange: (v: Valeur) => void }) {
  const id = useId();
  const { groupes } = useAdmin();
  const etiquette = (
    <label className="adm-etiquette" htmlFor={id}>
      {champ.libelle}
    </label>
  );
  const aide = champ.aide !== undefined && <small className="adm-note pbf-aide">{champ.aide}</small>;

  switch (champ.type) {
    case "texte":
      return (
        <div className="pbf-champ">
          {etiquette}
          <input id={id} type="text" value={typeof valeur === "string" ? valeur : ""} maxLength={champ.max ?? 300} placeholder={champ.placeholder} onChange={(e) => onChange(e.target.value)} />
          {typeof valeur === "string" && valeur.trim() !== "" && (
            <button type="button" className="adm-btn" onClick={() => onChange("")}>
              Supprimer ce texte
            </button>
          )}
          {aide}
        </div>
      );
    case "zone":
      return (
        <div className="pbf-champ">
          {etiquette}
          <textarea id={id} value={typeof valeur === "string" ? valeur : ""} rows={champ.lignes ?? 3} maxLength={champ.max ?? 2000} onChange={(e) => onChange(e.target.value)} />
          {typeof valeur === "string" && valeur.trim() !== "" && (
            <button type="button" className="adm-btn" onClick={() => onChange("")}>
              Supprimer ce texte
            </button>
          )}
          {aide}
        </div>
      );
    case "riche":
      return (
        <div className="pbf-champ">
          {etiquette}
          <ZoneRiche id={id} valeur={typeof valeur === "string" ? valeur : ""} onChange={onChange} lignes={champ.lignes ?? 6} max={champ.max ?? 8000} />
          {typeof valeur === "string" && valeur.trim() !== "" && (
            <button type="button" className="adm-btn" onClick={() => onChange("")}>
              Supprimer ce texte
            </button>
          )}
          {aide}
        </div>
      );
    case "choix":
      return (
        <div className="pbf-champ">
          {etiquette}
          <select id={id} value={typeof valeur === "string" ? valeur : champ.defaut} onChange={(e) => onChange(e.target.value)}>
            {champ.options.map(([v, libelle]) => (
              <option key={v} value={v}>
                {libelle}
              </option>
            ))}
          </select>
          {aide}
        </div>
      );
    case "nombre": {
      const n = typeof valeur === "number" ? valeur : champ.defaut;
      return (
        <div className="pbf-champ">
          {etiquette}
          <div className="pbf-nombre">
            <input type="range" id={id} min={champ.min} max={champ.max} step={champ.pas ?? 1} value={n} onChange={(e) => onChange(Number(e.target.value))} />
            <output>
              {n}
              {champ.unite !== undefined ? " " + champ.unite : ""}
            </output>
          </div>
          {aide}
        </div>
      );
    }
    case "case":
      return (
        <div className="pbf-champ">
          <label className="adm-case">
            <input type="checkbox" checked={typeof valeur === "boolean" ? valeur : champ.defaut} onChange={(e) => onChange(e.target.checked)} />
            {champ.libelle}
          </label>
          {aide}
        </div>
      );
    case "image": {
      const o = objet(valeur);
      const courant = typeof o.src === "string" && o.src !== "" ? { src: o.src, alt: typeof o.alt === "string" ? o.alt : "" } : undefined;
      return (
        <div className="pbf-champ">
          <span className="adm-etiquette">{champ.libelle}</span>
          <SelecteurImage valeur={courant} onChange={(v) => onChange(v)} />
        </div>
      );
    }
    case "lien":
      return (
        <div className="pbf-champ">
          {etiquette}
          <SelecteurLien id={id} valeur={typeof valeur === "string" ? valeur : ""} onChange={onChange} />
          {aide}
        </div>
      );
    case "groupe":
      return (
        <div className="pbf-champ">
          {etiquette}
          <input id={id} type="text" list={id + "-liste"} value={typeof valeur === "string" ? valeur : ""} maxLength={60} placeholder="Choisir ou écrire une catégorie" onChange={(e) => onChange(e.target.value)} />
          <datalist id={id + "-liste"}>
            {groupes.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          {aide}
        </div>
      );
    case "liste":
      return <ChampListe champ={champ} valeur={valeur} onChange={onChange} />;
  }
}

function ChampListe({ champ, valeur, onChange }: { champ: Extract<Champ, { type: "liste" }>; valeur: Valeur; onChange: (v: Valeur) => void }) {
  const items = Array.isArray(valeur) ? valeur.map(objet) : [];
  const [ouvert, setOuvert] = useState<number>(-1);
  const resume = (it: DonneesBloc, i: number): string => {
    const t = it[champ.resume];
    return typeof t === "string" && t.trim() !== "" ? t.trim().slice(0, 48) : `${champ.nom[0].toUpperCase()}${champ.nom.slice(1)} ${i + 1}`;
  };
  const maj = (suivant: DonneesBloc[]) => onChange(suivant);
  const deplacer = (i: number, sens: -1 | 1) => {
    const j = i + sens;
    if (j < 0 || j >= items.length) return;
    const s = [...items];
    [s[i], s[j]] = [s[j], s[i]];
    maj(s);
    setOuvert(ouvert === i ? j : ouvert === j ? i : ouvert);
  };
  return (
    <div className="pbf-champ pbf-liste">
      <span className="adm-etiquette">
        {champ.libelle} <span className="adm-compte">({items.length})</span>
      </span>
      <ul>
        {items.map((it, i) => (
          <li key={i} className={ouvert === i ? "ouvert" : undefined}>
            <div className="pbf-item-tete">
              <button type="button" className="pbf-item-nom" aria-expanded={ouvert === i} onClick={() => setOuvert(ouvert === i ? -1 : i)}>
                <span aria-hidden="true">{ouvert === i ? "▾" : "▸"}</span> {resume(it, i)}
              </button>
              <button type="button" aria-label="Monter" disabled={i === 0} onClick={() => deplacer(i, -1)}>
                ↑
              </button>
              <button type="button" aria-label="Descendre" disabled={i === items.length - 1} onClick={() => deplacer(i, 1)}>
                ↓
              </button>
              <button
                type="button"
                aria-label="Supprimer"
                className="danger"
                onClick={() => {
                  maj(items.filter((_, j) => j !== i));
                  setOuvert(-1);
                }}
              >
                ✕
              </button>
            </div>
            {ouvert === i && (
              <div className="pbf-item-corps">
                <Champs champs={champ.champs} donnees={it} onChange={(d) => maj(items.map((x, j) => (j === i ? d : x)))} />
              </div>
            )}
          </li>
        ))}
      </ul>
      {items.length < champ.max && (
        <button
          type="button"
          className="adm-btn"
          onClick={() => {
            maj([...items, structuredClone(champsParDefaut(champ.champs))]);
            setOuvert(items.length);
          }}
        >
          + Ajouter {FEMININ.has(champ.nom) ? "une" : "un"} {champ.nom}
        </button>
      )}
    </div>
  );
}

export function Champs({ champs, donnees, onChange, style }: { champs: Champ[]; donnees: DonneesBloc; onChange: (d: DonneesBloc) => void; style?: CSSProperties }) {
  return (
    <div className="pbf" style={style}>
      {champs.map((c) => (
        <ChampUnique key={c.k} champ={c} valeur={donnees[c.k]} onChange={(v) => {
          if (v === undefined) {
            const suivant = { ...donnees };
            delete suivant[c.k];
            onChange(suivant);
          } else onChange({ ...donnees, [c.k]: v });
        }} />
      ))}
    </div>
  );
}
