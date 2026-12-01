import type { Portee } from "./portee";

/* Réalisations : filtres par famille et par domaine */
export function initFiltres({ signal }: Portee): void {
  const folio = document.querySelector<HTMLElement>(".folio");
  if (!folio) return;
  const buttons = document.querySelectorAll<HTMLButtonElement>(".filters button[data-filter]");
  const domain = document.getElementById("filter-domaine");
  const empty = document.querySelector<HTMLElement>(".empty");
  let current = "tout";

  function apply(): void {
    const dom = domain instanceof HTMLSelectElement ? domain.value : "";
    let shown = 0;
    folio?.querySelectorAll<HTMLElement>(".tile").forEach((card) => {
      const cats = (card.dataset.cat ?? "").split(" ");
      const doms = (card.dataset.domaine ?? "").split(" ");
      const okCat = current === "tout" || cats.indexOf(current) >= 0;
      const okDom = !dom || doms.indexOf(dom) >= 0;
      card.hidden = !(okCat && okDom);
      if (!card.hidden) shown++;
    });
    if (empty) empty.style.display = shown ? "none" : "block";
  }

  buttons.forEach((button) => {
    button.addEventListener(
      "click",
      () => {
        buttons.forEach((b) => {
          b.classList.remove("on");
          b.setAttribute("aria-pressed", "false");
        });
        button.classList.add("on");
        button.setAttribute("aria-pressed", "true");
        current = button.dataset.filter ?? "tout";
        apply();
      },
      { signal },
    );
  });
  if (domain) domain.addEventListener("change", apply, { signal });

  /* Arrivée filtrée : references#luxe, #industrie, etc. */
  const start = (location.hash || "").replace("#", "");
  if (start) {
    const match = Array.from(buttons).find((b) => b.dataset.filter === start);
    if (match) match.click();
  }
}
