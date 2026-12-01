import type { Portee } from "./portee";

/* Menu mobile */
export function initMenu({ signal }: Portee): void {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("site-nav");
  if (!burger || !nav) return;
  burger.addEventListener(
    "click",
    () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    },
    { signal },
  );
}
