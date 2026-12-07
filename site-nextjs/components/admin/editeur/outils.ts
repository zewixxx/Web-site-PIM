/* Constantes et aides de l'éditeur, sans état : mesure des éléments de l'aperçu, ordre des blocs, libellés. */
import { resumeBloc, TYPE_PAR_ID } from "@/lib/contenu/blocs";
import type { PorteeImage } from "@/lib/contenu/images";
import type { BlocPerso, ContenuPage } from "@/lib/contenu/types";
import type { Appareil, Rect } from "./types";

export const sansVide = <T extends object>(o: T | undefined): T | undefined => (o !== undefined && Object.keys(o).length > 0 ? o : undefined);
export const ESPACES_BORD = /^([ \t\r\n]*)[\s\S]*?([ \t\r\n]*)$/;
export const LARGEURS: Record<Appareil, string> = { ordinateur: "100%", tablette: "820px", mobile: "390px" };
export const STYLE_CADRE = `
pim-t, pim-b, pim-c { display: contents; }
pim-zone { display: none; }
pim-b[data-pim-masque] { display: none; }
html { scroll-behavior: auto !important; }
[data-pim-glisser] { cursor: move !important; user-select: none; -webkit-user-select: none; touch-action: none; outline: 1px dashed rgba(255,255,255,.7); outline-offset: 4px; }
[data-pim-glisser]:hover { outline: 2px dashed #fff; }
.pb-ban-texte.noir[data-pim-glisser] { outline-color: rgba(0,0,0,.5); }
`;
export const NOMS_COMMUN: Record<string, string> = { entete: "En-tête et menu", pied: "Pied de page" };

export const noeudElement = (cible: EventTarget | null): Element | null => {
  const n = cible as Node | null;
  if (n === null) return null;
  return n.nodeType === 1 ? (n as Element) : n.parentElement;
};

/** « /page/?x=1#ancre » -> « /page » */
export const cheminDe = (href: string): string => href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

/** Rend visible un élément caché dans un volet replié (<details>), un onglet inactif ou une vue masquée de la page affichée. */
export function reveler(el: Element): void {
  for (let n: Element | null = el; n !== null; n = n.parentElement) {
    if (n.tagName === "DETAILS" && !(n as HTMLDetailsElement).open) (n as HTMLDetailsElement).open = true;
    if (n.getAttribute("role") === "tabpanel" && n.id !== "" && !n.classList.contains("on")) {
      const onglet = n.ownerDocument.querySelector<HTMLElement>(`[role="tab"][aria-controls="${CSS.escape(n.id)}"]`);
      onglet?.click();
    }
    /* bloc caché qui s’ouvre par un bouton de la page (vues du parc machines : data-parc) */
    if ((n as HTMLElement).hidden && n.id !== "") n.ownerDocument.querySelector<HTMLElement>(`[data-parc="${CSS.escape(n.id)}"], [aria-controls="${CSS.escape(n.id)}"]`)?.click();
  }
}

export function rectDe(r: DOMRect): Rect | null {
  return r.width === 0 && r.height === 0 ? null : { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
}

export function rectChamp(el: Element): Rect | null {
  if (el.tagName === "IMG" || el.tagName === "A") return rectDe(el.getBoundingClientRect());
  const plage = el.ownerDocument.createRange();
  plage.selectNodeContents(el);
  return rectDe(plage.getBoundingClientRect());
}

/** Zone occupée par un bloc : l'union de ses éléments enfants (<pim-b> n'a pas de boîte propre). */
export function rectBloc(el: Element): Rect | null {
  let haut = Infinity;
  let gauche = Infinity;
  let bas = -Infinity;
  let droite = -Infinity;
  for (const enfant of Array.from(el.children)) {
    const r = enfant.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    haut = Math.min(haut, r.top);
    gauche = Math.min(gauche, r.left);
    bas = Math.max(bas, r.bottom);
    droite = Math.max(droite, r.right);
  }
  return haut === Infinity ? null : { x: Math.round(gauche), y: Math.round(haut), w: Math.round(droite - gauche), h: Math.round(bas - haut) };
}

/** Ordre des blocs déplaçables : celui enregistré, complété par les blocs qui n'y figurent pas (nouveaux blocs ajoutés en fin). */
export function ordreDe(c: ContenuPage, idsCodes: string[]): string[] {
  const base = [...idsCodes, ...(c.ajouts ?? []).map((b) => b.id)];
  const enregistre = (c.blocs?.ordre ?? []).filter((id) => base.includes(id));
  return [...enregistre, ...base.filter((id) => !enregistre.includes(id))];
}

export const libelleAjout = (b: BlocPerso): string => {
  const t = TYPE_PAR_ID.get(b.type);
  const resume = resumeBloc(b.type, b.donnees);
  return t === undefined ? resume : resume === t.nom ? t.nom : `${t.nom} · ${resume}`;
};

export const LIBELLE_ETAT: Record<PorteeImage, string> = {
  retiree: "retirée de cette page",
  "retiree-partout": "retirée partout",
  page: "sa propre photo",
  partout: "photo commune",
  origine: "photo d’origine",
};
