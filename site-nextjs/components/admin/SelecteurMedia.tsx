"use client";
/* Fenêtre « Choisir une image » : médiathèque (images envoyées) et photos déjà présentes sur le site, avec envoi de
   nouvelles images (bouton ou glisser-déposer). Comme dans WordPress ou Shopify : on clique sur une image, puis « Utiliser ». */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";

export interface ImageChoisie {
  src: string;
  alt: string;
}

interface MediaListe {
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

interface PhotoSite {
  src: string;
  nom: string;
}

interface Chargement {
  medias: MediaListe[];
  site: PhotoSite[];
  erreur?: string;
}

async function lireMedias(): Promise<Chargement> {
  try {
    const rep = await fetch("/admin/api/medias", { credentials: "same-origin" });
    const donnees = (await rep.json()) as { ok: boolean; message?: string; medias?: MediaListe[]; site?: PhotoSite[] };
    if (!donnees.ok) throw new Error(donnees.message);
    return { medias: donnees.medias ?? [], site: donnees.site ?? [] };
  } catch (e) {
    return { medias: [], site: [], erreur: e instanceof Error && e.message ? e.message : "Impossible de charger la médiathèque." };
  }
}

const taille = (o: number) => (o > 1048576 ? (o / 1048576).toFixed(1) + " Mo" : Math.max(1, Math.round(o / 1024)) + " Ko");
const titreDe = (nom: string) => nom.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim();

export default function SelecteurMedia({ csrf, onFermer }: { csrf: string; onFermer: (choix: ImageChoisie | null) => void }) {
  const [onglet, setOnglet] = useState<"medias" | "site">("medias");
  const [medias, setMedias] = useState<MediaListe[] | null>(null);
  const [site, setSite] = useState<PhotoSite[]>([]);
  const [choix, setChoix] = useState<{ src: string; nom: string } | null>(null);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(0);
  const [survol, setSurvol] = useState(false);
  const champFichier = useRef<HTMLInputElement>(null);

  const appliquer = useCallback((d: Chargement) => {
    setMedias(d.medias);
    setSite(d.site);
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

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFermer(null);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);

  async function envoyer(fichiers: FileList | File[]) {
    const liste = Array.from(fichiers).filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(f.name));
    if (liste.length === 0) {
      setMessage({ erreur: true, texte: "Choisissez une image JPEG, PNG ou WebP." });
      return;
    }
    setMessage(null);
    setOnglet("medias");
    let dernier: { src: string; nom: string } | null = null;
    let erreurs = 0;
    for (const f of liste) {
      setEnvoi((n) => n + 1);
      const form = new FormData();
      form.set("fichier", f);
      const r = await appelerApi("/admin/api/media", csrf, form);
      setEnvoi((n) => n - 1);
      if (r.ok && typeof r.src === "string") dernier = { src: r.src, nom: f.name };
      else {
        erreurs++;
        setMessage({ erreur: true, texte: `${f.name} : ${r.message ?? "envoi impossible."}` });
      }
    }
    await charger();
    if (dernier !== null) {
      setChoix(dernier);
      if (erreurs === 0) setMessage({ erreur: false, texte: liste.length > 1 ? `${liste.length} images ajoutées.` : "Image ajoutée : cliquez sur « Utiliser cette image »." });
    }
  }

  async function supprimer(m: MediaListe) {
    if (!(await confirmer("Elle sera définitivement supprimée de la médiathèque.", { titre: "Supprimer cette image ?", confirmer: "Supprimer", danger: true }))) return;
    const r = await appelerApi("/admin/api/medias", csrf, { action: "supprimer", id: m.id });
    if (!r.ok) {
      setMessage({ erreur: true, texte: r.message ?? "Suppression impossible." });
      return;
    }
    setChoix(null);
    await charger();
  }

  const q = recherche.trim().toLowerCase();
  const mediasFiltres = useMemo(() => (medias ?? []).filter((m) => q === "" || m.nom.toLowerCase().includes(q)), [medias, q]);
  const siteFiltre = useMemo(() => site.filter((s) => q === "" || s.nom.toLowerCase().includes(q)), [site, q]);
  const choisi = choix === null ? undefined : (medias ?? []).find((m) => m.src === choix.src);

  return (
    <div className="mdl-voile" onMouseDown={(e) => e.target === e.currentTarget && onFermer(null)}>
      <div
        className={"mdl-fenetre" + (survol ? " survol" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="Choisir une image"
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
        <header className="mdl-haut">
          <h2>Choisir une image</h2>
          <nav className="mdl-onglets" aria-label="Source des images">
            <button type="button" className={onglet === "medias" ? "actif" : undefined} onClick={() => setOnglet("medias")}>
              Mes images {medias !== null && <span className="adm-compte">({medias.length})</span>}
            </button>
            <button type="button" className={onglet === "site" ? "actif" : undefined} onClick={() => setOnglet("site")}>
              Photos du site <span className="adm-compte">({site.length})</span>
            </button>
          </nav>
          <span className="adm-espace" />
          <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher une image" />
          <button type="button" className="adm-btn primaire" onClick={() => champFichier.current?.click()}>
            Importer une image
          </button>
          <input
            ref={champFichier}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files !== null) void envoyer(e.target.files);
              e.target.value = "";
            }}
          />
          <button type="button" className="svc-fermer" onClick={() => onFermer(null)} aria-label="Fermer">
            ×
          </button>
        </header>

        {message !== null && (
          <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status" style={{ margin: "0 20px" }}>
            {message.texte}
          </p>
        )}
        {envoi > 0 && <p className="adm-note" style={{ margin: "8px 20px 0" }}>Envoi en cours…</p>}

        <div className="mdl-corps">
          {onglet === "medias" &&
            (medias === null ? (
              <p className="adm-vide">Chargement…</p>
            ) : mediasFiltres.length === 0 ? (
              <div className="mdl-vide">
                <strong>{medias.length === 0 ? "Aucune image envoyée pour l’instant" : "Aucune image ne correspond"}</strong>
                <p>Glissez-déposez des images ici, ou cliquez sur « Importer une image ». Formats JPEG, PNG ou WebP, 8 Mo au maximum.</p>
              </div>
            ) : (
              <ul className="mdl-grille">
                {mediasFiltres.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      className={choix?.src === m.src ? "choisi" : undefined}
                      onClick={() => setChoix({ src: m.src, nom: m.nom })}
                      onDoubleClick={() => onFermer({ src: m.src, alt: titreDe(m.nom) })}
                      title={m.nom || m.id}
                    >
                      <img src={`/media/${m.id}-800.webp`} onError={(e) => ((e.currentTarget as HTMLImageElement).src = m.src)} alt="" loading="lazy" />
                      <span>{m.nom || "Image " + m.id.slice(0, 6)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          {onglet === "site" &&
            (siteFiltre.length === 0 ? (
              <div className="mdl-vide">
                <strong>Aucune photo ne correspond</strong>
              </div>
            ) : (
              <ul className="mdl-grille">
                {siteFiltre.map((s) => (
                  <li key={s.src}>
                    <button type="button" className={choix?.src === s.src ? "choisi" : undefined} onClick={() => setChoix({ src: s.src, nom: s.nom })} onDoubleClick={() => onFermer({ src: s.src, alt: titreDe(s.nom) })} title={s.nom}>
                      <img src={s.src} alt="" loading="lazy" />
                      <span>{s.nom}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ))}
        </div>

        <footer className="mdl-pied">
          <div className="mdl-detail">
            {choix !== null ? (
              <>
                <img src={choix.src} alt="" />
                <div>
                  <strong>{choix.nom || choix.src}</strong>
                  {choisi !== undefined ? (
                    <small>
                      {choisi.largeur > 0 ? `${choisi.largeur} × ${choisi.hauteur} px · ` : ""}
                      {taille(choisi.octets)} · utilisée {choisi.utilisations} fois
                    </small>
                  ) : (
                    <small>Photo du site</small>
                  )}
                </div>
                {choisi !== undefined && (
                  <button type="button" className="adm-btn danger" disabled={choisi.protegee} title={choisi.protegee ? "Utilisée par du contenu : impossible de la supprimer" : undefined} onClick={() => void supprimer(choisi)}>
                    Supprimer
                  </button>
                )}
              </>
            ) : (
              <small>Cliquez sur une image pour la choisir (double-clic : utiliser tout de suite).</small>
            )}
          </div>
          <button type="button" className="adm-btn" onClick={() => onFermer(null)}>
            Annuler
          </button>
          <button type="button" className="adm-btn primaire" disabled={choix === null} onClick={() => choix !== null && onFermer({ src: choix.src, alt: titreDe(choix.nom) })}>
            Utiliser cette image
          </button>
        </footer>
        {survol && <div className="mdl-depot">Déposez vos images pour les ajouter</div>}
      </div>
    </div>
  );
}
