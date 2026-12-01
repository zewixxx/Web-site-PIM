import type { Portee } from "./portee";
import { creerPuzzle, type Puzzle } from "./puzzle";

/* Formulaire de contact : jeton anti-robot + captcha « puzzle » auto-hébergé + envoi sécurisé (/contact-envoi.php).
   Le serveur fabrique l'image et garde la position de la pièce ; il vérifie la position et le geste,
   puis délivre un laissez-passer à usage unique, envoyé avec le message (champ « captcha »). */

const CHAMPS = ["jeton", "website", "name", "company", "email", "tel", "world", "message"] as const;

/* Téléphone obligatoire : même règle que le serveur (telValide dans lib/server/validation.ts).
   France : 10 chiffres commençant par 0 ; international (+ ou 00) : 8 à 15 chiffres. */
export function telValide(brut: string): boolean {
  const v = brut.trim();
  if (!/^\+?[0-9 .()/-]{8,29}$/.test(v)) return false;
  let ch = v.replace(/\D/g, "");
  if (v.charAt(0) === "+" || ch.indexOf("00") === 0) {
    if (ch.indexOf("00") === 0) ch = ch.slice(2);
    return /^[1-9][0-9]{7,14}$/.test(ch);
  }
  if (ch.charAt(0) === "0") return ch.length === 10 && ch.charAt(1) !== "0";
  return ch.length >= 8 && ch.length <= 15;
}

interface Reponse {
  ok: boolean;
  message: string;
  champ: string;
  statut: number;
}

function lireReponse(v: unknown, statut: number): Reponse {
  const o = typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
  return {
    ok: o.ok === true,
    message: typeof o.message === "string" ? o.message : "",
    champ: typeof o.champ === "string" ? o.champ : "",
    statut,
  };
}

export function initContact(portee: Portee): void {
  const { signal } = portee;
  document.querySelectorAll<HTMLFormElement>("form[data-contact]").forEach((form) => {
    const box = form.parentElement;
    const ok = box?.querySelector<HTMLElement>(".form-ok") ?? null;
    const ko = box?.querySelector<HTMLElement>(".form-err[role=alert]") ?? null;
    const btn = form.querySelector<HTMLButtonElement>("button[type=submit]");
    const jeton = form.querySelector<HTMLInputElement>("input[name=jeton]");
    const zone = form.querySelector<HTMLElement>("[data-captcha]");
    if (!btn || !jeton) return;
    const action = form.getAttribute("action") ?? "/contact-envoi.php";
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const pz: Puzzle | null = zone ? creerPuzzle(zone, action, portee) : null;
    let actif = false;
    const telEl = form.elements.namedItem("tel");
    const tel = telEl instanceof HTMLInputElement ? telEl : null;

    function telControle(): void {
      if (!tel) return;
      const v = tel.value.trim();
      tel.setCustomValidity(
        !v
          ? "Indiquez votre numéro de téléphone, pour que nous puissions vous rappeler."
          : telValide(v)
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

    function inactif(): void {
      actif = false;
      if (btn) btn.disabled = true;
      if (pz) pz.etat("inactif", local ? "Formulaire actif une fois le site en ligne." : "Formulaire momentanément indisponible. Écrivez-nous ou appelez-nous (ci-dessous).");
    }
    async function charger(): Promise<void> {
      try {
        const r = await fetch(action + "?jeton=1", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal });
        if (!r.ok) throw new Error("http");
        let d: unknown;
        try {
          d = await r.json();
        } catch {
          throw new Error("pas-api");
        }
        const o = typeof d === "object" && d !== null ? (d as Record<string, unknown>) : {};
        if (typeof o.jeton !== "string") throw new Error("pas-api");
        if (!jeton) return;
        jeton.value = o.jeton;
        if (!actif) {
          actif = true;
          if (btn) btn.disabled = false;
          if (pz) {
            if (o.apercu === true) pz.badgeApercu();
            void pz.charger();
          }
        }
      } catch (e) {
        if (signal.aborted) return;
        if (jeton) jeton.value = "";
        if ((e instanceof Error && e.message === "pas-api") || local) {
          inactif();
          return;
        }
        if (pz && !actif)
          pz.etat("erreur", "Le formulaire est momentanément indisponible.", () => {
            void charger();
          });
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
          erreur(
            local
              ? "Aperçu sans serveur : le formulaire sera actif une fois le site en ligne."
              : "Le formulaire est momentanément indisponible. Écrivez-nous à info@pim-industrie.fr ou appelez le 03 88 58 62 00.",
          );
          return;
        }
        if (pz && !pz.pass) {
          erreur("Faites glisser la pièce du puzzle à sa place, puis renvoyez votre message.");
          pz.focus();
          return;
        }
        btn.disabled = true;
        const envoi = async (): Promise<Reponse> => {
          const donnees = new FormData();
          const source = new FormData(form);
          CHAMPS.forEach((n) => {
            const v = source.get(n);
            if (v !== null) donnees.append(n, v);
          });
          if (pz) donnees.append("captcha", pz.pass);
          const r = await fetch(action, {
            method: "POST",
            body: donnees,
            credentials: "same-origin",
            headers: { "X-Requested-With": "fetch", Accept: "application/json" },
            signal,
          });
          return lireReponse(await r.json(), r.status);
        };
        void (async () => {
          try {
            if (!jeton.value) await charger();
            const d = await envoi();
            if (d.ok) {
              if (ko) ko.hidden = true;
              if (ok) {
                if (d.message) ok.textContent = d.message;
                ok.hidden = false;
                ok.scrollIntoView({ block: "center" });
              }
              form.reset();
              telControle();
              form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
              if (pz) void pz.charger(); /* le laissez-passer a servi : nouveau puzzle */
              jeton.value = "";
              await charger(); /* jeton à usage unique : on en reprend un */
            } else {
              const champ = d.champ === "captcha" ? "" : d.champ;
              if (pz && d.champ === "captcha") void pz.charger();
              if (d.statut === 400 || d.statut === 403) {
                /* jeton expiré ou refusé */
                jeton.value = "";
                void charger();
              }
              erreur(d.message || "Le message n’a pas pu être envoyé. Réessayez ou écrivez à info@pim-industrie.fr.", champ);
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
