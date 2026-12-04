/* Recense, dans le code des pages, ce que chaque produit prévoit pour chaque domaine d'activité :
     - les volets « Ce produit chez vous » des fiches (<details id="usage-medical">) : photo et texte du volet ;
     - les domaines cochés sur la page Réalisations (data-domaine des tuiles) ;
     - les tuiles « produits adaptés » des pages domaine (lib/contenu/tuiles-domaines.json).
   Résultat : lib/contenu/produits-domaines.json, lu par le site et l'administration (photo et présence par domaine).

   npm run domaines        (à relancer après avoir ajouté un volet ou un produit dans le code, puis après npm run champs) */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const RACINE = process.cwd();
const SITE = path.join(RACINE, "app", "(site)");
const lire = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const manifeste = JSON.parse(lire(path.join(RACINE, "lib/contenu/manifeste.json")));
const tuiles = JSON.parse(lire(path.join(RACINE, "lib/contenu/tuiles-domaines.json")));
const CLES = ["medical", "aeronautique", "automobile", "automatisation", "machines", "nautique", "electronique", "transports"];
const ROUTES_DOMAINES = {
  "/pages/industrie/domaines/domaine-medical": "medical",
  "/pages/industrie/domaines/domaine-aeronautique": "aeronautique",
  "/pages/industrie/domaines/domaine-automobile": "automobile",
  "/pages/industrie/domaines/domaine-automatisation": "automatisation",
  "/pages/industrie/domaines/domaine-machines-outils": "machines",
  "/pages/industrie/domaines/domaine-nautique": "nautique",
  "/pages/industrie/domaines/domaine-electronique": "electronique",
  "/pages/industrie/domaines/domaine-transports": "transports",
};

function pages(dossier) {
  const res = [];
  for (const nom of readdirSync(dossier)) {
    if (nom.startsWith("[")) continue;
    const chemin = path.join(dossier, nom);
    if (statSync(chemin).isDirectory()) res.push(...pages(chemin));
    else if (nom === "page.tsx") res.push(chemin);
  }
  return res;
}
const routeDe = (f) => "/" + path.relative(SITE, path.dirname(f)).split(path.sep).join("/");

const image = (route, k) => {
  const im = manifeste[route]?.images.find((i) => i.k === k);
  return im === undefined ? null : { k, src: im.src, alt: im.alt, width: im.width, height: im.height };
};
const texte = (route, k) => {
  const t = manifeste[route]?.textes.find((x) => x.k === k);
  return t === undefined ? null : { k, defaut: t.defaut };
};

const produits = {};
const produit = (route) =>
  (produits[route] ??= {
    libelle: manifeste[route]?.libelle ?? route,
    base: manifeste[route]?.images[0] !== undefined ? image(route, manifeste[route].images[0].k) : null,
    section: false,
    volets: {},
    realisations: [],
    tuiles: [],
  });

/* volets des fiches */
for (const f of pages(SITE)) {
  const code = lire(f);
  const route = routeDe(f);
  const blocs = [...code.matchAll(/<details id="usage-([a-z]+)">([\s\S]*?)<\/details>/g)];
  if (blocs.length === 0) continue;
  const p = produit(route);
  p.section = /id="usages"/.test(code);
  for (const [, cle, contenu] of blocs) {
    if (!CLES.includes(cle)) continue;
    const k = /<Img k="(i\d+)"/.exec(contenu)?.[1];
    const t = /<p><T k="(t\d+)">/.exec(contenu)?.[1];
    p.volets[cle] = { image: k ? image(route, k) : null, texte: t ? texte(route, t) : null };
  }
}

/* volets écrits avec <UsagesProduit items={[…]} /> (texte et photo dans le code, sans champ modifiable) */
for (const f of pages(SITE)) {
  const code = lire(f);
  const bloc = /<UsagesProduit[^>]*?items=\{\[([\s\S]*?)\]\}\s*\/>/.exec(code)?.[1];
  if (bloc === undefined) continue;
  const route = routeDe(f);
  const p = produit(route);
  p.section = true;
  for (const [, cle, texte, src, width, height, alt] of bloc.matchAll(/id: "usage-([a-z]+)", texte: "([^"]*)", img: \{ src: "([^"]+)"[^}]*?width: (\d+), height: (\d+), alt: "([^"]*)" \}/g)) {
    if (!CLES.includes(cle) || p.volets[cle] !== undefined) continue;
    p.volets[cle] = { image: { src, alt, width: Number(width), height: Number(height) }, texte: { defaut: texte } };
  }
}

/* photo de volet identique au bandeau de la page du domaine : la tuile de cette page n'en ferait qu'un doublon */
for (const [routeDomaine, cle] of Object.entries(ROUTES_DOMAINES)) {
  const bandeau = manifeste[routeDomaine]?.images[0]?.src;
  for (const p of Object.values(produits)) if (bandeau !== undefined && p.volets[cle]?.image?.src === bandeau) p.volets[cle].image.commeBandeau = true;
}

/* tuiles de la page Réalisations */
const refs = lire(path.join(SITE, "pages/entreprise/references/page.tsx"));
for (const [, href, doms] of refs.matchAll(/className="tile" href="(\/pages\/[^"#]+)"[^>]*data-domaine="([^"]*)"/g)) {
  if (!/^Industrie/.test(manifeste[href]?.groupe ?? "")) continue;
  const p = produit(href);
  for (const cle of doms.split(" ").filter((c) => CLES.includes(c))) if (!p.realisations.includes(cle)) p.realisations.push(cle);
}

/* image de chaque tuile de la page Réalisations (réglable depuis la fiche de la réalisation) */
const liste = {};
for (const [, href, k] of refs.matchAll(/<Lien k="l\d+" className="tile" href="(\/pages\/[^"#]+)"[^>]*><Img k="(i\d+)"/g)) liste[href] = k;
writeFileSync(path.join(RACINE, "lib/contenu/tuiles-realisations.json"), JSON.stringify(Object.fromEntries(Object.entries(liste).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");

/* tuiles des pages domaine */
for (const [domaine, liste] of Object.entries(tuiles)) {
  const cle = ROUTES_DOMAINES[domaine];
  if (cle === undefined) continue;
  for (const t of liste) {
    if (manifeste[t.produit] === undefined) continue;
    const p = produit(t.produit);
    if (!p.tuiles.includes(cle)) p.tuiles.push(cle);
  }
}

/* une fiche du groupe industriel sans aucun domaine prévu reste proposée dans l'administration */
for (const [route, page] of Object.entries(manifeste)) {
  if (/^Industrie/.test(page.groupe) && !route.includes("/domaines/") && route !== "/pages/industrie/industrie") produit(route);
}

const trie = Object.fromEntries(Object.entries(produits).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(path.join(RACINE, "lib/contenu/produits-domaines.json"), JSON.stringify(trie, null, 1) + "\n");
console.log(`${Object.keys(trie).length} produits, ${Object.values(trie).reduce((n, p) => n + Object.keys(p.volets).length, 0)} volets.`);
