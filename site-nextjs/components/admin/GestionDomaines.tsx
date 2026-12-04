"use client";
/* Réalisations par domaine : un onglet par domaine ; pour chaque produit présent, sa photo pour ce domaine (choisir, envoyer,
   revenir à la photo par défaut), le texte de son volet, et les liens pour vérifier sur le site. Les produits absents
   se rajoutent d'un clic. Chaque action est enregistrée aussitôt dans le brouillon. */
import Link from "next/link";
import { useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import { DOMAINES } from "@/lib/contenu/domaines";
import type { OriginePhoto, ProduitDansDomaine } from "@/lib/contenu/produits-domaines";
import { useAdmin } from "./ContexteAdmin";

export interface LigneDomaine {
  route: string;
  libelle: string;
  domaines: Record<string, ProduitDansDomaine>;
}

const ORIGINES: Record<OriginePhoto, string> = {
  domaine: "Photo choisie pour ce domaine",
  volet: "Photo du volet de la fiche",
  base: "Photo habituelle de la réalisation",
  aucune: "Pas de photo",
};

export default function GestionDomaines({ csrf, lignes: lignesInitiales, domaineInitial }: { csrf: string; lignes: LigneDomaine[]; domaineInitial: string }) {
  const admin = useAdmin();
  const [lignes, setLignes] = useState(lignesInitiales);
  const [cle, setCle] = useState(domaineInitial);
  const [occupe, setOccupe] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [saisies, setSaisies] = useState<Record<string, string>>({});
  const domaine = DOMAINES.find((d) => d.cle === cle) ?? DOMAINES[0];

  const presents = lignes.filter((l) => l.domaines[cle]?.present);
  const absents = lignes.filter((l) => !l.domaines[cle]?.present);

  function choisirDomaine(c: string) {
    setCle(c);
    setMessage(null);
    try {
      history.replaceState(history.state, "", "?domaine=" + c);
    } catch {
      /* adresse non modifiable : sans importance */
    }
  }

  async function agir(ligne: LigneDomaine, corps: Record<string, unknown>, succes: string) {
    setOccupe(ligne.route);
    setMessage(null);
    const r = await appelerApi("/admin/api/produits-domaines", csrf, { produit: ligne.route, domaine: cle, ...corps });
    setOccupe("");
    if (!r.ok) {
      setMessage({ erreur: true, texte: r.message ?? "Enregistrement impossible." });
      return false;
    }
    const infos = r.infos as ProduitDansDomaine;
    setLignes((ls) => ls.map((l) => (l.route === ligne.route ? { ...l, domaines: { ...l.domaines, [cle]: infos } } : l)));
    setMessage({ erreur: false, texte: succes + " Enregistré dans le brouillon : publiez pour le mettre en ligne." });
    return true;
  }

  async function choisirPhoto(ligne: LigneDomaine) {
    const r = await admin.choisirImage();
    if (r === null) return;
    const m = /^\/media\/([a-f0-9]{24})\.webp$/.exec(r.src);
    await agir(ligne, { action: "photo", ...(m !== null ? { media: m[1] } : { src: r.src }) }, `Photo de « ${ligne.libelle} » pour le domaine ${domaine.libelle} changée.`);
  }

  async function envoyerPhoto(ligne: LigneDomaine, fichier: File) {
    setOccupe(ligne.route);
    const form = new FormData();
    form.set("fichier", fichier);
    const r = await appelerApi("/admin/api/media", csrf, form);
    if (!r.ok || typeof r.media !== "string") {
      setOccupe("");
      setMessage({ erreur: true, texte: r.message ?? "Envoi impossible." });
      return;
    }
    await agir(ligne, { action: "photo", media: r.media }, `Photo de « ${ligne.libelle} » pour le domaine ${domaine.libelle} envoyée.`);
  }

  async function retirer(ligne: LigneDomaine) {
    if (!(await confirmer(`« ${ligne.libelle} » n’apparaîtra plus sur la page ${domaine.libelle}, ni dans les Réalisations filtrées sur ce domaine. Vous pourrez le remettre à tout moment.`, { titre: "Retirer cette réalisation du domaine ?", confirmer: "Retirer", danger: true }))) return;
    await agir(ligne, { action: "presence", present: false }, `« ${ligne.libelle} » retiré du domaine ${domaine.libelle}.`);
  }

  async function enregistrerTexte(ligne: LigneDomaine) {
    const valeur = saisies[ligne.route + "|" + cle];
    if (valeur === undefined || valeur === ligne.domaines[cle].texte.valeur) return;
    if (await agir(ligne, { action: "texte", valeur }, `Texte du volet ${domaine.libelle} de « ${ligne.libelle} » enregistré.`)) {
      setSaisies((s) => {
        const suivant = { ...s };
        delete suivant[ligne.route + "|" + cle];
        return suivant;
      });
    }
  }

  return (
    <div className="gdm">
      <nav className="gdm-domaines" aria-label="Domaines">
        {DOMAINES.map((d) => {
          const n = lignes.filter((l) => l.domaines[d.cle]?.present).length;
          return (
            <button key={d.cle} type="button" className={d.cle === cle ? "actif" : undefined} aria-pressed={d.cle === cle} onClick={() => choisirDomaine(d.cle)}>
              {d.libelle} <span>{n}</span>
            </button>
          );
        })}
      </nav>

      <div className="gdm-entete">
        <div>
          <h2>{domaine.libelle}</h2>
          <p className="adm-note">
            {presents.length} produit{presents.length > 1 ? "s" : ""} affiché{presents.length > 1 ? "s" : ""} pour ce domaine.
          </p>
        </div>
        <div className="gdm-liens">
          <a className="adm-btn" href={domaine.route} target="_blank" rel="noopener">
            Page du domaine ↗
          </a>
          <a className="adm-btn" href={"/pages/entreprise/references#" + domaine.cle} target="_blank" rel="noopener">
            Réalisations filtrées ↗
          </a>
        </div>
      </div>

      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte} {!message.erreur && <Link href="/admin#w-publier">Publier</Link>}
        </p>
      )}

      <ul className="gdm-grille">
        {presents.map((l) => {
          const infos = l.domaines[cle];
          const id = l.route + "|" + cle;
          const saisie = saisies[id] ?? infos.texte.valeur;
          const enCours = occupe === l.route;
          return (
            <li key={l.route} className={"gdm-carte" + (enCours ? " occupe" : "")}>
              <div className="gdm-photo">
                {infos.photo !== null ? <img src={infos.photo.src} alt="" loading="lazy" /> : <span className="gdm-vide">Pas de photo</span>}
                <span className={"gdm-badge " + (infos.photo?.origine ?? "aucune")}>{ORIGINES[infos.photo?.origine ?? "aucune"]}</span>
              </div>
              <div className="gdm-corps">
                <h3>{l.libelle}</h3>
                <div className="gdm-actions">
                  <button type="button" className="adm-btn primaire" disabled={occupe !== ""} onClick={() => void choisirPhoto(l)}>
                    Choisir une photo
                  </button>
                  <label className="adm-btn" aria-disabled={occupe !== ""}>
                    Importer
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={occupe !== ""}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (f !== undefined) void envoyerPhoto(l, f);
                      }}
                    />
                  </label>
                  {infos.photo?.origine === "domaine" && (
                    <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void agir(l, { action: "photo" }, `« ${l.libelle} » reprend sa photo par défaut pour ${domaine.libelle}.`)}>
                      Reprendre la photo habituelle
                    </button>
                  )}
                </div>
                <label className="adm-etiquette" htmlFor={"txt-" + id}>
                  Texte du volet « {domaine.libelle} » de la fiche
                </label>
                <textarea id={"txt-" + id} rows={3} value={saisie} onChange={(e) => setSaisies((s) => ({ ...s, [id]: e.target.value }))} onBlur={() => void enregistrerTexte(l)} />
                {saisie !== infos.texte.valeur && <small className="adm-note">Enregistré en quittant le champ.</small>}
                <div className="gdm-pied">
                  <a href={infos.href} target="_blank" rel="noopener" title="La fiche s’ouvre avec le volet de ce domaine déjà ouvert">
                    Voir la fiche, volet ouvert ↗
                  </a>
                  <button type="button" className="gdm-retirer" disabled={occupe !== ""} onClick={() => void retirer(l)}>
                    Retirer du domaine
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {absents.length > 0 && (
        <section className="gdm-absents" aria-labelledby="gdm-absents">
          <h2 id="gdm-absents">Autres réalisations</h2>
          <p className="adm-note">Ils ne sont pas proposés aux visiteurs du domaine {domaine.libelle}. Ajoutez-les d’un clic.</p>
          <ul>
            {absents.map((l) => (
              <li key={l.route}>
                {l.domaines[cle].photo !== null && <img src={l.domaines[cle].photo!.src} alt="" loading="lazy" />}
                <span>{l.libelle}</span>
                <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void agir(l, { action: "presence", present: true }, `« ${l.libelle} » ajouté au domaine ${domaine.libelle}.`)}>
                  + Ajouter
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
