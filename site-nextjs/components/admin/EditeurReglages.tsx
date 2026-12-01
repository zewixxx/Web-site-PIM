"use client";
/* Apparence du site : menu de l'en-tête (avec sous-menus), pied de page (adresse, colonnes de liens, mentions), couleur principale et logo.
   Comme le reste, ces réglages restent en brouillon jusqu'à « Publier » ; ils s'appliquent alors à toutes les pages. */
import { useEffect, useMemo, useState } from "react";
import type { InfoPage } from "@/components/blocs/RenduBloc";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import { COULEUR_ORIGINE, LOGO_ORIGINE, REGLAGES_ORIGINE, type ColonnePied, type ItemMenu, type LienMenu, type ReglagesEffectifs } from "@/lib/contenu/reglages";
import { FournisseurAdmin } from "./ContexteAdmin";
import { SelecteurImage, SelecteurLien } from "./ChampsFormulaire";

type Onglet = "menu" | "pied" | "theme";

interface Props {
  csrf: string;
  initial: ReglagesEffectifs;
  catalogue: InfoPage[];
  groupes: string[];
  nonPublie: boolean;
  ongletInitial: Onglet;
}

export default function EditeurReglages(props: Props) {
  return (
    <FournisseurAdmin csrf={props.csrf} pages={props.catalogue} groupes={props.groupes}>
      <Interne {...props} />
    </FournisseurAdmin>
  );
}

/* ---------- liste de liens (texte + adresse) ---------- */

function ListeLiens({ liens, onChange, max, ajout, modeleLien = { texte: "Nouveau lien", href: "/" } }: { liens: LienMenu[]; onChange: (l: LienMenu[]) => void; max: number; ajout: string; modeleLien?: LienMenu }) {
  const deplacer = (i: number, sens: -1 | 1) => {
    const j = i + sens;
    if (j < 0 || j >= liens.length) return;
    const s = [...liens];
    [s[i], s[j]] = [s[j], s[i]];
    onChange(s);
  };
  return (
    <div className="apr-liens">
      {liens.map((l, i) => (
        <div className="apr-lien" key={i}>
          <input type="text" value={l.texte} maxLength={60} aria-label="Texte affiché" placeholder="Texte affiché" onChange={(e) => onChange(liens.map((x, j) => (j === i ? { ...x, texte: e.target.value } : x)))} />
          <SelecteurLien valeur={l.href} onChange={(href) => onChange(liens.map((x, j) => (j === i ? { ...x, href } : x)))} />
          <div className="apr-lien-actions">
            <button type="button" aria-label="Monter" disabled={i === 0} onClick={() => deplacer(i, -1)}>
              ↑
            </button>
            <button type="button" aria-label="Descendre" disabled={i === liens.length - 1} onClick={() => deplacer(i, 1)}>
              ↓
            </button>
            <button type="button" aria-label="Supprimer ce lien" className="danger" onClick={() => onChange(liens.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        </div>
      ))}
      {liens.length < max && (
        <button type="button" className="adm-btn" onClick={() => onChange([...liens, { ...modeleLien }])}>
          + {ajout}
        </button>
      )}
    </div>
  );
}

function Interne({ csrf, initial, nonPublie: nonPublieInitial, ongletInitial }: Props) {
  const [r, setR] = useState<ReglagesEffectifs>(initial);
  const [enregistre, setEnregistre] = useState(JSON.stringify(initial));
  const [onglet, setOnglet] = useState<Onglet>(ongletInitial);
  /* un lien vers /admin/apparence?onglet=… ouvre l'onglet demandé, même si l'écran est déjà affiché (sans perdre la saisie) */
  const [ongletUrl, setOngletUrl] = useState(ongletInitial);
  if (ongletUrl !== ongletInitial) {
    setOngletUrl(ongletInitial);
    setOnglet(ongletInitial);
  }
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [nonPublie, setNonPublie] = useState(nonPublieInitial);
  const modifie = JSON.stringify(r) !== enregistre;

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avertir);
    return () => window.removeEventListener("beforeunload", avertir);
  }, [modifie]);

  const menu = r.entete.menu;
  const setMenu = (m: ItemMenu[]) => setR({ ...r, entete: { ...r.entete, menu: m } });
  const setItem = (i: number, partie: Partial<ItemMenu>) => setMenu(menu.map((it, j) => (j === i ? { ...it, ...partie } : it)));
  const deplacerItem = (i: number, sens: -1 | 1) => {
    const j = i + sens;
    if (j < 0 || j >= menu.length) return;
    const s = [...menu];
    [s[i], s[j]] = [s[j], s[i]];
    setMenu(s);
  };

  const pied = r.pied;
  const setPied = (partie: Partial<ReglagesEffectifs["pied"]>) => setR({ ...r, pied: { ...pied, ...partie } });
  const setColonne = (i: number, partie: Partial<ColonnePied>) => setPied({ colonnes: pied.colonnes.map((c, j) => (j === i ? { ...c, ...partie } : c)) });

  async function enregistrer(): Promise<boolean> {
    setOccupe(true);
    const envoye = JSON.stringify(r);
    const rep = await appelerApi("/admin/api/reglages", csrf, { reglages: r });
    setOccupe(false);
    if (!rep.ok) {
      setMessage({ erreur: true, texte: rep.message ?? "Enregistrement impossible." });
      return false;
    }
    setEnregistre(envoye);
    setNonPublie(true);
    setMessage({ erreur: false, texte: "Brouillon enregistré. Cliquez sur « Publier » pour l’appliquer au site." });
    return true;
  }

  async function publier() {
    if (modifie && !(await enregistrer())) return;
    if (!(await confirmer("Le menu, le pied de page et les couleurs changeront sur toutes les pages du site.", { titre: "Publier l’apparence du site ?", confirmer: "Publier" }))) return;
    setOccupe(true);
    const rep = await appelerApi("/admin/api/publier", csrf, { route: "_reglages" });
    setOccupe(false);
    if (!rep.ok) {
      setMessage({ erreur: true, texte: rep.message ?? "Publication impossible." });
      return;
    }
    setNonPublie(false);
    setMessage({ erreur: false, texte: Array.isArray(rep.pages) && rep.pages.length > 0 ? "Publié : le site est à jour." : "Rien à publier : le site est déjà à jour." });
  }

  async function voirBrouillon() {
    if (modifie && !(await enregistrer())) return;
    const rep = await appelerApi("/admin/api/apercu", csrf, { action: "activer" });
    if (rep.ok) window.open("/", "_blank", "noopener");
    else setMessage({ erreur: true, texte: rep.message ?? "Aperçu indisponible." });
  }

  async function reinitialiser() {
    if (!(await confirmer("Le menu, le pied de page, le logo et la couleur reprendront leurs valeurs d’origine (dans le brouillon, jusqu’à la publication).", { titre: "Revenir aux réglages d’origine ?", confirmer: "Revenir", danger: true }))) return;
    setR(structuredClone(REGLAGES_ORIGINE));
  }

  const apercuMenu = useMemo(() => menu, [menu]);

  return (
    <>
      <div className="adm-entete svc-barre">
        <nav className="prd-onglets" aria-label="Réglages de l’apparence">
          {(
            [
              ["menu", "Menu"],
              ["pied", "Pied de page"],
              ["theme", "Couleur et logo"],
            ] as const
          ).map(([id, libelle]) => (
            <button key={id} type="button" className={onglet === id ? "actif" : undefined} aria-pressed={onglet === id} onClick={() => setOnglet(id)}>
              {libelle}
            </button>
          ))}
        </nav>
        <div className="svc-actions">
          {(modifie || nonPublie) && <span className="svc-attente">{modifie ? "Modifications non enregistrées" : "Brouillon à publier"}</span>}
          <button type="button" className="adm-btn" disabled={occupe} onClick={() => void voirBrouillon()}>
            Voir le site avec ce brouillon ↗
          </button>
          <button type="button" className="adm-btn" disabled={occupe || !modifie} onClick={() => void enregistrer()}>
            Enregistrer
          </button>
          <button type="button" className="adm-btn primaire" disabled={occupe || (!modifie && !nonPublie)} onClick={() => void publier()}>
            Publier
          </button>
        </div>
      </div>

      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}

      {onglet === "menu" && (
        <div className="apr-cadre">
          <section className="adm-boite apr-section">
            <h2>Menu de l’en-tête</h2>
            <p className="adm-note">Les éléments apparaissent dans cet ordre, en haut de chaque page. Ajoutez des pages que vous avez créées, changez les liens ou créez un sous-menu déroulant.</p>
            <div className="apr-apercu-menu" aria-hidden="true">
              {apercuMenu.map((it, i) => (
                <span key={i}>
                  {it.texte || "…"}
                  {it.enfants !== undefined && it.enfants.length > 0 ? " ▾" : ""}
                </span>
              ))}
            </div>
            <ul className="apr-items">
              {menu.map((it, i) => (
                <li key={i}>
                  <div className="apr-lien">
                    <input type="text" value={it.texte} maxLength={60} aria-label="Texte du menu" placeholder="Texte affiché" onChange={(e) => setItem(i, { texte: e.target.value })} />
                    <SelecteurLien valeur={it.href} onChange={(href) => setItem(i, { href })} />
                    <div className="apr-lien-actions">
                      <button type="button" aria-label="Monter" disabled={i === 0} onClick={() => deplacerItem(i, -1)}>
                        ↑
                      </button>
                      <button type="button" aria-label="Descendre" disabled={i === menu.length - 1} onClick={() => deplacerItem(i, 1)}>
                        ↓
                      </button>
                      <button type="button" aria-label="Supprimer cet élément" className="danger" onClick={() => setMenu(menu.filter((_, j) => j !== i))}>
                        ✕
                      </button>
                    </div>
                  </div>
                  <details className="apr-sous" open={(it.enfants ?? []).length > 0}>
                    <summary>Sous-menu déroulant ({(it.enfants ?? []).length})</summary>
                    <ListeLiens liens={it.enfants ?? []} max={12} ajout="Ajouter un lien au sous-menu" onChange={(enfants) => setItem(i, { enfants: enfants.length > 0 ? enfants : undefined })} />
                  </details>
                </li>
              ))}
            </ul>
            {menu.length < 12 && (
              <button type="button" className="adm-btn primaire" onClick={() => setMenu([...menu, { texte: "Nouvelle page", href: "/" }])}>
                + Ajouter un élément au menu
              </button>
            )}
          </section>

          <section className="adm-boite apr-section">
            <h2>Bouton et téléphone de l’en-tête</h2>
            <div className="apr-lien">
              <input type="text" value={r.entete.bouton.texte} maxLength={60} aria-label="Texte du bouton" onChange={(e) => setR({ ...r, entete: { ...r.entete, bouton: { ...r.entete.bouton, texte: e.target.value } } })} />
              <SelecteurLien valeur={r.entete.bouton.href} onChange={(href) => setR({ ...r, entete: { ...r.entete, bouton: { ...r.entete.bouton, href } } })} />
            </div>
            <div className="apr-lien" style={{ marginTop: 10 }}>
              <input type="text" value={r.entete.telephone.texte} maxLength={60} aria-label="Numéro affiché" placeholder="Numéro affiché" onChange={(e) => setR({ ...r, entete: { ...r.entete, telephone: { ...r.entete.telephone, texte: e.target.value } } })} />
              <SelecteurLien valeur={r.entete.telephone.href} placeholder="tel:+33388586200" onChange={(href) => setR({ ...r, entete: { ...r.entete, telephone: { ...r.entete.telephone, href } } })} />
            </div>
            <p className="adm-note">Le lien du téléphone s’écrit « tel: » suivi du numéro avec l’indicatif, sans espace (tel:+33388586200).</p>
          </section>
        </div>
      )}

      {onglet === "pied" && (
        <div className="apr-cadre">
          <section className="adm-boite apr-section">
            <h2>Coordonnées</h2>
            <label className="adm-etiquette" htmlFor="apr-adresse">
              Adresse (une ligne par ligne, 5 au maximum)
            </label>
            <textarea id="apr-adresse" rows={3} value={pied.adresse.join("\n")} onChange={(e) => setPied({ adresse: e.target.value.split("\n").slice(0, 5) })} />
            <span className="adm-etiquette">Téléphone, e-mail, accès, réseaux sociaux</span>
            <ListeLiens liens={pied.contacts} max={10} ajout="Ajouter un contact" modeleLien={{ texte: "Nouveau lien", href: "/" }} onChange={(contacts) => setPied({ contacts })} />
          </section>

          {pied.colonnes.map((col, i) => (
            <section className="adm-boite apr-section" key={i}>
              <div className="apr-colonne-tete">
                <input type="text" value={col.titre} maxLength={40} aria-label={`Titre de la colonne ${i + 1}`} onChange={(e) => setColonne(i, { titre: e.target.value })} />
                <button type="button" className="adm-btn" disabled={i === 0} onClick={() => setPied({ colonnes: pied.colonnes.map((c, j) => (j === i - 1 ? col : j === i ? pied.colonnes[i - 1] : c)) })}>
                  ←
                </button>
                <button type="button" className="adm-btn" disabled={i === pied.colonnes.length - 1} onClick={() => setPied({ colonnes: pied.colonnes.map((c, j) => (j === i + 1 ? col : j === i ? pied.colonnes[i + 1] : c)) })}>
                  →
                </button>
                <button type="button" className="adm-btn danger" onClick={() => setPied({ colonnes: pied.colonnes.filter((_, j) => j !== i) })}>
                  Supprimer la colonne
                </button>
              </div>
              <ListeLiens liens={col.liens} max={14} ajout="Ajouter un lien" onChange={(liens) => setColonne(i, { liens })} />
            </section>
          ))}
          {pied.colonnes.length < 6 && (
            <button type="button" className="adm-btn primaire" onClick={() => setPied({ colonnes: [...pied.colonnes, { titre: "Nouvelle colonne", liens: [] }] })}>
              + Ajouter une colonne de liens
            </button>
          )}

          <section className="adm-boite apr-section">
            <h2>Bas de page</h2>
            <label className="adm-etiquette" htmlFor="apr-signature">
              Signature (phrase au-dessus des mentions)
            </label>
            <input id="apr-signature" type="text" value={pied.signature} maxLength={200} onChange={(e) => setPied({ signature: e.target.value })} />
            <label className="adm-etiquette" htmlFor="apr-copyright">
              Mentions de droits
            </label>
            <input id="apr-copyright" type="text" value={pied.copyright} maxLength={200} onChange={(e) => setPied({ copyright: e.target.value })} />
            <span className="adm-etiquette">Liens légaux (mentions légales, CGV, plan du site…)</span>
            <ListeLiens liens={pied.legaux} max={10} ajout="Ajouter un lien légal" onChange={(legaux) => setPied({ legaux })} />
          </section>
        </div>
      )}

      {onglet === "theme" && (
        <div className="apr-cadre">
          <section className="adm-boite apr-section">
            <h2>Couleur principale</h2>
            <p className="adm-note">Boutons, liens, titres de rubrique, bandeaux : toutes les teintes du site se déclinent à partir de cette couleur.</p>
            <div className="apr-couleur">
              <input type="color" value={r.theme.couleur} aria-label="Choisir la couleur principale" onChange={(e) => setR({ ...r, theme: { couleur: e.target.value } })} />
              <input type="text" value={r.theme.couleur} maxLength={7} aria-label="Code de la couleur (#rrggbb)" onChange={(e) => setR({ ...r, theme: { couleur: e.target.value } })} />
              <button type="button" className="adm-btn" disabled={r.theme.couleur.toLowerCase() === COULEUR_ORIGINE} onClick={() => setR({ ...r, theme: { couleur: COULEUR_ORIGINE } })}>
                Bordeaux d’origine
              </button>
            </div>
            <div className="apr-nuancier" aria-hidden="true">
              <span style={{ background: /^#[0-9a-f]{6}$/i.test(r.theme.couleur) ? r.theme.couleur : COULEUR_ORIGINE }}>Bouton</span>
              <span style={{ background: `color-mix(in srgb, ${/^#[0-9a-f]{6}$/i.test(r.theme.couleur) ? r.theme.couleur : COULEUR_ORIGINE} 72%, #000)` }}>Bandeau foncé</span>
              <span style={{ background: `color-mix(in srgb, ${/^#[0-9a-f]{6}$/i.test(r.theme.couleur) ? r.theme.couleur : COULEUR_ORIGINE} 8%, #fff)`, color: "#1c1c1c" }}>Fond pâle</span>
            </div>
          </section>

          <section className="adm-boite apr-section">
            <h2>Logo</h2>
            <p className="adm-note">Le logo s’affiche dans l’en-tête et le pied de page. Choisissez une image à fond transparent ou blanc (WebP, PNG).</p>
            <div className="apr-logos">
              <div>
                <span className="adm-etiquette">Logo de l’en-tête</span>
                <SelecteurImage alt={false} valeur={{ src: r.entete.logo, alt: "" }} onChange={(v) => setR({ ...r, entete: { ...r.entete, logo: v?.src ?? LOGO_ORIGINE } })} />
              </div>
              <div>
                <span className="adm-etiquette">Logo du pied de page</span>
                <SelecteurImage alt={false} valeur={{ src: r.pied.logo, alt: "" }} onChange={(v) => setR({ ...r, pied: { ...r.pied, logo: v?.src ?? LOGO_ORIGINE } })} />
              </div>
            </div>
            <p className="adm-note">« Retirer l’image » rétablit le logo d’origine.</p>
          </section>
        </div>
      )}

      <p style={{ marginTop: 24 }}>
        <button type="button" className="wpe-lien-danger" onClick={() => void reinitialiser()}>
          Revenir aux réglages d’origine (menu, pied de page, logo, couleur)
        </button>
      </p>
    </>
  );
}
