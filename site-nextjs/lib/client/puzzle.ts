import type { Portee } from "./portee";

/* Puzzle anti-robot (fenêtre « Vérifiez pour continuer ») : glisser la pièce à la souris, au doigt, au stylet ou au clavier.
   Les images sont fabriquées par le serveur (route /contact-envoi.php?captcha=1) : il garde la vraie position de la pièce,
   vérifie la position et le geste, puis délivre un laissez-passer à usage unique (`api.pass`).
   Coordonnées échangées avec le serveur : en « unités logiques » de l'image (largeur `defi.largeur`, 640 par défaut). */

export type EtatPuzzle = "chargement" | "pret" | "verif" | "reussi" | "erreur" | "inactif";

export interface Puzzle {
  /** laissez-passer délivré par le serveur après une vérification réussie ("" sinon) */
  pass: string;
  charger(): Promise<void>;
  etat(nom: EtatPuzzle, texte?: string, reessayer?: () => void): void;
  focus(): void;
  badgeApercu(): void;
}

export interface OptionsPuzzle {
  /** appelé quand la pièce est bien placée (le laissez-passer est alors dans `pass`) */
  surReussite?: () => void;
}

/** Défi envoyé par le serveur (noms des champs : ceux de l'échange JSON). */
interface Defi {
  id: string;
  /** largeur et hauteur de l'image, en unités logiques */
  largeur: number;
  hauteur: number;
  /** largeur de la pièce et position verticale de son haut, en unités logiques */
  largeurPiece: number;
  hautPiece: number;
}

/** Point du geste : [temps en ms depuis le début du geste, position de la pièce en unités logiques] */
type PointDuGeste = [number, number];

/* ---------- réglages ---------- */
const LARGEUR_LOGIQUE_PAR_DEFAUT = 640;
/** au-delà, on retire des points au milieu du geste (le début et la fin comptent pour le serveur) */
const POINTS_DU_GESTE_MAX = 500;
/** en dessous de ce déplacement (unités logiques), un relâchement est un simple clic : rien à vérifier */
const DEPLACEMENT_MINIMUM = 2;
/** pas du clavier, en unités logiques : flèche, Maj + flèche, Page préc./suiv. */
const PAS_FLECHE = 2;
const PAS_FLECHE_MAJ = 10;
const PAS_PAGE = 40;
/** durées des animations (ms) : secousse d'un essai raté, retour de la pièce au départ (cf. style.css .pz-rate / .pz-retour) */
const DUREE_SECOUSSE = 520;
const DUREE_RETOUR = 480;

const arrondiDixieme = (v: number): number => Math.round(v * 10) / 10;

function objet(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
}

/** Lit la réponse du serveur : { id, w, h, pw, y, fond, piece } (w/h/pw/y en unités logiques). */
function lireDefi(v: unknown): (Defi & { imageFond: string; imagePiece: string }) | null {
  const { id, w, h, pw, y, fond, piece } = objet(v);
  if (typeof id === "string" && typeof w === "number" && typeof h === "number" && typeof pw === "number" && typeof y === "number" && typeof fond === "string" && typeof piece === "string") {
    return { id, largeur: w, hauteur: h, largeurPiece: pw, hautPiece: y, imageFond: fond, imagePiece: piece };
  }
  return null;
}

function element<T extends Element>(zone: Element, selecteur: string, type: { new (): T }): T | null {
  const el = zone.querySelector(selecteur);
  return el instanceof type ? el : null;
}

export function creerPuzzle(zone: HTMLElement, action: string, portee: Portee, options: OptionsPuzzle = {}): Puzzle | null {
  const { signal } = portee;
  const scene = element(zone, ".pz-scene", HTMLElement);
  const imageFond = element(zone, ".pz-fond", HTMLImageElement);
  const piece = element(zone, ".pz-piece", HTMLImageElement);
  const texteEtat = element(zone, ".pz-texte", HTMLElement);
  const boutonReessayer = element(zone, ".pz-reessayer", HTMLButtonElement);
  const boutonNouvelleImage = element(zone, ".pz-recharger", HTMLButtonElement);
  const piste = element(zone, ".pz-piste", HTMLElement);
  const poignee = element(zone, ".pz-poignee", HTMLElement);
  const remplissage = element(zone, ".pz-remplissage", HTMLElement);
  const message = element(zone, ".pz-msg", HTMLElement);
  const identifiant = element(zone, ".pz-id", HTMLElement);
  const signaler = element(zone, ".pz-signaler", HTMLAnchorElement);
  if (!scene || !imageFond || !piece || !texteEtat || !boutonReessayer || !boutonNouvelleImage || !piste || !poignee || !remplissage || !message) return null;
  const adresseSignalement = signaler?.getAttribute("href") ?? "";

  let defi: Defi | null = null;
  /** position horizontale de la pièce (unités logiques), de 0 à `positionMax` */
  let position = 0;
  let positionMax = 1;
  let geste: PointDuGeste[] = [];
  let debutGeste = 0;
  let glissement: { xDepart: number; positionDepart: number; unitesParPixel: number; pointeur: number } | null = null;
  let dessinPrevu = false;
  /** numéro du chargement en cours : une réponse d'un chargement plus ancien est ignorée */
  let chargementEnCours = 0;
  let siReessayer: (() => void) | null = null;
  let gesteAuClavier = false;

  const etatActuel = (): string | null => zone.getAttribute("data-etat");

  function etat(nom: EtatPuzzle, texte?: string, reessayer?: () => void): void {
    zone.setAttribute("data-etat", nom);
    if (texte && texteEtat) texteEtat.textContent = texte;
    siReessayer = reessayer ?? null;
    if (boutonReessayer) boutonReessayer.hidden = !reessayer;
    const jouable = nom === "pret";
    poignee?.setAttribute("tabindex", jouable ? "0" : "-1");
    poignee?.setAttribute("aria-disabled", jouable ? "false" : "true");
    if (boutonNouvelleImage) boutonNouvelleImage.disabled = !(nom === "pret" || nom === "reussi" || nom === "erreur");
    if (nom === "reussi") options.surReussite?.();
  }
  function afficherMessage(texte: string): void {
    if (!message) return;
    message.textContent = texte;
    message.hidden = !texte;
  }
  function afficherIdentifiant(id: string): void {
    if (identifiant) identifiant.textContent = id;
    /* le signalement d'un problème cite l'identifiant de l'image */
    if (signaler && adresseSignalement) signaler.href = adresseSignalement + (id ? encodeURIComponent(" (" + id + ")") : "");
  }
  const largeurLogique = (): number => defi?.largeur ?? LARGEUR_LOGIQUE_PAR_DEFAUT;
  /** distance (px) que la poignée peut parcourir dans la piste */
  const coursePoignee = (): number => (piste && poignee ? piste.clientWidth - poignee.offsetWidth : 0);

  /* position courante -> pièce + poignée (une fois par image affichée) */
  function dessiner(): void {
    dessinPrevu = false;
    if (!scene || !piste || !poignee || !piece || !remplissage) return;
    const course = coursePoignee();
    const avancement = positionMax > 0 ? position / positionMax : 0;
    piece.style.setProperty("--pz-x", ((position * scene.clientWidth) / largeurLogique()).toFixed(2) + "px");
    poignee.style.setProperty("--pz-h", (avancement * course).toFixed(2) + "px");
    remplissage.style.width = (avancement * course + poignee.offsetWidth / 2).toFixed(1) + "px";
    poignee.setAttribute("aria-valuenow", String(Math.round(avancement * 100)));
  }
  function planifierDessin(): void {
    if (!dessinPrevu) {
      dessinPrevu = true;
      portee.image(dessiner);
    }
  }
  function placerPiece(d: Defi): void {
    if (!piece) return;
    piece.style.width = (d.largeurPiece / d.largeur) * 100 + "%";
    piece.style.top = (d.hautPiece / d.hauteur) * 100 + "%";
  }
  function noterPoint(): void {
    geste.push([arrondiDixieme(performance.now() - debutGeste), arrondiDixieme(position)]);
    if (geste.length > POINTS_DU_GESTE_MAX) geste.splice(1, 2);
  }
  function chargerImage(el: HTMLImageElement, src: string): Promise<void> {
    return new Promise((ok, ko) => {
      el.onload = () => ok();
      el.onerror = () => ko(new Error(""));
      el.src = src;
    });
  }
  function revenirAuDepart(): void {
    zone.classList.add("pz-retour");
    position = 0;
    dessiner();
    portee.plusTard(() => zone.classList.remove("pz-retour", "pz-bouge"), DUREE_RETOUR);
  }

  async function chargerDefi(): Promise<void> {
    const numero = ++chargementEnCours;
    api.pass = "";
    defi = null;
    position = 0;
    afficherMessage("");
    afficherIdentifiant("");
    zone.classList.remove("pz-rate", "pz-bouge", "pz-glisse", "pz-retour");
    etat("chargement", "Chargement du puzzle…");
    try {
      const reponse = await fetch(action + "?captcha=1", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal });
      let brut: unknown = {};
      try {
        brut = await reponse.json();
      } catch {
        brut = {};
      }
      const corps = objet(brut);
      const recu = lireDefi(brut);
      if (!reponse.ok || corps.ok !== true || !recu) throw new Error(typeof corps.message === "string" ? corps.message : "");
      if (!imageFond || !piece) return;
      await Promise.all([chargerImage(imageFond, recu.imageFond), chargerImage(piece, recu.imagePiece)]);
      if (numero !== chargementEnCours || signal.aborted) return;
      defi = { id: recu.id, largeur: recu.largeur, hauteur: recu.hauteur, largeurPiece: recu.largeurPiece, hautPiece: recu.hautPiece };
      positionMax = defi.largeur - defi.largeurPiece;
      imageFond.hidden = false;
      piece.hidden = false;
      placerPiece(defi);
      afficherIdentifiant(defi.id);
      dessiner();
      etat("pret");
    } catch (e) {
      if (numero !== chargementEnCours || signal.aborted) return;
      if (imageFond) imageFond.hidden = true;
      if (piece) piece.hidden = true;
      etat("erreur", (e instanceof Error && e.message) || "Le puzzle n’a pas pu se charger.", () => {
        void api.charger();
      });
    }
  }

  const api: Puzzle = {
    pass: "",
    charger() {
      geste = [];
      gesteAuClavier = false;
      return chargerDefi();
    },
    etat,
    focus() {
      if (etatActuel() === "pret") poignee?.focus();
    },
    badgeApercu() {
      const titre = zone.querySelector(".pz-titre");
      if (!titre || titre.querySelector(".pz-badge")) return;
      const badge = document.createElement("span");
      badge.className = "pz-badge";
      badge.textContent = "Aperçu local";
      badge.title = "Aperçu sur ce poste : les messages sont enregistrés dans data/boite-test, aucun e-mail n’est envoyé.";
      titre.appendChild(badge);
    },
  };

  /** Essai raté : la pièce tremble puis revient au départ (ou une nouvelle image si le serveur le demande). */
  function essaiRate(nouvelleImage: boolean): void {
    zone.classList.add("pz-rate");
    portee.plusTard(() => {
      zone.classList.remove("pz-rate");
      if (nouvelleImage) {
        void api.charger();
        return;
      }
      revenirAuDepart();
      etat("pret");
    }, DUREE_SECOUSSE);
  }

  async function verifier(mode: "pointeur" | "clavier"): Promise<void> {
    if (!defi || etatActuel() !== "pret") return;
    noterPoint();
    etat("verif");
    const donnees = new FormData();
    donnees.append("id", defi.id);
    donnees.append("x", String(arrondiDixieme(position)));
    donnees.append("mode", mode);
    donnees.append("trace", JSON.stringify(geste));
    const numero = chargementEnCours;
    try {
      const reponse = await fetch(action + "?captcha=1", {
        method: "POST",
        body: donnees,
        credentials: "same-origin",
        headers: { "X-Requested-With": "fetch", Accept: "application/json" },
        signal,
      });
      const corps = objet(await reponse.json());
      if (numero !== chargementEnCours || signal.aborted) return;
      if (corps.ok === true && typeof corps.pass === "string" && corps.pass) {
        api.pass = corps.pass;
        afficherMessage("");
        etat("reussi");
        return;
      }
      afficherMessage(typeof corps.message === "string" && corps.message ? corps.message : "Pas tout à fait : réessayez.");
      essaiRate(corps.nouveau === true);
    } catch {
      if (numero !== chargementEnCours || signal.aborted) return;
      afficherMessage("La vérification n’a pas pu aboutir. Vérifiez votre connexion puis réessayez.");
      essaiRate(false);
    }
  }

  /* Glisser : poignée ou pièce, souris / doigt / stylet (Pointer Events) */
  function commencerGlissement(e: PointerEvent): void {
    if (etatActuel() !== "pret" || e.button > 0) return;
    if (!scene || !piste || !poignee) return;
    e.preventDefault();
    const cible = e.currentTarget;
    /* la pièce suit le doigt sur la photo ; la poignée parcourt la piste : pas la même échelle */
    const coursePixels = cible === piece ? (scene.clientWidth * positionMax) / largeurLogique() : coursePoignee();
    glissement = { xDepart: e.clientX, positionDepart: position, unitesParPixel: coursePixels > 0 ? positionMax / coursePixels : 0, pointeur: e.pointerId };
    if (cible instanceof Element) {
      try {
        cible.setPointerCapture(e.pointerId);
      } catch {
        /* capture refusée par le navigateur : le geste continue sans elle */
      }
    }
    if (!geste.length || gesteAuClavier) {
      geste = [];
      debutGeste = performance.now();
      gesteAuClavier = false;
    }
    zone.classList.add("pz-glisse", "pz-bouge");
    afficherMessage("");
    noterPoint();
  }
  function suivreGlissement(e: PointerEvent): void {
    const g = glissement;
    if (!g || e.pointerId !== g.pointeur) return;
    let evenements: PointerEvent[] = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : [];
    if (!evenements.length) evenements = [e];
    evenements.forEach((ev) => {
      position = Math.max(0, Math.min(positionMax, g.positionDepart + (ev.clientX - g.xDepart) * g.unitesParPixel));
      noterPoint();
    });
    planifierDessin();
  }
  function terminerGlissement(e: PointerEvent): void {
    if (!glissement || e.pointerId !== glissement.pointeur) return;
    glissement = null;
    zone.classList.remove("pz-glisse");
    if (e.type === "pointercancel") {
      /* geste interrompu (défilement, appel…) : retour au départ, sans essai perdu */
      revenirAuDepart();
      geste = [];
      return;
    }
    if (position < DEPLACEMENT_MINIMUM) {
      position = 0;
      dessiner();
      zone.classList.remove("pz-bouge");
      geste = [];
      return;
    }
    void verifier("pointeur");
  }
  [poignee, piece].forEach((el) => {
    el.addEventListener("pointerdown", commencerGlissement, { signal });
    el.addEventListener("pointermove", suivreGlissement, { signal });
    el.addEventListener("pointerup", terminerGlissement, { signal });
    el.addEventListener("pointercancel", terminerGlissement, { signal });
    el.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  });

  /* Clavier : flèches (Maj : grand pas), Page préc./suiv., Origine / Fin, Entrée ou Espace pour valider */
  poignee.addEventListener(
    "keydown",
    (e) => {
      if (etatActuel() !== "pret") return;
      const pas = e.shiftKey ? PAS_FLECHE_MAJ : PAS_FLECHE;
      const avant = position;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") position = Math.min(positionMax, position + pas);
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") position = Math.max(0, position - pas);
      else if (e.key === "PageUp") position = Math.min(positionMax, position + PAS_PAGE);
      else if (e.key === "PageDown") position = Math.max(0, position - PAS_PAGE);
      else if (e.key === "Home") position = 0;
      else if (e.key === "End") position = positionMax;
      else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (position > 0) void verifier("clavier");
        return;
      } else return;
      e.preventDefault();
      if (!gesteAuClavier) {
        geste = [];
        debutGeste = performance.now();
        gesteAuClavier = true;
      }
      if (position !== avant) {
        zone.classList.add("pz-bouge");
        noterPoint();
        planifierDessin();
      }
    },
    { signal },
  );
  boutonReessayer.addEventListener("click", () => siReessayer?.(), { signal });
  boutonNouvelleImage.addEventListener(
    "click",
    () => {
      geste = [];
      void api.charger();
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (defi) planifierDessin();
    },
    { signal },
  );
  /* démontage : toute réponse tardive est ignorée */
  signal.addEventListener("abort", () => {
    chargementEnCours++;
  });
  return api;
}
