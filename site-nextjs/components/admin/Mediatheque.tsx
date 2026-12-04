"use client";
/* Médiathèque, « Images des pages du site » : chaque image d'origine se remplace (ou se retire) une seule fois, et le
   changement s'applique à toutes les pages qui la montrent ; chaque emplacement est listé avec ce qui s'y applique (règle
   unique, voir lib/contenu/images.ts). Brouillon, à publier ensuite. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import type { PorteeImage } from "@/lib/contenu/images";
import type { ImageModifiee } from "@/lib/contenu/types";
import { useAdmin } from "./ContexteAdmin";

export interface ImageSite {
  cle: string;
  src: string;
  width: number;
  height: number;
  usages: { route: string; libelle: string; k: string; etat: PorteeImage }[];
  /** remplacement commun à toutes les pages (brouillon) */
  partagee?: ImageModifiee;
  /** nombre d'emplacements qui gardent une photo propre à leur page */
  locales: number;
}

const ETATS: Record<PorteeImage, string> = {
  retiree: "retirée de cette page",
  "retiree-partout": "retirée partout",
  page: "sa propre photo",
  partout: "photo commune",
  origine: "photo d’origine",
};

export default function Mediatheque({ images, orphelines, csrf, aSynchroniser }: { images: ImageSite[]; orphelines: { cle: string; image: ImageModifiee }[]; csrf: string; aSynchroniser: number }) {
  const routeur = useRouter();
  const admin = useAdmin();
  const [partagees, setPartagees] = useState<Record<string, ImageModifiee | undefined>>(() => Object.fromEntries(images.map((im) => [im.cle, im.partagee])));
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"toutes" | "remplacees" | "communes">("toutes");
  const [occupe, setOccupe] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);

  async function enregistrer(cle: string, image: ImageModifiee | null, succes: string) {
    const r = await appelerApi("/admin/api/images-partagees", csrf, { action: "remplacer", changements: { [cle]: image } });
    if (!r.ok) throw new Error(r.message ?? "Enregistrement impossible.");
    setPartagees((p) => ({ ...p, [cle]: image ?? undefined }));
    setMessage({ erreur: false, texte: succes });
    routeur.refresh();
  }

  async function agir(im: ImageSite, action: () => Promise<void>) {
    setOccupe(im.cle);
    setMessage(null);
    try {
      await action();
    } catch (e) {
      setMessage({ erreur: true, texte: e instanceof Error ? e.message : "Échec." });
    }
    setOccupe("");
  }

  const nb = (im: ImageSite) => `${im.usages.length} emplacement${im.usages.length > 1 ? "s" : ""}`;

  /* cet écran agit sur tous les emplacements d'une image : on le fait confirmer dès qu'il y en a plusieurs */
  const accord = async (im: ImageSite) => im.usages.length < 2 || confirmer(`La photo changera sur les ${nb(im)} qui montrent cette image. Pour n’en changer qu’un, passez par la page ou la réalisation concernée.`, { titre: "Remplacer partout ?", confirmer: "Remplacer partout" });

  function envoyer(im: ImageSite, fichier: File) {
    void agir(im, async () => {
      if (!(await accord(im))) return;
      const form = new FormData();
      form.set("fichier", fichier);
      const r = await appelerApi("/admin/api/media", csrf, form);
      if (!r.ok || typeof r.media !== "string") throw new Error(r.message ?? "Envoi impossible.");
      await enregistrer(im.cle, { media: r.media }, `Image remplacée sur ${nb(im)} (brouillon). Publiez pour la mettre en ligne.`);
    });
  }

  function choisir(im: ImageSite) {
    void agir(im, async () => {
      if (!(await accord(im))) return;
      const r = await admin.choisirImage();
      if (r === null) return;
      const m = /^\/media\/([a-f0-9]{24})\.webp$/.exec(r.src);
      await enregistrer(im.cle, m !== null ? { media: m[1] } : { src: r.src }, `Image remplacée sur ${nb(im)} (brouillon). Publiez pour la mettre en ligne.`);
    });
  }

  async function retirerPartout(im: ImageSite) {
    if (!(await confirmer(`L’image disparaît de ${nb(im)} (les photos propres à une page aussi). Rien n’est public avant la publication.`, { titre: "Retirer cette image partout ?", confirmer: "Retirer partout", danger: true }))) return;
    void agir(im, () => enregistrer(im.cle, { masquee: true }, `Image retirée de ${nb(im)} (brouillon). Publiez pour l’appliquer en ligne.`));
  }

  async function oublier(cle: string) {
    if (!(await confirmer("Ce remplacement ne s’affiche plus nulle part (la photo d’origine a changé dans le code). Il sera effacé du brouillon.", { titre: "Effacer ce remplacement ?", confirmer: "Effacer", danger: true }))) return;
    setOccupe(cle);
    const r = await appelerApi("/admin/api/images-partagees", csrf, { action: "remplacer", changements: { [cle]: null } });
    setOccupe("");
    setMessage({ erreur: !r.ok, texte: r.ok ? "Remplacement effacé (brouillon)." : (r.message ?? "Échec.") });
    if (r.ok) routeur.refresh();
  }

  async function retablir(im: ImageSite) {
    if (!(await confirmer(`L’image d’origine revient sur ${nb(im)}. Rien n’est public avant la publication.`, { titre: "Rétablir l’image d’origine ?", confirmer: "Revenir à l’origine" }))) return;
    void agir(im, () => enregistrer(im.cle, null, "Image d’origine rétablie partout (brouillon)."));
  }

  async function synchroniser() {
    if (
      !(await confirmer("Les photos changées sur une seule page seront appliquées à toutes les pages qui montrent la même image. Les photos retirées d’une page restent retirées. Rien n’est public avant la publication.", {
        titre: "Synchroniser les images entre les pages ?",
        confirmer: "Appliquer partout",
      }))
    )
      return;
    setOccupe("*");
    const r = await appelerApi("/admin/api/images-partagees", csrf, { action: "synchroniser" });
    setOccupe("");
    if (!r.ok) {
      setMessage({ erreur: true, texte: r.message ?? "Échec." });
      return;
    }
    const conflits = Array.isArray(r.conflits) ? r.conflits.length : 0;
    setMessage({
      erreur: false,
      texte: `${Number(r.synchronisees) || 0} image(s) synchronisée(s) sur toutes leurs pages.${conflits > 0 ? ` ${conflits} image(s) remplacée(s) par des photos différentes selon les pages : choisissez la bonne dans l’éditeur.` : ""} Pensez à publier.`,
    });
    window.setTimeout(() => window.location.reload(), 1200);
  }

  const q = recherche.trim().toLowerCase();
  const liste = images.filter((im) => {
    if (filtre === "remplacees" && partagees[im.cle] === undefined && im.locales === 0) return false;
    if (filtre === "communes" && new Set(im.usages.map((u) => u.route)).size < 2) return false;
    return q === "" || im.src.toLowerCase().includes(q) || im.usages.some((u) => u.libelle.toLowerCase().includes(q));
  });

  return (
    <>
      {aSynchroniser > 0 && (
        <div className="adm-alerte mim-synchro" role="status">
          <span>
            <b>{aSynchroniser} image{aSynchroniser > 1 ? "s" : ""}</b> {aSynchroniser > 1 ? "ont une photo propre" : "a une photo propre"} à un seul emplacement. C’est normal : chaque emplacement est indépendant.
          </span>
          <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void synchroniser()}>
            {occupe === "*" ? "Application…" : "Les appliquer partout…"}
          </button>
        </div>
      )}
      <div className="adm-outils-liste">
        <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher une image ou une page…" aria-label="Rechercher une image" />
        <select value={filtre} onChange={(e) => setFiltre(e.target.value as typeof filtre)} aria-label="Filtrer les images">
          <option value="toutes">Toutes les images</option>
          <option value="communes">Présentes sur plusieurs pages</option>
          <option value="remplacees">Remplacées</option>
        </select>
        <span className="adm-note">
          {liste.length} image{liste.length > 1 ? "s" : ""}
        </span>
      </div>
      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}
      {orphelines.length > 0 && (
        <div className="adm-alerte" role="status">
          <b>
            {orphelines.length} remplacement{orphelines.length > 1 ? "s" : ""} sans emplacement
          </b>{" "}
          : la photo d’origine a changé dans le code, ce remplacement ne s’affiche donc plus nulle part. Rien n’est effacé automatiquement.
          <ul>
            {orphelines.map((o) => (
              <li key={o.cle}>
                {o.cle.split("/").pop()} → {o.image.masquee === true ? "retirée" : o.image.media !== undefined ? `image ${o.image.media.slice(0, 6)}… de la médiathèque` : o.image.src}{" "}
                <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void oublier(o.cle)}>
                  Effacer
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="adm-mediatheque">
        {liste.map((im) => {
          const commune = partagees[im.cle];
          const retiree = commune?.masquee === true;
          const miniature = commune?.media !== undefined ? `/media/${commune.media}-800.webp` : (commune?.src ?? im.src);
          const pages = [...new Map(im.usages.map((u) => [u.route, u])).values()];
          return (
            <li key={im.cle}>
              <img src={miniature} alt="" loading="lazy" width={im.width} height={im.height} style={retiree ? { opacity: 0.3 } : undefined} />
              <div>
                <strong title={im.src}>{im.src.split("/").pop()}</strong>
                <small>
                  {im.width} × {im.height} px · {retiree ? "retirée partout (brouillon)" : commune !== undefined ? "remplacée partout (brouillon)" : "image d’origine"}
                  {im.locales > 0 ? ` · photo propre sur ${im.locales} emplacement${im.locales > 1 ? "s" : ""}` : ""}
                </small>
                <details open={im.locales > 0}>
                  <summary>
                    Sur {pages.length} page{pages.length > 1 ? "s" : ""} ({nb(im)})
                  </summary>
                  <ul>
                    {im.usages.map((u) => (
                      <li key={u.route + u.k}>
                        <Link href={`/admin/editer?page=${encodeURIComponent(u.route)}&element=${u.k}`}>{u.libelle}</Link> <small className={"wpe-etat " + u.etat}>{ETATS[u.etat]}</small>
                      </li>
                    ))}
                  </ul>
                </details>
                <div className="mim-actions">
                  <label className="adm-btn primaire" aria-disabled={occupe !== ""}>
                    {occupe === im.cle ? "Remplacement…" : "Importer une photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={occupe !== ""}
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        e.target.value = "";
                        if (f !== null) envoyer(im, f);
                      }}
                    />
                  </label>
                  <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => choisir(im)}>
                    Choisir dans la médiathèque
                  </button>
                  {commune !== undefined && (
                    <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void retablir(im)}>
                      {retiree ? "Remettre l’image partout" : "Revenir à l’image d’origine"}
                    </button>
                  )}
                  {!retiree && (
                    <button type="button" className="adm-btn danger" disabled={occupe !== ""} onClick={() => void retirerPartout(im)}>
                      Retirer partout
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
