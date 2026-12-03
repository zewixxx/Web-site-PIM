"use client";
/* Médiathèque : toutes les images envoyées (JPEG, PNG, WebP), avec envoi par glisser-déposer, nombre d'utilisations, suppression
   et nettoyage des images qui ne servent plus. Les images se choisissent ensuite dans l'éditeur (bouton « Choisir une image »). */
import { useCallback, useEffect, useRef, useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";

interface Media {
  id: string;
  nom: string;
  ajoute: string;
  largeur: number;
  hauteur: number;
  octets: number;
  src: string;
  utilisations: number;
  protegee: boolean;
  /** où l'image sert dans le brouillon */
  emplacements?: { route: string; libelle: string; ou: string }[];
}

async function lireMedias(): Promise<{ medias: Media[]; erreur?: string }> {
  try {
    const rep = await fetch("/admin/api/medias", { credentials: "same-origin" });
    const d = (await rep.json()) as { ok: boolean; message?: string; medias?: Media[] };
    if (!d.ok) throw new Error(d.message);
    return { medias: d.medias ?? [] };
  } catch (e) {
    return { medias: [], erreur: e instanceof Error && e.message ? e.message : "Impossible de charger la médiathèque." };
  }
}

const taille = (o: number) => (o > 1048576 ? (o / 1048576).toFixed(1) + " Mo" : Math.max(1, Math.round(o / 1024)) + " Ko");

export default function MesImages({ csrf }: { csrf: string }) {
  const [medias, setMedias] = useState<Media[] | null>(null);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(0);
  const [survol, setSurvol] = useState(false);
  const champ = useRef<HTMLInputElement>(null);

  const appliquer = useCallback((d: { medias: Media[]; erreur?: string }) => {
    setMedias(d.medias);
    if (d.erreur !== undefined) setMessage({ erreur: true, texte: d.erreur });
  }, []);
  const charger = useCallback(async () => appliquer(await lireMedias()), [appliquer]);

  useEffect(() => {
    let actif = true;
    void lireMedias().then((d) => {
      if (actif) appliquer(d);
    });
    return () => {
      actif = false;
    };
  }, [appliquer]);

  async function envoyer(fichiers: FileList | File[]) {
    const liste = Array.from(fichiers).filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(f.name));
    if (liste.length === 0) {
      setMessage({ erreur: true, texte: "Choisissez des images JPEG, PNG ou WebP." });
      return;
    }
    setMessage(null);
    let ok = 0;
    for (const f of liste) {
      setEnvoi((n) => n + 1);
      const form = new FormData();
      form.set("fichier", f);
      const r = await appelerApi("/admin/api/media", csrf, form);
      setEnvoi((n) => n - 1);
      if (r.ok) ok++;
      else setMessage({ erreur: true, texte: `${f.name} : ${r.message ?? "envoi impossible."}` });
    }
    if (ok > 0) setMessage((m) => m ?? { erreur: false, texte: ok > 1 ? `${ok} images ajoutées.` : "Image ajoutée." });
    await charger();
  }

  /** Supprimer = retirer partout : chaque endroit qui l'utilise (brouillon) revient à sa photo d'origine, puis le fichier
   *  est effacé dès que plus aucune version (publiée ou archivée) ne l'utilise. */
  async function supprimer(m: Media) {
    const n = m.emplacements?.length ?? 0;
    const texte =
      n > 0
        ? `Elle sera retirée de ${n} endroit${n > 1 ? "s" : ""} (${(m.emplacements ?? []).map((e) => e.libelle).filter((v, i, t) => t.indexOf(v) === i).join(", ")}) : chacun reprend sa photo d’origine. Publiez ensuite pour que ce soit aussi le cas en ligne.`
        : "Elle sera définitivement supprimée de la médiathèque.";
    if (!(await confirmer(texte, { titre: n > 0 ? "Retirer cette image partout ?" : "Supprimer cette image ?", confirmer: n > 0 ? "Retirer partout" : "Supprimer", danger: true }))) return;
    const r = await appelerApi("/admin/api/medias", csrf, { action: "retirer", id: m.id });
    const retirees = Number(r.retirees ?? 0);
    setMessage({
      erreur: !r.ok,
      texte: !r.ok
        ? (r.message ?? "Suppression impossible.")
        : r.supprimee === true
          ? "Image supprimée."
          : `Image retirée de ${retirees} endroit${retirees > 1 ? "s" : ""} du brouillon. Le fichier sera effacé quand plus aucune version publiée ou archivée ne l’utilisera (« Supprimer les images inutilisées »).`,
    });
    await charger();
  }

  async function purger() {
    const inutiles = (medias ?? []).filter((m) => !m.protegee).length;
    if (inutiles === 0) {
      setMessage({ erreur: false, texte: "Toutes les images sont utilisées : rien à nettoyer." });
      return;
    }
    if (!(await confirmer(`${inutiles} image${inutiles > 1 ? "s" : ""} qu’aucune page n’utilise (ni aucune version archivée) ${inutiles > 1 ? "seront supprimées" : "sera supprimée"} définitivement.`, { titre: "Supprimer les images inutilisées ?", confirmer: "Supprimer", danger: true }))) return;
    const r = await appelerApi("/admin/api/medias", csrf, { action: "purger" });
    setMessage({ erreur: !r.ok, texte: r.ok ? `${String(r.supprimees ?? 0)} image(s) supprimée(s).` : (r.message ?? "Nettoyage impossible.") });
    await charger();
  }

  const q = recherche.trim().toLowerCase();
  const liste = (medias ?? []).filter((m) => q === "" || m.nom.toLowerCase().includes(q));

  return (
    <div
      className={"mim-zone" + (survol ? " survol" : "")}
      onDragOver={(e) => {
        e.preventDefault();
        setSurvol(true);
      }}
      onDragLeave={(e) => e.currentTarget === e.target && setSurvol(false)}
      onDrop={(e) => {
        e.preventDefault();
        setSurvol(false);
        void envoyer(e.dataTransfer.files);
      }}
    >
      <div className="adm-outils-liste">
        <button type="button" className="adm-btn primaire" onClick={() => champ.current?.click()}>
          Importer des images
        </button>
        <input
          ref={champ}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files !== null) void envoyer(e.target.files);
            e.target.value = "";
          }}
        />
        <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher une image…" aria-label="Rechercher une image" />
        <span className="adm-espace" />
        <span className="adm-note">{medias === null ? "Chargement…" : `${liste.length} image${liste.length > 1 ? "s" : ""}`}</span>
        <button type="button" className="adm-btn" onClick={() => void purger()}>
          Supprimer les images inutilisées
        </button>
      </div>
      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}
      {envoi > 0 && <p className="adm-note">Envoi en cours…</p>}
      {medias !== null && medias.length === 0 ? (
        <div className="svc-vide">
          <strong>Votre médiathèque est vide</strong>
          <span>Glissez-déposez des images ici (JPEG, PNG ou WebP, 8 Mo au maximum), ou cliquez sur « Ajouter des images ».</span>
        </div>
      ) : (
        <ul className="adm-mediatheque">
          {liste.map((m) => (
            <li key={m.id}>
              <img src={`/media/${m.id}-800.webp`} onError={(e) => ((e.currentTarget as HTMLImageElement).src = m.src)} alt="" loading="lazy" />
              <div>
                <strong title={m.nom || m.id}>{m.nom || "Image " + m.id.slice(0, 6)}</strong>
                <small>
                  {m.largeur > 0 ? `${m.largeur} × ${m.hauteur} px · ` : ""}
                  {taille(m.octets)}
                </small>
                <small>{m.utilisations > 0 ? `Utilisée ${m.utilisations} fois` : m.protegee ? "Dans une version publiée ou archivée" : "Inutilisée"}</small>
                {(m.emplacements?.length ?? 0) > 0 && (
                  <details className="mim-emplacements">
                    <summary>Où ?</summary>
                    <ul>
                      {m.emplacements!.map((e, i) => (
                        <li key={i}>
                          {e.route.startsWith("_") ? e.libelle : <a href={"/admin/editer?page=" + encodeURIComponent(e.route)}>{e.libelle}</a>} : {e.ou}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                <button type="button" className="adm-btn danger" title={(m.emplacements?.length ?? 0) > 0 ? "Retire l’image de tous les endroits qui l’utilisent" : undefined} onClick={() => void supprimer(m)}>
                  {(m.emplacements?.length ?? 0) > 0 ? "Retirer partout" : "Supprimer"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {survol && <div className="mim-depot">Déposez vos images pour les ajouter</div>}
    </div>
  );
}
