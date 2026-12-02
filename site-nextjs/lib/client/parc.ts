import type { Portee } from "./portee";

/* Parc machines : un clic sur une famille remplace les cartes par ses sous-catégories */
export function initParc({ signal }: Portee): void {
  const box = document.querySelector<HTMLElement>("[data-parc-box]");
  if (!box) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const views = box.querySelectorAll<HTMLElement>("[data-view]");
  const pills = document.querySelectorAll<HTMLElement>(".parc-pills [data-parc]");
  const nav = document.querySelector<HTMLElement>(".parc-pills");
  function show(id: string, scroll: boolean): boolean {
    const target = id ? document.getElementById(id) : null;
    if (!target || !box?.contains(target)) return false;
    views.forEach((v) => {
      v.hidden = v !== target;
    });
    pills.forEach((p) => p.setAttribute("aria-pressed", p.getAttribute("data-parc") === id ? "true" : "false"));
    if (scroll && nav) {
      const r = nav.getBoundingClientRect();
      if (r.top < 70 || r.top > window.innerHeight * 0.5) nav.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
    return true;
  }
  document.querySelectorAll<HTMLElement>("[data-parc]").forEach((t) => {
    t.addEventListener(
      "click",
      () => {
        let id = t.getAttribute("data-parc") ?? "";
        if (t.getAttribute("aria-pressed") === "true" && id !== "parc-familles") id = "parc-familles";
        show(id, true);
        history.replaceState(history.state, "", id === "parc-familles" ? "#parc" : "#" + id);
      },
      { signal },
    );
  });
  /* Tous les encadrés à la même taille, quelle que soit la vue : on mesure la carte la plus haute de toutes les vues
     (affichées un instant, sans rendu à l'écran) et on l'impose à toutes. Recalculé quand la largeur change. */
  function egaliser(): void {
    if (!box) return;
    box.style.removeProperty("--parc-h");
    const cachees = Array.from(views).filter((v) => v.hidden);
    cachees.forEach((v) => (v.hidden = false));
    let max = 0;
    box.querySelectorAll<HTMLElement>("[data-view] > article").forEach((a) => {
      max = Math.max(max, a.getBoundingClientRect().height);
    });
    cachees.forEach((v) => (v.hidden = true));
    if (max > 0) box.style.setProperty("--parc-h", Math.ceil(max) + "px");
  }
  let minuteur = 0;
  const plusTardEgaliser = () => {
    window.clearTimeout(minuteur);
    minuteur = window.setTimeout(egaliser, 120);
  };
  window.addEventListener("resize", plusTardEgaliser, { signal });
  /* les photos chargées après coup peuvent changer la hauteur des cartes */
  box.querySelectorAll("img").forEach((img) => img.addEventListener("load", plusTardEgaliser, { signal, once: true }));
  signal.addEventListener("abort", () => window.clearTimeout(minuteur));
  egaliser();

  if (!show(location.hash.replace("#", ""), true)) show("parc-familles", false);
  window.addEventListener("hashchange", () => show(location.hash.replace("#", ""), true), { signal });
}
