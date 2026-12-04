"use client";
/* Un emplacement de photo d'une réalisation : la photo, « Changer » (fichier, glisser-déposer ou médiathèque, puis
   cadrage), revenir à l'origine, retirer, ajouter une image à côté. Tout ce qui se fait ici ne touche que cet emplacement. */
import { useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { SUITE_MAX } from "@/lib/contenu/types";
import type { FicheRealisation, PhotoFiche } from "@/lib/server/realisation";
import CadrageImage, { type Cadrage } from "./CadrageImage";
import { useAdmin } from "./ContexteAdmin";

export type Retour = { fiche: FicheRealisation; succes: string } | { erreur: string };

/** Envoie une action sur une réalisation. */
export async function agirRealisation(csrf: string, route: string, action: Record<string, unknown>, succes: string): Promise<Retour> {
  const r = await appelerApi("/admin/api/realisation", csrf, { route, action });
  if (!r.ok) return { erreur: r.message ?? "Enregistrement impossible." };
  return { fiche: r.fiche as FicheRealisation, succes: succes + ((r.fiche as FicheRealisation).aPublier ? " Pensez à publier." : "") };
}

interface Cadre {
  /** adresse montrée dans la fenêtre de cadrage */
  apercu: string;
  fichier?: File;
  aCote: boolean;
}

export default function PhotoRealisation({ route, photo, titre, aide, onRetour }: { route: string; photo: PhotoFiche; titre: string; aide?: string; onRetour: (r: Retour) => void }) {
  const admin = useAdmin();
  const [occupe, setOccupe] = useState(false);
  const [cadre, setCadre] = useState<Cadre | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [survol, setSurvol] = useState(false);
  const surLaPage = photo.lieu.type === "image" ? photo.lieu.k : null;
  const origine = "Photo d’origine";

  function ouvrir(suivant: Cadre) {
    setErreur(null);
    setCadre(suivant);
  }
  function fermer() {
    if (cadre?.fichier !== undefined) URL.revokeObjectURL(cadre.apercu);
    setCadre(null);
  }
  function depuisFichier(fichier: File | undefined, aCote = false) {
    if (fichier === undefined) return;
    if (!/^image\/(jpeg|png|webp)$/.test(fichier.type)) {
      onRetour({ erreur: "Choisissez une image JPEG, PNG ou WebP." });
      return;
    }
    ouvrir({ apercu: URL.createObjectURL(fichier), fichier, aCote });
  }
  async function depuisMediatheque() {
    const r = await admin.choisirImage();
    if (r !== null) ouvrir({ apercu: r.src, aCote: false });
  }

  async function agir(action: Record<string, unknown>, succes: string) {
    setOccupe(true);
    onRetour(await agirRealisation(admin.csrf, route, action, succes));
    setOccupe(false);
  }

  async function appliquer(zone: Cadrage) {
    if (cadre === null || occupe) return;
    setOccupe(true);
    setErreur(null);
    const form = new FormData();
    if (cadre.fichier !== undefined) form.set("fichier", cadre.fichier);
    else form.set("source", cadre.apercu);
    form.set("route", route);
    form.set("k", surLaPage ?? "domaine");
    form.set("largeur", String(photo.largeur));
    form.set("hauteur", String(photo.hauteur));
    form.set("recadrer", "1");
    form.set("cadrage", JSON.stringify(zone));
    const envoi = await appelerApi("/admin/api/image", admin.csrf, form);
    if (!envoi.ok || typeof envoi.media !== "string") {
      setErreur(envoi.message ?? "Image refusée.");
      setOccupe(false);
      return;
    }
    const r = cadre.aCote
      ? await agirRealisation(admin.csrf, route, { type: "cote", k: surLaPage, media: envoi.media }, "Image ajoutée à côté.")
      : await agirRealisation(admin.csrf, route, { type: "photo", lieu: photo.lieu, photo: { media: envoi.media } }, "Photo changée, à cet emplacement seulement.");
    setOccupe(false);
    if ("erreur" in r) setErreur(r.erreur);
    else {
      fermer();
      onRetour(r);
    }
  }

  return (
    <div className={"rea-photo" + (occupe ? " occupe" : "")}>
      <h4>{titre}</h4>
      {aide !== undefined && <p className="rea-aide">{aide}</p>}
      <label
        className={"rea-visuel" + (survol ? " survol" : "") + (photo.retiree ? " retiree" : "")}
        title="Cliquez ou déposez une image pour la changer"
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          depuisFichier(e.dataTransfer.files[0]);
        }}
      >
        {photo.src !== null && !photo.retiree ? <img src={photo.src} alt="" loading="lazy" /> : <span>{photo.retiree ? "Photo retirée" : "Pas de photo"}</span>}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={occupe}
          aria-label={`Changer la photo : ${titre}`}
          onChange={(e) => {
            depuisFichier(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <em className="rea-survol">Changer la photo</em>
      </label>
      <p className="rea-etats">
        <span>{photo.retiree ? "Retirée" : photo.modifiee ? "Photo changée" : origine}</span>
        {photo.aPublier && <span className="rea-attente">À publier</span>}
      </p>
      <div className="rea-actions">
        <label className="adm-btn primaire rea-fichier">
          Changer la photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={occupe}
            onChange={(e) => {
              depuisFichier(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <button type="button" className="adm-btn" disabled={occupe} onClick={() => void depuisMediatheque()}>
          Médiathèque
        </button>
        {(photo.modifiee || photo.retiree) && (
          <button type="button" className="adm-btn" disabled={occupe} onClick={() => void agir({ type: "photo", lieu: photo.lieu, photo: null }, `${origine} rétablie.`)}>
            ↺ {origine}
          </button>
        )}
      </div>
      {surLaPage !== null && (
        <div className="rea-liens">
          {photo.suite.length < SUITE_MAX && (
            <label className="rea-lien rea-fichier">
              + Image à côté
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={occupe}
                onChange={(e) => {
                  depuisFichier(e.target.files?.[0], true);
                  e.target.value = "";
                }}
              />
            </label>
          )}
          <button type="button" className="rea-lien" disabled={occupe} onClick={() => void agir({ type: "retirer", k: surLaPage, retirer: !photo.retiree }, photo.retiree ? "Photo remise." : "Photo retirée de la page.")}>
            {photo.retiree ? "Remettre la photo" : "Retirer la photo"}
          </button>
        </div>
      )}
      {photo.suite.length > 0 && (
        <ul className="rea-suite">
          {photo.suite.map((src, i) => (
            <li key={src + i}>
              <img src={src} alt="" loading="lazy" />
              <button type="button" disabled={occupe} aria-label="Enlever cette image ajoutée" onClick={() => void agir({ type: "cote", k: surLaPage, enlever: i }, "Image ajoutée enlevée.")}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {cadre !== null && <CadrageImage src={cadre.apercu} ratio={photo.largeur / Math.max(1, photo.hauteur)} legende={`${photo.largeur} × ${photo.hauteur} px`} occupe={occupe} erreur={erreur} onAnnuler={() => !occupe && fermer()} onAppliquer={(zone) => void appliquer(zone)} />}
    </div>
  );
}
