// Usage : voir .claude/skills/audit-site/SKILL.md
// Audit texte / image : pour chaque image rendue sur le site public, le texte voisin et le fichier réellement affiché.
// Sorties : audit.txt (une ligne par emplacement), planches PNG étiquetées A01, A02… (une vignette par fichier distinct).
const fs = require("fs");
const path = require("path");
const racine = process.argv[2];
const sortie = process.argv[3];
const sharp = require(racine + "/node_modules/sharp");
const base = "http://localhost:3000";

const nettoyer = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

(async () => {
  const sm = await fetch(base + "/sitemap.xml").then((r) => r.text());
  const routes = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((r) => !/\/legal\//.test(r));
  const ids = new Map(); // fichier -> code
  const lignes = [];
  for (const route of routes) {
    const html = await fetch(base + route).then((r) => r.text());
    const main = html.slice(Math.max(0, html.indexOf("<main")));
    for (const m of main.matchAll(/<img\b[^>]*>/g)) {
      const tag = m[0];
      const src = /\ssrc="([^"]+)"/.exec(tag)?.[1];
      if (!src || src.startsWith("data:") || /portrait-vide|logo/.test(src)) continue;
      const alt = /\salt="([^"]*)"/.exec(tag)?.[1] ?? "";
      const k = /data-pim-k="([^"]+)"/.exec(tag)?.[1] ?? "";
      const avant = nettoyer(main.slice(Math.max(0, m.index - 900), m.index)).slice(-170);
      const apres = nettoyer(main.slice(m.index + tag.length, m.index + tag.length + 900)).slice(0, 170);
      if (!ids.has(src)) ids.set(src, "A" + String(ids.size + 1).padStart(2, "0"));
      lignes.push(`${route.replace("/pages/", "")} | ${ids.get(src)} | alt: ${alt} | AVANT: ${avant} | APRES: ${apres}`);
    }
  }
  fs.writeFileSync(sortie + "/audit.txt", lignes.join("\n"));

  /* planches : une vignette par fichier distinct */
  const L = 240, H = 160, E = 20, COL = 6, PAR = 30;
  const liste = [...ids];
  const esc = (t) => t.replace(/&/g, "&amp;");
  for (let p = 0; p * PAR < liste.length; p++) {
    const lot = liste.slice(p * PAR, (p + 1) * PAR);
    const compo = [];
    for (let i = 0; i < lot.length; i++) {
      const [src, code] = lot[i];
      const fichier = src.startsWith("/media/") ? racine + "/data/contenu/medias/" + src.split("/").pop() : racine + "/public" + src;
      let buf;
      try { buf = await sharp(fichier).resize(L, H, { fit: "contain", background: "#ddd" }).flatten({ background: "#ddd" }).toBuffer(); } catch { buf = await sharp({ create: { width: L, height: H, channels: 3, background: "#f99" } }).png().toBuffer(); }
      const x = (i % COL) * (L + 6), y = Math.floor(i / COL) * (H + E + 6);
      const svg = Buffer.from(`<svg width="${L}" height="${E}"><rect width="100%" height="100%" fill="#fff"/><text x="2" y="15" font-size="14" font-weight="bold" font-family="Arial">${code}</text><text x="38" y="15" font-size="11" font-family="Arial">${esc(path.basename(src).slice(0, 30))}</text></svg>`);
      compo.push({ input: buf, left: x, top: y }, { input: svg, left: x, top: y + H });
    }
    await sharp({ create: { width: COL * (L + 6), height: Math.ceil(lot.length / COL) * (H + E + 6), channels: 3, background: "#fff" } }).composite(compo).png().toFile(`${sortie}/audit-planche-${p + 1}.png`);
  }
  console.log(routes.length, "pages,", lignes.length, "emplacements,", ids.size, "fichiers,", Math.ceil(ids.size / PAR), "planches");
})();
