import type { Portee } from "./portee";

/* Prestations : cartes = onglets */
export function initOnglets({ signal }: Portee): void {
  const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll<HTMLElement>("[data-tabs]").forEach((box) => {
    const tabs = Array.from(box.querySelectorAll<HTMLElement>('[role="tab"]'));
    const panels = box.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    if (!tabs.length) return;
    box.classList.add("ready");
    function show(id: string, focusPanel: boolean): boolean {
      let found = false;
      tabs.forEach((t) => {
        const on = t.getAttribute("aria-controls") === id;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on) found = true;
      });
      if (!found) return false;
      panels.forEach((p) => p.classList.toggle("on", p.id === id));
      if (focusPanel) {
        const p = document.getElementById(id);
        if (p) {
          const r = p.getBoundingClientRect();
          if (r.top < 70 || r.top > window.innerHeight * 0.6) p.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      }
      return true;
    }
    tabs.forEach((t, i) => {
      t.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          const id = t.getAttribute("aria-controls") ?? "";
          show(id, true);
          history.replaceState(history.state, "", "#" + id);
        },
        { signal },
      );
      t.addEventListener(
        "keydown",
        (e) => {
          const k = e.key;
          let n: number | null = null;
          if (k === "ArrowRight" || k === "ArrowDown") n = (i + 1) % tabs.length;
          if (k === "ArrowLeft" || k === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
          if (n !== null) {
            e.preventDefault();
            tabs[n].focus();
            tabs[n].click();
          }
        },
        { signal },
      );
    });
    const start = (location.hash || "").replace("#", "");
    if (!show(start, !!start)) show(tabs[0].getAttribute("aria-controls") ?? "", false);
    window.addEventListener("hashchange", () => show(location.hash.replace("#", ""), true), { signal });
  });
}
