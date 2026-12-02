// Usage : voir .claude/skills/audit-site/SKILL.md
// Parcourt toutes les pages du manifeste, vérifie le statut, les images (src, srcset) et les liens internes.
import { readFileSync } from "node:fs";
const base = "http://localhost:3000";
const m = JSON.parse(readFileSync(process.argv[2], "utf8"));
const routes = Object.keys(m);
const vus = new Map();
const verifier = async (u) => {
  if (vus.has(u)) return vus.get(u);
  const p = fetch(base + u, { method: "GET", redirect: "manual" }).then((r) => r.status).catch(() => 0);
  vus.set(u, p);
  return p;
};
const pb = [];
const liens = new Set();
for (const r of routes) {
  const res = await fetch(base + r);
  const html = await res.text();
  if (res.status !== 200) pb.push(`PAGE ${res.status} ${r}`);
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((x) => x[0]);
  for (const tag of imgs) {
    const src = /\ssrc="([^"]+)"/.exec(tag)?.[1];
    const srcset = /\ssrcSet="([^"]+)"/i.exec(tag)?.[1];
    const alt = /\salt="([^"]*)"/.exec(tag)?.[1];
    if (alt === undefined) pb.push(`ALT manquant ${r} ${src}`);
    for (const u of [src, ...(srcset ?? "").split(",").map((s) => s.trim().split(" ")[0])].filter(Boolean)) {
      if (u.startsWith("data:") || u.startsWith("http")) continue;
      const s = await verifier(u.replace(/&amp;/g, "&"));
      if (s !== 200) pb.push(`IMG ${s} ${r} ${u}`);
    }
  }
  for (const x of html.matchAll(/<link[^>]+rel="preload"[^>]+as="image"[^>]*>/g)) {
    const ss = /imageSrcSet="([^"]+)"/.exec(x[0])?.[1] ?? /href="([^"]+)"/.exec(x[0])?.[1];
    for (const u of (ss ?? "").split(",").map((s) => s.trim().split(" ")[0]).filter(Boolean)) { const s = await verifier(u); if (s !== 200) pb.push(`PRELOAD ${s} ${r} ${u}`); }
  }
  for (const x of html.matchAll(/style="[^"]*url\(([^)]+)\)/g)) { const u = x[1].replace(/&quot;|['"]/g, ""); const s = await verifier(u); if (s !== 200) pb.push(`BG ${s} ${r} ${u}`); }
  for (const x of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) liens.add(x[1] + " <- " + r);
}
const cibles = new Map();
for (const l of liens) { const [u, r] = l.split(" <- "); if (!cibles.has(u)) cibles.set(u, r); }
for (const [u, r] of cibles) { const s = await verifier(u); if (s !== 200 && s !== 308) pb.push(`LIEN ${s} ${u} (depuis ${r})`); }
console.log(routes.length + " pages, " + vus.size + " URL vérifiées");
console.log(pb.join("\n") || "aucun problème");
