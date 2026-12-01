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
  if (!show(location.hash.replace("#", ""), true)) show("parc-familles", false);
  window.addEventListener("hashchange", () => show(location.hash.replace("#", ""), true), { signal });
}
