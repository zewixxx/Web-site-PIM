// À coller dans l'outil JavaScript du panneau navigateur (origine http://localhost:3000). Résultat : window.__qa.res (lignes), window.__qa.done.
window.__qa = { done: false, res: [], n: 0 };
(async () => {
  const routes = await fetch("/sitemap.xml").then((r) => r.text()).then((t) => [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  for (const W of [375, 768, 1280]) {
    for (const u of routes) {
      const f = document.createElement("iframe");
      f.style.cssText = "position:fixed;left:-6000px;top:0;width:" + W + "px;height:900px;border:0";
      document.body.appendChild(f);
      await new Promise((o) => { f.onload = o; f.src = u; });
      const d = f.contentDocument;
      d.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
      d.querySelectorAll("details").forEach((x) => (x.open = true));
      await new Promise((o) => setTimeout(o, 900));
      const p = [];
      const de = d.documentElement;
      if (de.scrollWidth > de.clientWidth + 1) p.push("DEBORDE " + de.scrollWidth);
      const h1 = d.querySelectorAll("h1").length;
      if (h1 !== 1) p.push("H1x" + h1);
      d.querySelectorAll("main img").forEach((i) => {
        if (i.closest("[hidden]") || getComputedStyle(i).display === "none") return;
        if (i.getBoundingClientRect().width < 2) return;
        if (!i.complete || i.naturalWidth === 0) p.push("IMGCASSEE " + (i.getAttribute("src") || "").split("/").pop());
        if (!i.hasAttribute("alt")) p.push("SANSALT " + (i.getAttribute("src") || "").split("/").pop());
      });
      d.querySelectorAll(".tiles,.cards,.parc,.folio,.acc,.logos").forEach((c) => {
        if (getComputedStyle(c).display === "none") return;
        const vus = new Map();
        [...c.querySelectorAll(":scope > * img")].forEach((i) => {
          if (i.closest("[hidden]")) return;
          const k = (i.currentSrc || i.src).replace(/-800(?=\.webp)/, "");
          vus.set(k, (vus.get(k) || 0) + 1);
        });
        for (const [k, n] of vus) if (n > 1 && !/logo/.test(k)) p.push("DOUBLON x" + n + " " + k.split("/").pop().slice(0, 36));
      });
      d.querySelectorAll("main .btn, main .tile h3, main .card h3, main .more, main .k").forEach((e) => {
        if (e.closest("[hidden]")) return;
        if (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflow !== "visible") p.push("TEXTECOUPE " + (e.textContent || "").trim().slice(0, 30));
      });
      d.querySelectorAll("main section").forEach((s) => {
        if (s.closest("[hidden]")) return;
        if (s.getBoundingClientRect().height > 0 && s.textContent.trim().length < 8 && !s.querySelector("img")) p.push("SECTIONVIDE " + (s.id || s.className));
      });
      if (p.length) window.__qa.res.push(W + " " + u.replace("/pages/", "") + " :: " + [...new Set(p)].join(" | "));
      f.remove();
      window.__qa.n++;
    }
  }
  window.__qa.done = true;
})();
"lancé";
