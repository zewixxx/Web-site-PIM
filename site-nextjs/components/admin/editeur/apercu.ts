/* Travail sur le document de l'aperçu (iframe), sans React : écouteurs d'événements, report de l'état édité,
   cadres de survol et de sélection. */
import type { RefObject } from "react";
import { cleImage, imageEffective, styleCadre } from "@/lib/contenu/images";
import { lienValide } from "@/lib/contenu/liens";
import type { BlocPerso, ChampLien, PageManifeste } from "@/lib/contenu/types";
import { ESPACES_BORD, NOMS_COMMUN, noeudElement, rectBloc, rectChamp } from "./outils";
import type { EtatPage, Rect, RefActions, Repere, Selection, Surcouche } from "./types";

type Elements = (balise: string, cle: string, valeur: string) => Element[];

/** Branche les gestionnaires de l'éditeur sur le document de l'aperçu (survol, glisser un texte, clics, raccourcis). */
export function ecouterCadre(
  d: Document,
  { pointeur, actions, reperer, raccourci }: { pointeur: RefObject<{ cible: EventTarget | null; sortie: number }>; actions: RefActions; reperer: (cible: EventTarget | null) => Repere; raccourci: (e: KeyboardEvent) => void },
): void {
  d.addEventListener("mousemove", (e) => {
    window.clearTimeout(pointeur.current.sortie);
    pointeur.current.cible = e.target;
  });
  d.documentElement.addEventListener("mouseleave", () => {
    pointeur.current.sortie = window.setTimeout(() => (pointeur.current.cible = null), 350);
  });
  d.addEventListener("submit", (e) => e.preventDefault(), true);

  /* texte posé sur une image : on le déplace en le faisant glisser */
  d.addEventListener(
    "pointerdown",
    (e) => {
      const texte = noeudElement(e.target)?.closest<HTMLElement>("[data-pim-glisser]");
      const hote = texte?.closest<HTMLElement>("pim-b");
      const zone = texte?.parentElement;
      if (texte === null || texte === undefined || hote === null || hote === undefined || zone === null || zone === undefined || e.button !== 0) return;
      e.preventDefault();
      actions.current.selectionner({ type: "bloc", id: hote.dataset.pimId ?? "" });
      texte.setPointerCapture(e.pointerId);
      const cadreRect = zone.getBoundingClientRect();
      const boite = texte.getBoundingClientRect();
      const dx = e.clientX - boite.left;
      const dy = e.clientY - boite.top;
      let position: { x: number; y: number } | null = null;
      const deplacer = (ev: PointerEvent) => {
        const largeurLibre = cadreRect.width - boite.width;
        const hauteurLibre = cadreRect.height - boite.height;
        const x = largeurLibre > 0 ? Math.min(100, Math.max(0, ((ev.clientX - dx - cadreRect.left) / largeurLibre) * 100)) : 50;
        const y = hauteurLibre > 0 ? Math.min(100, Math.max(0, ((ev.clientY - dy - cadreRect.top) / hauteurLibre) * 100)) : 50;
        texte.style.left = `${x}%`;
        texte.style.top = `${y}%`;
        texte.style.transform = `translate(-${x}%, -${y}%)`;
        position = { x: Math.round(x), y: Math.round(y) };
      };
      const fin = () => {
        texte.removeEventListener("pointermove", deplacer);
        texte.removeEventListener("pointerup", fin);
        texte.removeEventListener("pointercancel", fin);
        if (position !== null) actions.current.positionTexte(hote.dataset.pimId ?? "", position.x, position.y);
      };
      texte.addEventListener("pointermove", deplacer);
      texte.addEventListener("pointerup", fin);
      texte.addEventListener("pointercancel", fin);
    },
    true,
  );

  d.addEventListener(
    "click",
    (e) => {
      /* clics simulés par l’éditeur lui-même (ouverture d’un onglet ou d’une vue pour montrer un élément) : laissés à la page */
      if (!e.isTrusted) return;
      const el = noeudElement(e.target);
      const lienPage = el?.closest<HTMLAnchorElement>("a[href]");
      const href = lienPage?.getAttribute("href") ?? "";
      /* Ctrl/⌘ + clic sur un lien : ouvre la page de destination dans l'éditeur */
      if ((e.ctrlKey || e.metaKey) && href.startsWith("/")) {
        e.preventDefault();
        e.stopPropagation();
        actions.current.ouvrir(href);
        return;
      }
      /* Commandes de la page (onglets, volets dépliants, boutons) : elles continuent de fonctionner, pour atteindre
         le contenu qu'elles cachent ; un lien vers une ancre de la même page aussi. Seuls les liens vers d'autres pages
         et les envois de formulaire sont bloqués (on reste dans l'éditeur). */
      const commande = el?.closest('summary, [role="tab"], button:not([type="submit"]), label, a[href^="#"]') ?? null;
      const versAutrePage = href !== "" && !href.startsWith("#");
      const bloquer = () => {
        if (commande === null || versAutrePage) e.preventDefault();
        if (commande === null) e.stopPropagation();
      };
      const rep = reperer(e.target);
      if (rep?.kind === "commun") {
        e.preventDefault();
        e.stopPropagation();
        actions.current.selectionner({ type: "commun", zone: rep.zone, href: href !== "" ? href : undefined });
        return;
      }
      if (rep !== null && (rep.kind === "texte" || rep.kind === "image")) {
        bloquer();
        actions.current.selectionner({ type: rep.kind, k: rep.k, lien: rep.lien });
        return;
      }
      if (rep !== null && rep.kind === "lien") {
        bloquer();
        actions.current.selectionner({ type: "lien", k: rep.k });
        return;
      }
      if (versAutrePage || (commande === null && el?.closest("button[type=submit], input[type=submit]") != null)) e.preventDefault();
      actions.current.selectionner(rep !== null && rep.kind === "bloc" ? { type: "bloc", id: rep.id } : null);
    },
    true,
  );
  d.addEventListener("keydown", raccourci);
}

/** Reporte l'état édité sur la page affichée : textes, images, liens, ordre et visibilité des blocs. */
export function appliquerEtatAuCadre(
  d: Document,
  {
    contenu,
    page,
    elements,
    champsLien,
    appliques,
    touchees,
    modifieesAuChargement,
    idsCodes,
    ajouts,
    ordre,
  }: {
    contenu: EtatPage;
    page: PageManifeste;
    elements: Elements;
    champsLien: Map<string, ChampLien>;
    appliques: RefObject<{ textes: Set<string>; images: Set<string>; liens: Set<string> }>;
    touchees: RefObject<WeakSet<Element>>;
    modifieesAuChargement: RefObject<Set<string>>;
    idsCodes: string[];
    ajouts: BlocPerso[];
    ordre: string[];
  },
): void {
  const textes = contenu.textes ?? {};
  const textesCaches = new Set(contenu.textesMasques ?? []);
  for (const champ of page.textes) {
    const [, avant = "", apres = ""] = ESPACES_BORD.exec(champ.defaut) ?? [];
    const voulu = textes[champ.k] === undefined ? champ.defaut : avant + textes[champ.k] + apres;
    for (const el of elements("pim-t", "pimK", champ.k)) {
      if (textesCaches.has(champ.k)) {
        el.setAttribute("data-pim-retiree", "1");
        (el as HTMLElement).style.setProperty("display", "none", "important");
        continue;
      }
      el.removeAttribute("data-pim-retiree");
      (el as HTMLElement).style.removeProperty("display");
      if (el.children.length === 0 && el.textContent !== voulu) el.textContent = voulu;
    }
  }
  appliques.current.textes = new Set(Object.keys(textes));

  /* images : réglage de la page, sinon photo commune à toutes les pages, sinon photo d'origine */
  const images = contenu.images ?? {};
  const communes = contenu._partagees ?? {};
  for (const champ of page.images) {
    const { modif } = imageEffective(images[champ.k], communes[cleImage(champ)]);
    for (const el of elements("img", "pimK", champ.k) as HTMLImageElement[]) {
      if (modif?.masquee === true) {
        el.style.setProperty("display", "none", "important");
        el.setAttribute("data-pim-retiree", "1");
        continue;
      }
      el.style.removeProperty("display");
      el.removeAttribute("data-pim-retiree");
      const voulue = modif?.media !== undefined ? `/media/${modif.media}.webp` : modif?.src !== undefined ? modif.src : null;
      if (voulue !== null) {
        if (el.getAttribute("src") !== voulue) {
          el.removeAttribute("srcset");
          el.src = voulue;
        }
        const cadre = styleCadre(champ.width, champ.height, el.className, champ.src);
        if (cadre.aspectRatio !== undefined && el.style.aspectRatio === "") {
          el.style.aspectRatio = cadre.aspectRatio;
          el.style.objectFit = cadre.objectFit ?? "cover";
        }
        touchees.current.add(el);
      } else if ((touchees.current.has(el) || modifieesAuChargement.current.has(champ.k)) && el.getAttribute("src") !== champ.src) {
        el.removeAttribute("srcset");
        el.src = champ.src;
      }
      const alt = modif?.alt ?? champ.alt;
      if (el.alt !== alt) el.alt = alt;
    }
  }

  for (const el of d.querySelectorAll<HTMLElement>("[data-pim-repli]")) {
    el.hidden = false;
    el.removeAttribute("data-pim-repli");
  }
  for (const el of d.querySelectorAll<HTMLElement>("main .person, main .quote-card")) {
    const gardeUneImage = el.querySelector("img:not([data-pim-retiree='1'])") !== null;
    const gardeUnTexte = [...el.querySelectorAll("pim-t:not([data-pim-retiree='1'])")].some((t) => (t.textContent ?? "").trim() !== "");
    const avaitUnChamp = el.querySelector("pim-t, img") !== null;
    if (avaitUnChamp && !gardeUneImage && !gardeUnTexte) {
      el.hidden = true;
      el.setAttribute("data-pim-repli", "1");
    }
  }

  const liens = contenu.liens ?? {};
  for (const k of new Set([...Object.keys(liens), ...appliques.current.liens])) {
    const champ = champsLien.get(k);
    if (champ === undefined) continue;
    const voulu = liens[k]?.href ?? champ.defaut;
    for (const el of elements("a", "pimL", k)) if (lienValide(voulu) !== "" && el.getAttribute("href") !== voulu) el.setAttribute("href", voulu);
  }
  appliques.current.liens = new Set(Object.keys(liens));

  const tousIds = [...idsCodes, ...ajouts.map((b) => b.id)];
  const visibles: (Element | undefined)[] = tousIds.map((id) => elements("pim-b", "pimId", id)[0]);
  const placeEnOrdre: (Element | undefined)[] = ordre.map((id) => elements("pim-b", "pimId", id)[0]);
  if (!visibles.includes(undefined) && !placeEnOrdre.includes(undefined) && visibles.length > 0) {
    const places = Array.from(d.querySelectorAll("pim-b")).filter((el) => visibles.includes(el));
    if (places.map((el) => (el as HTMLElement).dataset.pimId).join() !== ordre.join()) {
      const reperes = places.map((p) => {
        const m = d.createComment("");
        p.before(m);
        return m;
      });
      placeEnOrdre.forEach((el, i) => el !== undefined && reperes[i].after(el));
      reperes.forEach((m) => m.remove());
    }
  }
  const blocsMasques = new Set(contenu.blocs?.masques ?? []);
  for (const id of [...page.blocs.filter((b) => !b.fixe).map((b) => b.id), ...ajouts.map((b) => b.id)]) {
    for (const el of elements("pim-b", "pimId", id)) {
      if (blocsMasques.has(id)) el.setAttribute("data-pim-masque", "1");
      else el.removeAttribute("data-pim-masque");
    }
  }
  for (const b of page.blocs) {
    const hote = elements("pim-b", "pimId", b.id)[0];
    const section = hote?.querySelector(":scope > section");
    if (section === null || section === undefined) continue;
    section.classList.remove("pim-al-centre", "pim-al-droite");
    const align = contenu.blocs?.align?.[b.id];
    if (align === "centre" || align === "droite") section.classList.add("pim-al-" + align);
  }
}

/** Cadres de survol, de sélection et du bloc concerné, pour l'élément sous le pointeur et la sélection. */
export function calculerSurcouche(rep: Repere, sel: Selection, elements: Elements, cible: EventTarget | null): Surcouche {
  let survol: Surcouche["survol"] = null;
  if (rep !== null && rep.kind !== "bloc" && rep.kind !== "commun") {
    const r = rectChamp(rep.el);
    const dejaChoisi = sel !== null && sel.type === rep.kind && (sel.type === "lien" || sel.type === "texte" || sel.type === "image") && sel.k === (rep as { k: string }).k;
    if (r !== null && !dejaChoisi) survol = { ...r, nom: rep.kind === "image" ? "Image" : rep.kind === "lien" ? "Lien" : "Texte" };
  } else if (rep?.kind === "commun") {
    const r = rectChamp(noeudElement(cible) as Element);
    if (r !== null) survol = { ...r, nom: NOMS_COMMUN[rep.zone] ?? "Commun à toutes les pages" };
  }

  let selectionRect: Rect | null = null;
  let blocEl: Element | null = null;
  if (sel !== null && sel.type !== "commun") {
    const el = sel.type === "bloc" ? elements("pim-b", "pimId", sel.id)[0] : sel.type === "image" ? elements("img", "pimK", sel.k)[0] : sel.type === "lien" ? elements("a", "pimL", sel.k)[0] : elements("pim-t", "pimK", sel.k)[0];
    if (el !== undefined) {
      selectionRect = sel.type === "bloc" ? rectBloc(el) : rectChamp(el);
      if (sel.type === "bloc") blocEl = el;
      else blocEl = el.closest("pim-b");
    }
  }
  const survolBloc = rep === null || rep.kind === "commun" ? null : rep.kind === "bloc" ? rep.el : rep.el.closest("pim-b");
  const pour = survolBloc ?? blocEl;
  const blocRect = pour !== null && pour !== undefined ? rectBloc(pour) : null;
  const blocId = (pour as HTMLElement | null)?.dataset.pimId;

  return { survol, selection: selectionRect, bloc: blocRect !== null && blocId !== undefined ? { ...blocRect, id: blocId } : null };
}
