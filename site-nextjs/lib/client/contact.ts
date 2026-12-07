import type { Portee } from "./portee";
import { creerPuzzle, type Puzzle } from "./puzzle";

/* Formulaire de contact : jeton anti-robot + captcha « puzzle » auto-hébergé + envoi sécurisé (/contact-envoi.php).
   Au clic sur « Envoyer », une fenêtre « Vérifiez pour continuer » s'ouvre (puzzle) ; une fois la pièce bien placée,
   le serveur délivre un laissez-passer à usage unique et le message part tout seul (champ « captcha »). */

/** champs du formulaire envoyés au serveur (le laissez-passer du puzzle est ajouté à part) */
const CHAMPS = ["jeton", "website", "name", "company", "email", "tel", "world", "message"] as const;
/** temps laissé pour voir la coche verte avant de fermer la fenêtre et d'envoyer (ms) */
const DELAI_APRES_REUSSITE = 700;

/** Garde la tabulation dans la fenêtre ouverte (du dernier élément on revient au premier, et inversement). */
function garderLeFocusDans(fenetre: HTMLElement, e: KeyboardEvent): void {
  const focusables = [...fenetre.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]')].filter((el) => !el.hidden && el.offsetParent !== null);
  if (focusables.length === 0) return;
  const premier = focusables[0];
  const dernier = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === premier) {
    e.preventDefault();
    dernier.focus();
  } else if (!e.shiftKey && document.activeElement === dernier) {
    e.preventDefault();
    premier.focus();
  }
}

/* Téléphone obligatoire : même règle que le serveur (telValide dans lib/server/validation.ts).
   France : 10 chiffres commençant par 0 ; international (+ ou 00) : 8 à 15 chiffres. */
export function telValide(brut: string): boolean {
  const numero = brut.trim();
  if (!/^\+?[0-9 .()/-]{8,29}$/.test(numero)) return false;
  /** chiffres seuls du numéro */
  let chiffres = numero.replace(/\D/g, "");
  if (numero.charAt(0) === "+" || chiffres.indexOf("00") === 0) {
    if (chiffres.indexOf("00") === 0) chiffres = chiffres.slice(2);
    return /^[1-9][0-9]{7,14}$/.test(chiffres);
  }
  if (chiffres.charAt(0) === "0") return chiffres.length === 10 && chiffres.charAt(1) !== "0";
  return chiffres.length >= 8 && chiffres.length <= 15;
}

interface Reponse {
  ok: boolean;
  message: string;
  champ: string;
  statut: number;
}

function lireReponse(v: unknown, statut: number): Reponse {
  const corps = typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
  return {
    ok: corps.ok === true,
    message: typeof corps.message === "string" ? corps.message : "",
    champ: typeof corps.champ === "string" ? corps.champ : "",
    statut,
  };
}

export function initContact(portee: Portee): void {
  const { signal } = portee;
  document.querySelectorAll<HTMLFormElement>("form[data-contact]").forEach((form) => {
    const box = form.parentElement;
    /** messages de réussite (ok) et d'erreur (ko) au-dessus du formulaire */
    const ok = box?.querySelector<HTMLElement>(".form-ok") ?? null;
    const ko = box?.querySelector<HTMLElement>(".form-err[role=alert]") ?? null;
    const btn = form.querySelector<HTMLButtonElement>("button[type=submit]");
    const jeton = form.querySelector<HTMLInputElement>("input[name=jeton]");
    const zone = form.querySelector<HTMLElement>("[data-captcha]");
    const fenetre = form.querySelector<HTMLElement>("[data-captcha-fenetre]");
    if (!btn || !jeton) return;
    const action = form.getAttribute("action") ?? "/contact-envoi.php";
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    /** puzzle anti-robot de la fenêtre de vérification */
    const pz: Puzzle | null = zone ? creerPuzzle(zone, action, portee, { surReussite: () => portee.plusTard(envoyerApresVerification, DELAI_APRES_REUSSITE) }) : null;
    let actif = false;
    const telEl = form.elements.namedItem("tel");
    const tel = telEl instanceof HTMLInputElement ? telEl : null;

    function telControle(): void {
      if (!tel) return;
      const numero = tel.value.trim();
      tel.setCustomValidity(
        !numero
          ? "Indiquez votre numéro de téléphone, pour que nous puissions vous rappeler."
          : telValide(numero)
            ? ""
            : "Numéro non valide : par exemple 03 88 58 62 00, ou +33 3 88 58 62 00 depuis l’étranger.",
      );
    }
    if (tel) {
      tel.addEventListener(
        "input",
        () => {
          telControle();
          if (tel.getAttribute("aria-invalid") && tel.validity.valid) tel.removeAttribute("aria-invalid");
        },
        { signal },
      );
      tel.addEventListener(
        "invalid",
        () => {
          telControle();
          tel.setAttribute("aria-invalid", "true");
        },
        { signal },
      );
      telControle();
    }

    /** Message sous le titre du formulaire, sans déplacer la page. */
    function annoncer(texte: string): void {
      if (!ko) return;
      ko.textContent = texte;
      ko.hidden = false;
    }
    function inactif(): void {
      actif = false;
      if (btn) btn.disabled = true;
      annoncer(local ? "Formulaire actif une fois le site en ligne." : "Formulaire momentanément indisponible. Écrivez-nous ou appelez-nous (ci-dessous).");
    }

    /* ---------- fenêtre « Vérifiez pour continuer » ---------- */
    function fenetreOuverte(): boolean {
      return fenetre !== null && !fenetre.hidden;
    }
    function ouvrirVerification(): void {
      if (!fenetre || !pz) return;
      fenetre.hidden = false;
      document.body.classList.add("pz-ouverte");
      void pz.charger().then(() => pz.focus());
      fenetre.querySelector<HTMLElement>(".pz-fermer")?.focus();
    }
    function fermerVerification(): void {
      if (!fenetre || fenetre.hidden) return;
      fenetre.hidden = true;
      document.body.classList.remove("pz-ouverte");
      btn?.focus();
    }
    function envoyerApresVerification(): void {
      if (!fenetreOuverte()) return;
      fermerVerification();
      form.requestSubmit();
    }
    if (fenetre) {
      fenetre.addEventListener(
        "click",
        (e) => {
          if (e.target instanceof Element && e.target.closest("[data-fermer]")) fermerVerification();
        },
        { signal },
      );
      fenetre.addEventListener(
        "keydown",
        (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            fermerVerification();
          } else if (e.key === "Tab") garderLeFocusDans(fenetre, e);
        },
        { signal },
      );
    }
    async function charger(): Promise<void> {
      try {
        const reponse = await fetch(action + "?jeton=1", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal });
        if (!reponse.ok) throw new Error("http");
        let brut: unknown;
        try {
          brut = await reponse.json();
        } catch {
          throw new Error("pas-api");
        }
        const corps = typeof brut === "object" && brut !== null ? (brut as Record<string, unknown>) : {};
        if (typeof corps.jeton !== "string") throw new Error("pas-api");
        if (!jeton) return;
        jeton.value = corps.jeton;
        if (!actif) {
          actif = true;
          if (btn) btn.disabled = false;
          if (pz && corps.apercu === true) pz.badgeApercu();
        }
      } catch (e) {
        if (signal.aborted) return;
        if (jeton) jeton.value = "";
        if ((e instanceof Error && e.message === "pas-api") || local) {
          inactif();
          return;
        }
        if (!actif) annoncer("Le formulaire est momentanément indisponible. Réessayez dans un instant, ou écrivez-nous à info@pim-industrie.fr.");
      }
    }
    function erreur(msg: string, champ?: string): void {
      if (ok) ok.hidden = true;
      if (ko) {
        ko.textContent = msg;
        ko.hidden = false;
        ko.scrollIntoView({ block: "center" });
      }
      form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      const el = champ ? form.elements.namedItem(champ) : null;
      if (el instanceof HTMLElement) {
        el.setAttribute("aria-invalid", "true");
        el.focus();
      }
    }
    void charger();

    form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();
        if (!actif) {
          if (!local) void charger(); /* nouvel essai d'obtenir un jeton */
          erreur(
            local
              ? "Aperçu sans serveur : le formulaire sera actif une fois le site en ligne."
              : "Le formulaire est momentanément indisponible. Écrivez-nous à info@pim-industrie.fr ou appelez le 03 88 58 62 00.",
          );
          return;
        }
        /* pas encore de laissez-passer : on ouvre la vérification ; elle renverra le formulaire une fois réussie */
        if (pz && !pz.pass) {
          ouvrirVerification();
          return;
        }
        btn.disabled = true;
        const envoi = async (): Promise<Reponse> => {
          const donnees = new FormData();
          const source = new FormData(form);
          CHAMPS.forEach((nom) => {
            const valeur = source.get(nom);
            if (valeur !== null) donnees.append(nom, valeur);
          });
          if (pz) donnees.append("captcha", pz.pass);
          const reponse = await fetch(action, {
            method: "POST",
            body: donnees,
            credentials: "same-origin",
            headers: { "X-Requested-With": "fetch", Accept: "application/json" },
            signal,
          });
          return lireReponse(await reponse.json(), reponse.status);
        };
        void (async () => {
          try {
            if (!jeton.value) await charger();
            const resultat = await envoi();
            if (resultat.ok) {
              if (ko) ko.hidden = true;
              if (ok) {
                if (resultat.message) ok.textContent = resultat.message;
                ok.hidden = false;
                ok.scrollIntoView({ block: "center" });
              }
              form.reset();
              telControle();
              form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
              if (pz) pz.pass = ""; /* le laissez-passer a servi : nouvelle vérification au prochain envoi */
              jeton.value = "";
              await charger(); /* jeton à usage unique : on en reprend un */
            } else {
              const champ = resultat.champ === "captcha" ? "" : resultat.champ;
              /* laissez-passer refusé ou déjà utilisé : il faudra refaire la vérification */
              if (pz && resultat.champ === "captcha") pz.pass = "";
              if (resultat.statut === 400 || resultat.statut === 403) {
                /* jeton expiré ou refusé */
                jeton.value = "";
                void charger();
              }
              erreur(resultat.message || "Le message n’a pas pu être envoyé. Réessayez ou écrivez à info@pim-industrie.fr.", champ);
            }
          } catch {
            if (signal.aborted) return;
            erreur("Le message n’a pas pu être envoyé. Vérifiez votre connexion, ou écrivez-nous à info@pim-industrie.fr.");
          }
          if (!signal.aborted) btn.disabled = !actif;
        })();
      },
      { signal },
    );
  });
}
