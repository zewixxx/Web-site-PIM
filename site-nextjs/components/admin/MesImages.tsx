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

  async function supprimer(m: Media) {
    if (!(await confirmer("Elle sera définitivement supprimée de la médiathèque.", { titre: "Supprimer cette image ?", confirmer: "Supprimer", danger: true }))) return;
    const r = await appelerApi("/admin/api/medias", csrf, { action: "supprimer", id: m.id });
    setMessage({ erreur: !r.ok, texte: r.ok ? "Image supprimée." : (r.message ?? "Suppression impossible.") });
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
                <small>{m.utilisations > 0 ? `Utilisée ${m.utilisations} fois` : m.protegee ? "Dans une version archivée" : "Inutilisée"}</small>
                <button type="button" className="adm-btn danger" disabled={m.protegee} title={m.protegee ? "Utilisée : retirez-la d’abord des pages" : undefined} onClick={() => void supprimer(m)}>
                  Supprimer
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
