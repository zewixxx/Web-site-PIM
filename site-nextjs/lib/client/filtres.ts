import type { Portee } from "./portee";

/* Réalisations : filtres par famille et par domaine.
   Avec un domaine choisi, chaque produit montre sa photo pour ce domaine et mène à sa fiche, volet du domaine ouvert
   (données de components/DonneesDomaines.tsx ; sans données, les attributs data-domaine du code servent). */
interface DonneesProduit {
  domaines: string[];
  photos: Record<string, { src: string; srcSet?: string; alt: string }>;
  liens: Record<string, string>;
}

function lireDonnees(): Record<string, DonneesProduit> {
  try {
    return JSON.parse(document.getElementById("pim-domaines")?.textContent ?? "{}") as Record<string, DonneesProduit>;
  } catch {
    return {};
  }
}

export function initFiltres({ signal }: Portee): void {
  const folio = document.querySelector<HTMLElement>(".folio");
  if (!folio) return;
  const buttons = document.querySelectorAll<HTMLButtonElement>(".filters button[data-filter]");
  const domain = document.getElementById("filter-domaine");
  const empty = document.querySelector<HTMLElement>(".empty");
  const donnees = lireDonnees();
  let current = "tout";

  const routeDe = (card: HTMLElement): string => {
    const href = card.getAttribute("href") ?? "";
    try {
      return new URL(href, location.origin).pathname.replace(/\/$/, "");
    } catch {
      return href;
    }
  };

  /* photo et lien d'origine, gardés pour revenir à « Tous les domaines » */
  const origine = new Map<HTMLElement, { href: string; src: string; srcset: string | null; alt: string }>();
  /* mémorisée sur l'élément au premier passage : un second démarrage (retour sur la page, mode développement)
     ne doit pas prendre pour « origine » un lien ou une photo déjà changés par un filtre */
  folio.querySelectorAll<HTMLElement>(".tile").forEach((card) => {
    const img = card.querySelector("img");
    if (card.dataset.origine === undefined) {
      card.dataset.origine = JSON.stringify({ href: card.getAttribute("href") ?? "", src: img?.getAttribute("src") ?? "", srcset: img?.getAttribute("srcset") ?? null, alt: img?.alt ?? "" });
    }
    origine.set(card, JSON.parse(card.dataset.origine) as { href: string; src: string; srcset: string | null; alt: string });
  });

  function montrer(card: HTMLElement, dom: string): void {
    const o = origine.get(card);
    const img = card.querySelector("img");
    if (o === undefined) return;
    const d = donnees[routeDe(card)];
    const photo = dom ? d?.photos[dom] : undefined;
    const lien = dom ? d?.liens[dom] : undefined;
    card.setAttribute("href", lien ?? o.href);
    if (img === null) return;
    const src = photo?.src ?? o.src;
    if (img.getAttribute("src") === src) return;
    if (photo?.srcSet ?? o.srcset) img.setAttribute("srcset", (photo ? photo.srcSet : o.srcset) ?? "");
    else img.removeAttribute("srcset");
    img.src = src;
    img.alt = photo?.alt ?? o.alt;
  }

  function apply(): void {
    const dom = domain instanceof HTMLSelectElement ? domain.value : "";
    let shown = 0;
    folio?.querySelectorAll<HTMLElement>(".tile").forEach((card) => {
      const cats = (card.dataset.cat ?? "").split(" ");
      const d = donnees[routeDe(card)];
      const doms = d !== undefined ? d.domaines : (card.dataset.domaine ?? "").split(" ");
      const okCat = current === "tout" || cats.indexOf(current) >= 0;
      const okDom = !dom || doms.indexOf(dom) >= 0;
      card.hidden = !(okCat && okDom);
      montrer(card, dom);
      if (!card.hidden) shown++;
    });
    if (empty) empty.style.display = shown ? "none" : "block";
  }

  /* Le lien d'une tuile est un lien Next.js : son adresse vient du code, pas de l'attribut modifié ci-dessus.
     Avec un domaine choisi, on suit l'adresse de l'attribut (fiche + volet du domaine). */
  folio.addEventListener(
    "click",
    (e) => {
      const card = (e.target as Element | null)?.closest<HTMLAnchorElement>("a.tile");
      const o = card ? origine.get(card) : undefined;
      if (!card || !o || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      const href = card.getAttribute("href") ?? "";
      if (href === o.href) return;
      e.preventDefault();
      location.assign(href);
    },
    { signal },
  );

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

  /* Arrivée filtrée : references#luxe, #industrie (famille) ou references#medical (domaine) */
  const start = decodeURIComponent((location.hash || "").replace("#", ""));
  if (start) {
    const match = Array.from(buttons).find((b) => b.dataset.filter === start);
    if (match) match.click();
    else if (domain instanceof HTMLSelectElement && Array.from(domain.options).some((o) => o.value === start)) {
      domain.value = start;
      apply();
    }
  }
}
