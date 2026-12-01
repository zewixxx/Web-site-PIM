import type { Portee } from "./portee";

/* Contact et devis : un seul formulaire, deux modes */
export function initModes(portee: Portee): void {
  const { signal } = portee;
  document.querySelectorAll<HTMLFormElement>("form[data-modes]").forEach((form) => {
    const radios = form.querySelectorAll<HTMLInputElement>('input[name="mode"]');
    const msg = form.querySelector<HTMLTextAreaElement>("textarea[data-ph-devis]");
    const phQ = msg ? msg.placeholder : "";
    function apply(): void {
      const coche = form.querySelector<HTMLInputElement>('input[name="mode"]:checked');
      if (!coche) return;
      const mode = coche.value;
      form.setAttribute("data-mode", mode);
      form.querySelectorAll<HTMLElement>("[data-only]").forEach((el) => {
        const off = el.getAttribute("data-only") !== mode;
        el.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea").forEach((i) => {
          i.disabled = off;
        });
      });
      if (msg) msg.placeholder = mode === "devis" ? (msg.getAttribute("data-ph-devis") ?? "") : phQ;
    }
    function fromHash(): void {
      const h = (location.hash || "").replace("#", "");
      if (h === "devis" || h === "particulier") {
        const devis = form.querySelector<HTMLInputElement>('input[name="mode"][value="devis"]');
        if (devis) devis.checked = true;
        apply();
      }
    }
    radios.forEach((r) => r.addEventListener("change", apply, { signal }));
    form.addEventListener(
      "reset",
      () =>
        portee.plusTard(() => {
          fromHash();
          apply();
        }, 0),
      { signal },
    );
    window.addEventListener("hashchange", fromHash, { signal });
    fromHash();
    apply();
  });
}
