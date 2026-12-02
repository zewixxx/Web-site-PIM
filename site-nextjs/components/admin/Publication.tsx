"use client";
/* Boutons « Publier le site » et « Annuler toutes les modifications » du tableau de bord, et rechargement d'une ancienne version. */
import { useState } from "react";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";

export function BoutonsPublication({ csrf, nombre }: { csrf: string; nombre: number }) {
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);

  async function agir(url: string, confirmation: string, succes: string) {
    if (!(await confirmer(confirmation))) return;
    setOccupe(true);
    const r = await appelerApi(url, csrf, {});
    if (r.ok) {
      setMessage({ erreur: false, texte: succes });
      window.setTimeout(() => window.location.reload(), 700);
    } else {
      setMessage({ erreur: true, texte: r.message ?? "Échec." });
      setOccupe(false);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="adm-btn primaire" disabled={occupe || nombre === 0} onClick={() => agir("/admin/api/publier", "Publier toutes les modifications ? Elles seront visibles par tous les visiteurs.", "Modifications publiées.")}>
          Publier le site
        </button>
        <button type="button" className="adm-btn danger" disabled={occupe || nombre === 0} onClick={() => agir("/admin/api/annuler", "Abandonner toutes les modifications non publiées ? Le brouillon revient à la version publiée.", "Brouillon abandonné.")}>
          Annuler toutes les modifications
        </button>
      </div>
      {message !== null && <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")}>{message.texte}</p>}
    </div>
  );
}

export function Historique({ csrf, versions }: { csrf: string; versions: { nom: string; date: string }[] }) {
  const [message, setMessage] = useState<string | null>(null);

  async function restaurer(nom: string) {
    if (!(await confirmer("Les modifications non publiées actuelles seront remplacées. Rien n’est public tant que vous n’avez pas publié.", { titre: "Restaurer cette version ?", confirmer: "Restaurer", danger: true }))) return;
    const r = await appelerApi("/admin/api/restaurer", csrf, { nom });
    if (r.ok) window.location.reload();
    else setMessage(r.message ?? "Échec.");
  }

  if (versions.length === 0) return <p className="adm-note">Aucune version archivée pour le moment : une version est conservée à chaque publication.</p>;
  return (
    <>
      <ul className="adm-liste">
        {versions.map((v) => (
          <li key={v.nom}>
            <div className="adm-nom">
              <strong>{new Date(v.date).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })}</strong>
              <small>Version publiée avant cette date</small>
            </div>
            <button type="button" className="adm-btn" onClick={() => restaurer(v.nom)}>
              Restaurer cette version
            </button>
          </li>
        ))}
      </ul>
      {message !== null && <p className="adm-alerte">{message}</p>}
    </>
  );
}

