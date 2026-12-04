"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import type { ServiceProduit } from "@/lib/contenu/types";

const VIDE = { id: "", titre: "", texte: "", alt: "" };

export default function GestionServices({ route, csrf, services: depart }: { route: string; csrf: string; services: ServiceProduit[] }) {
  const routeur = useRouter();
  const [services, setServices] = useState(depart);
  const [ouvert, setOuvert] = useState(false);
  const [form, setForm] = useState(VIDE);
  const [fichier, setFichier] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [mediaActuel, setMediaActuel] = useState<string | undefined>();
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [aPublier, setAPublier] = useState(false);

  useEffect(() => () => { if (apercu !== null) URL.revokeObjectURL(apercu); }, [apercu]);

  function choisir(f: File | null) {
    setFichier(f);
    setApercu(f === null ? null : URL.createObjectURL(f));
  }

  function fermer() {
    setOuvert(false);
    setForm(VIDE);
    choisir(null);
    setMediaActuel(undefined);
  }
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      setForm(VIDE);
      setFichier(null);
      setApercu((actuel) => {
        if (actuel !== null) URL.revokeObjectURL(actuel);
        return null;
      });
      setMediaActuel(undefined);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert]);

  function nouveau() {
    setForm(VIDE);
    choisir(null);
    setMediaActuel(undefined);
    setMessage(null);
    setOuvert(true);
  }

  function editer(s: ServiceProduit) {
    setForm({ id: s.id, titre: s.titre, texte: s.texte, alt: s.alt ?? "" });
    setMediaActuel(s.media);
    choisir(null);
    setMessage(null);
    setOuvert(true);
  }

  async function enregistrer(liste: ServiceProduit[], succes: string) {
    setOccupe(true);
    const r = await appelerApi("/admin/api/services", csrf, { route, services: liste });
    setOccupe(false);
    if (!r.ok || !Array.isArray(r.services)) {
      setMessage({ erreur: true, texte: r.message ?? "Enregistrement impossible." });
      return;
    }
    setServices(r.services as ServiceProduit[]);
    setAPublier(true);
    setMessage({ erreur: false, texte: succes });
    fermer();
    routeur.refresh();
  }

  async function soumettre(e: FormEvent) {
    e.preventDefault();
    const titre = form.titre.trim();
    const texte = form.texte.trim();
    if (!titre || !texte) {
      setMessage({ erreur: true, texte: "Indiquez le nom et la description du service." });
      return;
    }
    let media = mediaActuel;
    if (fichier !== null) {
      const envoi = new FormData();
      envoi.set("fichier", fichier);
      setOccupe(true);
      const image = await appelerApi("/admin/api/services", csrf, envoi);
      setOccupe(false);
      if (!image.ok || typeof image.media !== "string") {
        setMessage({ erreur: true, texte: image.message ?? "Image refusée." });
        return;
      }
      media = image.media;
    }
    const service: ServiceProduit = { id: form.id, titre, texte };
    if (media !== undefined) service.media = media;
    if (form.alt.trim() && media !== undefined) service.alt = form.alt.trim();
    const liste = form.id === "" ? [...services, service] : services.map((s) => (s.id === form.id ? service : s));
    await enregistrer(liste, form.id === "" ? "Service ajouté." : "Service modifié.");
  }

  async function supprimer(s: ServiceProduit) {
    if (!(await confirmer(`« ${s.titre} » sera supprimé de la fiche.`, { titre: "Supprimer ce service ?", confirmer: "Supprimer", danger: true }))) return;
    await enregistrer(
      services.filter((x) => x.id !== s.id),
      "Service supprimé.",
    );
  }

  async function publier() {
    if (!(await confirmer("Les services seront visibles sur le site.", { titre: "Publier cette fiche réalisation ?", confirmer: "Publier" }))) return;
    setOccupe(true);
    const r = await appelerApi("/admin/api/publier", csrf, { route });
    setOccupe(false);
    setMessage({
      erreur: !r.ok,
      texte: r.ok ? "Page publiée : les services sont en ligne." : (r.message ?? "Publication impossible."),
    });
    if (r.ok) {
      setAPublier(false);
      routeur.refresh();
    }
  }

  const imageForm = apercu ?? (mediaActuel !== undefined ? `/media/${mediaActuel}-800.webp` : null);

  return (
    <>
      <div className="adm-entete svc-barre">
        <p className="adm-note" style={{ margin: 0 }}>
          <strong>{services.length}</strong> service{services.length > 1 ? "s" : ""}
          {aPublier && <span className="svc-attente">Modifications à publier</span>}
        </p>
        <div className="svc-actions">
          <button type="button" className="adm-btn" disabled={occupe} onClick={() => void publier()}>
            Publier la page
          </button>
          <button type="button" className="adm-btn primaire" disabled={occupe} onClick={nouveau}>
            + Ajouter un service
          </button>
        </div>
      </div>

      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}

      {services.length === 0 ? (
        <div className="svc-vide">
          <strong>Aucun service pour cette fiche</strong>
          <span>Ajoutez le premier : il apparaîtra dans la section « Services » de la page une fois publié.</span>
          <button type="button" className="adm-btn primaire" onClick={nouveau}>
            + Ajouter un service
          </button>
        </div>
      ) : (
        <ul className="svc-grille">
          {services.map((s) => (
            <li key={s.id} className="svc-carte">
              <div className="svc-image">
                {s.media !== undefined ? <img src={`/media/${s.media}-800.webp`} alt={s.alt ?? ""} loading="lazy" /> : <span>Sans image</span>}
              </div>
              <div className="svc-corps">
                <h3>{s.titre}</h3>
                <p>{s.texte}</p>
                <div className="svc-boutons">
                  <button type="button" className="adm-btn" disabled={occupe} onClick={() => editer(s)}>
                    Modifier
                  </button>
                  <button type="button" className="adm-btn danger" disabled={occupe} onClick={() => void supprimer(s)}>
                    Supprimer
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {ouvert && (
        <>
          <div className="svc-voile" onClick={fermer} />
          <form className="svc-tiroir" onSubmit={(e) => void soumettre(e)} aria-label={form.id === "" ? "Ajouter un service" : "Modifier le service"}>
            <header>
              <h2>{form.id === "" ? "Ajouter un service" : "Modifier le service"}</h2>
              <button type="button" className="svc-fermer" onClick={fermer} aria-label="Fermer">
                ×
              </button>
            </header>

            <div className="svc-champs">
              <label className="adm-etiquette" htmlFor="svc-titre">
                Nom du service
              </label>
              <input id="svc-titre" type="text" value={form.titre} maxLength={120} required placeholder="Ex. : Prototypage rapide" onChange={(e) => setForm({ ...form, titre: e.target.value })} />

              <label className="adm-etiquette" htmlFor="svc-texte">
                Description
              </label>
              <textarea id="svc-texte" value={form.texte} maxLength={4000} required rows={5} placeholder="Décrivez le service en quelques phrases…" onChange={(e) => setForm({ ...form, texte: e.target.value })} />
              <p className="adm-compteur">{form.texte.length} / 4000</p>

              <span className="adm-etiquette">Image (facultative)</span>
              <label className={"svc-depot" + (imageForm !== null ? " rempli" : "")}>
                {imageForm !== null ? <img src={imageForm} alt="" /> : <span>Cliquez pour choisir une image<small>JPG, PNG ou WebP · 8 Mo max</small></span>}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => choisir(e.target.files?.[0] ?? null)} />
              </label>
              {imageForm !== null && (
                <p className="svc-image-actions">
                  <span className="adm-note">Cliquez sur l’image pour la remplacer.</span>
                  <button
                    type="button"
                    className="adm-btn danger"
                    onClick={() => {
                      choisir(null);
                      setMediaActuel(undefined);
                    }}
                  >
                    Retirer l’image
                  </button>
                </p>
              )}

              {imageForm !== null && (
                <>
                  <label className="adm-etiquette" htmlFor="svc-alt">
                    Texte alternatif de l’image
                  </label>
                  <input id="svc-alt" type="text" value={form.alt} maxLength={300} placeholder="Décrit l’image pour l’accessibilité et Google" onChange={(e) => setForm({ ...form, alt: e.target.value })} />
                </>
              )}
            </div>

            <footer>
              <button type="button" className="adm-btn" disabled={occupe} onClick={fermer}>
                Annuler
              </button>
              <button type="submit" className="adm-btn primaire" disabled={occupe}>
                {occupe ? "Enregistrement…" : form.id === "" ? "Ajouter le service" : "Enregistrer"}
              </button>
            </footer>
          </form>
        </>
      )}
    </>
  );
}
