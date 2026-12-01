import type { Portee } from "./portee";

/* Puzzle anti-robot : glisser (souris, doigt, stylet) ou clavier ; images fabriquées par le serveur
   (route /contact-envoi.php?captcha=1). Le serveur garde la position de la pièce, vérifie la position
   et le geste, puis délivre un laissez-passer à usage unique. */

export type EtatPuzzle = "chargement" | "pret" | "verif" | "reussi" | "erreur" | "inactif";

export interface Puzzle {
  pass: string;
  charger(): Promise<void>;
  etat(nom: EtatPuzzle, txt?: string, fnReessayer?: () => void): void;
  focus(): void;
  badgeApercu(): void;
}

interface Defi {
  id: string;
  w: number;
  h: number;
  pw: number;
  y: number;
}

interface DefiServeur extends Defi {
  fond: string;
  piece: string;
}

type Point = [number, number];

function objet(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
}

function lireDefi(v: unknown): DefiServeur | null {
  const d = objet(v);
  const { id, w, h, pw, y, fond, piece } = d;
  if (
    typeof id === "string" &&
    typeof w === "number" &&
    typeof h === "number" &&
    typeof pw === "number" &&
    typeof y === "number" &&
    typeof fond === "string" &&
    typeof piece === "string"
  ) {
    return { id, w, h, pw, y, fond, piece };
  }
  return null;
}

function requis<T extends Element>(zone: Element, sel: string, type: { new (): T }): T | null {
  const el = zone.querySelector(sel);
  return el instanceof type ? el : null;
}

export function creerPuzzle(zone: HTMLElement, action: string, portee: Portee): Puzzle | null {
  const { signal } = portee;
  const scene = requis(zone, ".pz-scene", HTMLElement);
  const fond = requis(zone, ".pz-fond", HTMLImageElement);
  const piece = requis(zone, ".pz-piece", HTMLImageElement);
  const texte = requis(zone, ".pz-texte", HTMLElement);
  const reessayer = requis(zone, ".pz-reessayer", HTMLButtonElement);
  const recharger = requis(zone, ".pz-recharger", HTMLButtonElement);
  const piste = requis(zone, ".pz-piste", HTMLElement);
  const poignee = requis(zone, ".pz-poignee", HTMLElement);
  const remplissage = requis(zone, ".pz-remplissage", HTMLElement);
  const msg = requis(zone, ".pz-msg", HTMLElement);
  if (!scene || !fond || !piece || !texte || !reessayer || !recharger || !piste || !poignee || !remplissage || !msg) return null;

  let defi: Defi | null = null;
  let pos = 0;
  let max = 1;
  let trace: Point[] = [];
  let t0 = 0;
  let glisse: { x: number; depart: number; ratio: number; id: number } | null = null;
  let rafPrevu = false;
  let generation = 0;
  let rappel: (() => void) | null = null;
  let modeClavier = false;

  function etat(nom: EtatPuzzle, txt?: string, fnReessayer?: () => void): void {
    zone.setAttribute("data-etat", nom);
    if (txt && texte) texte.textContent = txt;
    rappel = fnReessayer ?? null;
    if (reessayer) reessayer.hidden = !fnReessayer;
    const jouable = nom === "pret";
    poignee?.setAttribute("tabindex", jouable ? "0" : "-1");
    poignee?.setAttribute("aria-disabled", jouable ? "false" : "true");
    if (recharger) recharger.disabled = !(nom === "pret" || nom === "reussi" || nom === "erreur");
  }
  function info(t: string): void {
    if (!msg) return;
    msg.textContent = t;
    msg.hidden = !t;
  }
  function defiW(): number {
    return defi ? defi.w : 640;
  }
  /* position courante → pièce + poignée (une fois par image affichée) */
  function dessiner(): void {
    rafPrevu = false;
    if (!scene || !piste || !poignee || !piece || !remplissage) return;
    const largeur = scene.clientWidth;
    const course = piste.clientWidth - poignee.offsetWidth - 6;
    const r = max > 0 ? pos / max : 0;
    piece.style.setProperty("--pz-x", ((pos * largeur) / defiW()).toFixed(2) + "px");
    poignee.style.setProperty("--pz-h", (r * course).toFixed(2) + "px");
    remplissage.style.width = (r * course + poignee.offsetWidth / 2 + 3).toFixed(1) + "px";
    poignee.setAttribute("aria-valuenow", String(Math.round(r * 100)));
  }
  function planifier(): void {
    if (!rafPrevu) {
      rafPrevu = true;
      portee.image(dessiner);
    }
  }
  function placerPiece(d: Defi): void {
    if (!piece) return;
    piece.style.width = (d.pw / d.w) * 100 + "%";
    piece.style.top = (d.y / d.h) * 100 + "%";
  }
  function noter(): void {
    const t = Math.round((performance.now() - t0) * 10) / 10;
    trace.push([t, Math.round(pos * 10) / 10]);
    if (trace.length > 500) trace.splice(1, 2); /* garde le début et la fin */
  }
  function chargerImage(el: HTMLImageElement, src: string): Promise<void> {
    return new Promise((ok, ko) => {
      el.onload = () => ok();
      el.onerror = () => ko(new Error(""));
      el.src = src;
    });
  }

  async function chargerBase(): Promise<void> {
    const g = ++generation;
    api.pass = "";
    defi = null;
    pos = 0;
    info("");
    zone.classList.remove("pz-rate", "pz-bouge", "pz-glisse", "pz-retour");
    etat("chargement", "Chargement du puzzle…");
    try {
      const r = await fetch(action + "?captcha=1", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal });
      let brut: unknown = {};
      try {
        brut = await r.json();
      } catch {
        brut = {};
      }
      const o = objet(brut);
      const d = lireDefi(brut);
      if (!r.ok || o.ok !== true || !d) throw new Error(typeof o.message === "string" ? o.message : "");
      if (!fond || !piece) return;
      await Promise.all([chargerImage(fond, d.fond), chargerImage(piece, d.piece)]);
      if (g !== generation || signal.aborted) return;
      defi = { id: d.id, w: d.w, h: d.h, pw: d.pw, y: d.y };
      max = d.w - d.pw;
      fond.hidden = false;
      piece.hidden = false;
      placerPiece(defi);
      dessiner();
      etat("pret");
    } catch (e) {
      if (g !== generation || signal.aborted) return;
      if (fond) fond.hidden = true;
      if (piece) piece.hidden = true;
      etat("erreur", (e instanceof Error && e.message) || "Le puzzle n’a pas pu se charger.", () => {
        void api.charger();
      });
    }
  }

  const api: Puzzle = {
    pass: "",
    charger() {
      trace = [];
      modeClavier = false;
      return chargerBase();
    },
    etat,
    focus() {
      if (zone.getAttribute("data-etat") === "pret") poignee?.focus();
      zone.scrollIntoView({ block: "center" });
    },
    badgeApercu() {
      const titre = zone.querySelector(".pz-titre");
      if (!titre || titre.querySelector(".pz-badge")) return;
      const b = document.createElement("span");
      b.className = "pz-badge";
      b.textContent = "Aperçu local";
      b.title = "Aperçu sur ce poste : les messages sont enregistrés dans data/boite-test, aucun e-mail n’est envoyé.";
      titre.appendChild(b);
    },
  };

  function echec(nouveau: boolean): void {
    zone.classList.add("pz-rate");
    portee.plusTard(() => {
      zone.classList.remove("pz-rate");
      if (nouveau) {
        void api.charger();
        return;
      }
      zone.classList.add("pz-retour");
      pos = 0;
      dessiner();
      portee.plusTard(() => zone.classList.remove("pz-retour", "pz-bouge"), 480);
      etat("pret");
    }, 520);
  }

  async function verifier(mode: "pointeur" | "clavier"): Promise<void> {
    if (!defi || zone.getAttribute("data-etat") !== "pret") return;
    noter();
    etat("verif");
    const d = new FormData();
    d.append("id", defi.id);
    d.append("x", String(Math.round(pos * 10) / 10));
    d.append("mode", mode);
    d.append("trace", JSON.stringify(trace));
    const g = generation;
    try {
      const r = await fetch(action + "?captcha=1", {
        method: "POST",
        body: d,
        credentials: "same-origin",
        headers: { "X-Requested-With": "fetch", Accept: "application/json" },
        signal,
      });
      const rep = objet(await r.json());
      if (g !== generation || signal.aborted) return;
      if (rep.ok === true && typeof rep.pass === "string" && rep.pass) {
        api.pass = rep.pass;
        info("");
        etat("reussi");
        return;
      }
      info(typeof rep.message === "string" && rep.message ? rep.message : "Pas tout à fait : réessayez.");
      echec(rep.nouveau === true);
    } catch {
      if (g !== generation || signal.aborted) return;
      info("La vérification n’a pas pu aboutir. Vérifiez votre connexion puis réessayez.");
      echec(false);
    }
  }

  /* Glisser : poignée ou pièce, souris / doigt / stylet (Pointer Events) */
  function debut(e: PointerEvent): void {
    if (zone.getAttribute("data-etat") !== "pret" || e.button > 0) return;
    if (!scene || !piste || !poignee) return;
    e.preventDefault();
    const cible = e.currentTarget;
    const surPiece = cible === piece;
    const course = surPiece ? (scene.clientWidth * max) / defiW() : piste.clientWidth - poignee.offsetWidth - 6;
    glisse = { x: e.clientX, depart: pos, ratio: course > 0 ? max / course : 0, id: e.pointerId };
    if (cible instanceof Element) {
      try {
        cible.setPointerCapture(e.pointerId);
      } catch {
        /* capture refusée par le navigateur : le geste continue sans elle */
      }
    }
    if (!trace.length || modeClavier) {
      trace = [];
      t0 = performance.now();
      modeClavier = false;
    }
    zone.classList.add("pz-glisse", "pz-bouge");
    info("");
    noter();
  }
  function mouvement(e: PointerEvent): void {
    const gl = glisse;
    if (!gl || e.pointerId !== gl.id) return;
    let evts: PointerEvent[] = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : [];
    if (!evts.length) evts = [e];
    evts.forEach((ev) => {
      pos = Math.max(0, Math.min(max, gl.depart + (ev.clientX - gl.x) * gl.ratio));
      noter();
    });
    planifier();
  }
  function fin(e: PointerEvent): void {
    if (!glisse || e.pointerId !== glisse.id) return;
    glisse = null;
    zone.classList.remove("pz-glisse");
    if (e.type === "pointercancel") {
      /* geste interrompu (défilement, appel…) : retour au départ, sans essai perdu */
      zone.classList.add("pz-retour");
      pos = 0;
      dessiner();
      trace = [];
      portee.plusTard(() => zone.classList.remove("pz-retour", "pz-bouge"), 480);
      return;
    }
    if (pos < 2) {
      /* simple clic : rien à vérifier */
      pos = 0;
      dessiner();
      zone.classList.remove("pz-bouge");
      trace = [];
      return;
    }
    void verifier("pointeur");
  }
  [poignee, piece].forEach((el) => {
    el.addEventListener("pointerdown", debut, { signal });
    el.addEventListener("pointermove", mouvement, { signal });
    el.addEventListener("pointerup", fin, { signal });
    el.addEventListener("pointercancel", fin, { signal });
    el.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  });
  /* Clavier : flèches (Maj : pas de 10), Origine / Fin, Entrée ou Espace pour valider */
  poignee.addEventListener(
    "keydown",
    (e) => {
      if (zone.getAttribute("data-etat") !== "pret") return;
      const pas = e.shiftKey ? 10 : 2;
      const avant = pos;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") pos = Math.min(max, pos + pas);
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") pos = Math.max(0, pos - pas);
      else if (e.key === "PageUp") pos = Math.min(max, pos + 40);
      else if (e.key === "PageDown") pos = Math.max(0, pos - 40);
      else if (e.key === "Home") pos = 0;
      else if (e.key === "End") pos = max;
      else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (pos > 0) void verifier("clavier");
        return;
      } else return;
      e.preventDefault();
      if (!modeClavier) {
        trace = [];
        t0 = performance.now();
        modeClavier = true;
      }
      if (pos !== avant) {
        zone.classList.add("pz-bouge");
        noter();
        planifier();
      }
    },
    { signal },
  );
  reessayer.addEventListener("click", () => rappel?.(), { signal });
  recharger.addEventListener(
    "click",
    () => {
      trace = [];
      void api.charger();
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (defi) planifier();
    },
    { signal },
  );
  /* démontage : toute réponse tardive est ignorée */
  signal.addEventListener("abort", () => {
    generation++;
  });
  return api;
}
