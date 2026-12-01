/* Volets « Selon votre domaine » : depuis une page domaine, le lien ouvre la fiche produit
   avec le volet de ce domaine déjà déplié. */
import type { Portee } from "./portee";

const VOLET: Record<string, string> = {
  "domaine-medical": "usage-medical",
  "domaine-aeronautique": "usage-aeronautique",
  "domaine-automobile": "usage-automobile",
  "domaine-automatisation": "usage-automatisation",
  "domaine-machines-outils": "usage-machines",
  "domaine-nautique": "usage-nautique",
  "domaine-electronique": "usage-electronique",
  "domaine-transports": "usage-transports",
};

/** Pages produit qui ont un volet pour ce domaine (identifiant sans le préfixe « usage- »). */
const FICHES: Record<string, string> = {
  "/pages/industrie/claviers/clavier-membrane": "medical aeronautique automobile automatisation machines nautique electronique transports",
  "/pages/industrie/face-avant-plastique": "medical automobile automatisation transports",
  "/pages/industrie/facade-metal": "aeronautique automobile machines nautique transports",
  "/pages/industrie/claviers/clavier-retroeclaire": "aeronautique automatisation nautique transports",
  "/pages/industrie/claviers/clavier-etanche": "medical machines nautique transports",
  "/pages/industrie/claviers/clavier-electroluminescent": "aeronautique",
  "/pages/industrie/claviers/clavier-elastomere": "machines nautique",
  "/pages/industrie/claviers/clavier-coupelles": "automatisation",
  "/pages/industrie/claviers/clavier-capacitif": "medical electronique",
  "/pages/industrie/claviers/clavier-afficheur-7-segments": "automatisation",
  "/pages/industrie/circuit-souple": "medical automobile electronique",
  "/pages/industrie/claviers/clavier-plat": "medical automatisation electronique machines transports",
  "/pages/industrie/claviers/clavier-gaufre": "automatisation machines medical",
  "/pages/industrie/plaque-constructeur": "machines transports automobile aeronautique",
  "/pages/industrie/electronique-imprimee": "electronique medical automobile",
  "/pages/industrie/lexan": "medical automatisation machines nautique",
};

export function initUsages({ signal, plusTard }: Portee): void {
  const chemin = location.pathname.replace(/\/$/, "");
  const voletPage = VOLET[chemin.split("/").pop() ?? ""];
  if (voletPage) {
    const cle = voletPage.replace("usage-", "");
    document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
      let url: URL;
      try {
        url = new URL(a.getAttribute("href") ?? "", location.origin);
      } catch {
        return;
      }
      if (url.origin !== location.origin || url.hash) return;
      const fiche = FICHES[url.pathname.replace(/\/$/, "")];
      if (fiche?.split(" ").includes(cle)) a.hash = voletPage;
    });
  }

  function ouvrir(defiler: boolean) {
    let id = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!id && document.referrer) {
      try {
        const depuis = VOLET[new URL(document.referrer).pathname.split("/").pop() ?? ""];
        if (depuis && document.getElementById(depuis)) id = depuis;
      } catch {
        /* pas d'adresse d'origine */
      }
    }
    const el = document.getElementById(id);
    if (!(el instanceof HTMLDetailsElement)) return;
    el.open = true;
    if (defiler) plusTard(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
  ouvrir(true);
  addEventListener("hashchange", () => ouvrir(true), { signal });
}
