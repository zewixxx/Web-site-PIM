/* Rend le contenu des pages modifiable depuis l'administration et décrit ses champs.

   npm run champs

   Phase 1 : dans chaque fichier page.tsx de app/(site) et dans le pied de page, tout texte, toute image et tout bloc
   qui n'est pas encore marqué reçoit son marqueur (<T k="t3">, <Img k="i1">, <Bloc id="b2">). Le rendu ne change pas :
   sans modification publiée, les marqueurs affichent exactement le contenu d'origine. Relancer le script après
   avoir ajouté du texte, une image ou une section dans le code : seuls les nouveaux éléments sont marqués.
   Phase 2 : lib/contenu/manifeste.json (liste des champs de chaque page avec leur valeur d'origine) est régénéré. */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const RACINE = process.cwd();
const DOSSIER_SITE = path.join(RACINE, "app", "(site)");

/* ---------- utilitaires ---------- */

function pagesDe(dossier) {
  const res = [];
  for (const nom of readdirSync(dossier)) {
    /* [...slug] : pages créées dans l'administration, sans texte codé */
    if (nom.startsWith("[")) continue;
    const chemin = path.join(dossier, nom);
    if (statSync(chemin).isDirectory()) res.push(...pagesDe(chemin));
    else if (nom === "page.tsx") res.push(chemin);
  }
  return res.sort();
}

function routeDe(fichier) {
  const rel = path.relative(DOSSIER_SITE, path.dirname(fichier)).split(path.sep).join("/");
  return rel === "" ? "/" : "/" + rel;
}

const ENTITES = { nbsp: "\u00a0", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", rsquo: "’", lsquo: "‘", laquo: "«", raquo: "»", hellip: "…", ndash: "–", mdash: "—" };

function decoder(texte) {
  return texte.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITES[e] ?? m;
  });
}

/** Texte tel que React l'affiche pour un JsxText (lignes rognées, retours à la ligne en espaces). */
function texteJsx(brut) {
  const lignes = brut.split(/\r\n|\n|\r/);
  const garde = [];
  lignes.forEach((ligne, i) => {
    let l = ligne.replace(/\t/g, " ");
    if (i > 0) l = l.replace(/^ +/, "");
    if (i < lignes.length - 1) l = l.replace(/ +$/, "");
    if (l !== "") garde.push(l);
  });
  return decoder(garde.join(" "));
}

const rogner = (s) => s.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, "");
/* Pas de champ pour les espaces et les séparateurs (« / », « · », « – ») : il faut au moins une lettre ou un chiffre. */
const sansContenu = (s) => !/[\p{L}\p{N}]/u.test(s);

function attr(el, nom) {
  const attrs = (ts.isJsxElement(el) ? el.openingElement : el).attributes.properties;
  for (const a of attrs) {
    if (!ts.isJsxAttribute(a) || a.name.getText() !== nom) continue;
    const init = a.initializer;
    if (init === undefined) return "";
    if (ts.isStringLiteral(init)) return init.text;
    if (ts.isJsxExpression(init) && init.expression !== undefined) {
      const e = init.expression;
      if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e) || ts.isNumericLiteral(e)) return e.text;
    }
  }
  return undefined;
}

const tagDe = (el) => (ts.isJsxElement(el) ? el.openingElement.tagName.getText() : el.tagName.getText());

const BALISES_IGNOREES = new Set(["script", "style", "option", "select", "textarea", "title", "form", "svg"]);

/* Lien dont l'adresse est écrite en toutes lettres dans le code (pas de tel:, mailto: ni d'ancre seule) : son adresse devient modifiable. */
function lienModifiable(el) {
  const href = attr(el, "href");
  return href !== undefined && href !== "" && !/^(tel:|mailto:|#)/.test(href);
}

function lienTechnique(el) {
  const href = attr(el, "href");
  return href !== undefined && /^(tel:|mailto:)/.test(href);
}

/* ---------- phase 1 : marquage ---------- */

function marquer(fichier) {
  const source = readFileSync(fichier, "utf8");
  const sf = ts.createSourceFile(fichier, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const route = routeDe(fichier);
  const estPage = true;
  const edits = [];
  const ajouter = (debut, fin, texte) => edits.push({ debut, fin, texte, ordre: edits.length });

  const maxId = (prefixe, motif) => {
    let max = 0;
    for (const m of source.matchAll(motif)) max = Math.max(max, Number(m[1]));
    return max;
  };
  let nT = maxId("t", /<T k="t(\d+)"/g);
  let nI = maxId("i", /<Img k="i(\d+)"/g);
  let nL = maxId("l", /<Lien k="l(\d+)"/g);
  let nB = maxId("b", /<Bloc id="b(\d+)"/g);

  const racine = trouverRetour(sf);
  if (racine === undefined) return { source, modifie: false };

  function visiter(noeud, ignorer) {
    if (ts.isJsxElement(noeud) || ts.isJsxSelfClosingElement(noeud)) {
      const tag = tagDe(noeud);
      if (tag === "T" && ts.isJsxElement(noeud) && sansContenu(valeurT(noeud))) {
        /* séparateur marqué par erreur : on retire le marqueur */
        ajouter(noeud.getStart(sf), noeud.getEnd(), source.slice(noeud.openingElement.getEnd(), noeud.closingElement.getStart(sf)));
        return;
      }
      if (tag === "T" || tag === "Img") return;
      if (tag === "img") {
        if (!ignorer && !/logo-pim/.test(attr(noeud, "src") ?? "")) {
          const nom = ts.isJsxElement(noeud) ? noeud.openingElement.tagName : noeud.tagName;
          nI += 1;
          ajouter(nom.getStart(sf), nom.getEnd(), `Img k="i${nI}"`);
        }
        return;
      }
      if (!ignorer && (tag === "Link" || tag === "a") && lienModifiable(noeud)) {
        const nom = ts.isJsxElement(noeud) ? noeud.openingElement.tagName : noeud.tagName;
        nL += 1;
        ajouter(nom.getStart(sf), nom.getEnd(), `Lien k="l${nL}"`);
        if (ts.isJsxElement(noeud)) ajouter(noeud.closingElement.tagName.getStart(sf), noeud.closingElement.tagName.getEnd(), "Lien");
      }
      const suite = ignorer || BALISES_IGNOREES.has(tag) || lienTechnique(noeud);
      if (ts.isJsxElement(noeud)) {
        if (tag === "main" && estPage) blocsDeMain(noeud, suite);
        for (const enfant of noeud.children) visiter(enfant, suite);
      }
      return;
    }
    if (ts.isJsxFragment(noeud)) {
      for (const enfant of noeud.children) visiter(enfant, ignorer);
      return;
    }
    if (ignorer) return;
    if (ts.isJsxText(noeud)) {
      if (sansContenu(decoder(noeud.text))) return;
      nT += 1;
      ajouter(noeud.pos, noeud.end, `<T k="t${nT}">${noeud.text}</T>`);
      return;
    }
    if (ts.isJsxExpression(noeud) && noeud.expression !== undefined && (ts.isStringLiteral(noeud.expression) || ts.isNoSubstitutionTemplateLiteral(noeud.expression))) {
      if (sansContenu(noeud.expression.text)) return;
      nT += 1;
      ajouter(noeud.getStart(sf), noeud.getEnd(), `<T k="t${nT}">${noeud.getText(sf)}</T>`);
    }
  }

  /* Les enfants directs de <main> deviennent des blocs réordonnables ; le premier (en-tête de page) est fixe. */
  function blocsDeMain(main, ignorer) {
    if (ignorer) return;
    const dejaMarque = main.children.some((c) => (ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c)) && ["Blocs", "Bloc"].includes(tagDe(c)));
    if (dejaMarque) return;
    const elements = main.children.filter((c) => ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c));
    if (elements.length === 0) return;
    const indentMain = indentDe(main.getStart(sf));
    ajouter(main.openingElement.getEnd(), main.openingElement.getEnd(), `\n${indentMain}  <Blocs>`);
    elements.forEach((el, i) => {
      nB += 1;
      const fixe = i === 0 && /\bhero\b/.test(attr(el, "className") ?? "");
      enveloppe(el, `<Bloc id="b${nB}"${fixe ? " fixe" : ""}>`);
    });
    ajouter(main.closingElement.getStart(sf), main.closingElement.getStart(sf), `</Blocs>\n${indentMain}`);
  }

  function indentDe(position) {
    const debutLigne = source.lastIndexOf("\n", position - 1) + 1;
    return /^[ \t]*/.exec(source.slice(debutLigne, position))[0];
  }

  /* <Bloc …> sur sa ligne avant l'élément, </Bloc> sur sa ligne après */
  function enveloppe(el, ouverture) {
    const indent = indentDe(el.getStart(sf));
    ajouter(el.getStart(sf), el.getStart(sf), `${ouverture}\n${indent}`);
    ajouter(el.getEnd(), el.getEnd(), `\n${indent}</Bloc>`);
  }

  /* Sections situées après <main> (bandeau final) : blocs masquables, non déplaçables. */
  function blocsHorsMain(fragment) {
    const enfants = fragment.children.filter((c) => ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c));
    const apresMain = enfants.slice(enfants.findIndex((c) => tagDe(c) === "main") + 1);
    for (const el of apresMain) {
      if (!/^[a-z]/.test(tagDe(el)) || BALISES_IGNOREES.has(tagDe(el))) continue;
      nB += 1;
      enveloppe(el, `<Bloc id="b${nB}">`);
    }
  }

  const aMain = (n) => (ts.isJsxFragment(n) ? n.children.some((c) => (ts.isJsxElement(c) ? tagDe(c) === "main" : false)) : false);
  if (estPage && ts.isJsxFragment(racine) && aMain(racine) && !/<Bloc id=/.test(source.split("</main>")[1] ?? "")) blocsHorsMain(racine);
  visiter(racine, false);

  if (edits.length === 0 && /champs\(/.test(source)) return { source, modifie: false };

  let sortie = source;
  edits.sort((a, b) => b.debut - a.debut || b.ordre - a.ordre);
  for (const e of edits) sortie = sortie.slice(0, e.debut) + e.texte + sortie.slice(e.fin);

  /* en-tête du fichier : import, route et composants liés */
  if (!/champs\(/.test(sortie)) {
    sortie = sortie.replace(/^\/\* Généré depuis[^\n]*\*\/\n/, "");
    const utilises = ["T", "Img", "Bloc", "Blocs"].filter((n) => new RegExp(`<${n}[ >]`).test(sortie));
    const importsChamps = `import { champs } from "@/lib/contenu/champs";\n` + (estPage ? `import { seo } from "@/lib/contenu/seo";\n` : "");
    const derniereImport = [...sortie.matchAll(/^import [^\n]*\n/gm)].pop();
    const finImports = derniereImport.index + derniereImport[0].length;
    const ligneRoute = estPage ? `\nconst ROUTE = ${JSON.stringify(route)};\n` : `\nconst ROUTE = "_global";\n`;
    sortie =
      sortie.slice(0, finImports) + importsChamps + ligneRoute + `const { ${utilises.join(", ")} } = champs(ROUTE);\n` + sortie.slice(finImports);
  }

  if (estPage) {
    if (!/generateMetadata/.test(sortie)) {
      sortie = sortie.replace(/export const metadata: Metadata = \{/, "const metadata: Metadata = {");
      sortie = sortie.replace(/\n(\};\n)(\s*\nconst jsonLd|\s*\nexport default)/, `\n$1\nexport async function generateMetadata(): Promise<Metadata> {\n  return seo(ROUTE, metadata);\n}\n$2`);
    }
    sortie = sortie.replace("<JsonLd data={jsonLd} />", "<JsonLd route={ROUTE} meta={metadata} data={jsonLd} />");
  }
  const utilises = ["T", "Img", "Lien", "Bloc", "Blocs"].filter((n) => new RegExp(`<${n}[ >]`).test(sortie));
  sortie = sortie.replace(/const \{[^}]*\} = champs\(ROUTE\);/, `const { ${utilises.join(", ")} } = champs(ROUTE);`);
  if (!/<Link[ >\n]/.test(sortie)) sortie = sortie.replace(/^import Link from "next\/link";\n/m, "");
  return { source: sortie, modifie: sortie !== source };
}

/** Expression retournée par le composant exporté par défaut. */
function trouverRetour(sf) {
  let trouve;
  (function chercher(n) {
    if (trouve !== undefined) return;
    if (ts.isReturnStatement(n) && n.expression !== undefined) {
      let e = n.expression;
      while (ts.isParenthesizedExpression(e)) e = e.expression;
      if (ts.isJsxElement(e) || ts.isJsxFragment(e) || ts.isJsxSelfClosingElement(e)) {
        trouve = e;
        return;
      }
    }
    ts.forEachChild(n, chercher);
  })(sf);
  return trouve;
}

/* ---------- phase 2 : manifeste ---------- */

const LIBELLES_BALISE = { h1: "Titre principal", h2: "Titre de section", h3: "Sous-titre", h4: "Sous-titre", li: "Élément de liste", th: "Tableau : intitulé", td: "Tableau : valeur", label: "Libellé", figcaption: "Légende", summary: "Question", dt: "Terme", dd: "Définition", button: "Bouton", strong: "Texte en gras", em: "Texte en italique", span: "Texte", small: "Petit texte", blockquote: "Citation", cite: "Source" };
const LIBELLES_CLASSE = { k: "Surtitre", lead: "Introduction", copy: "Paragraphe", note: "Note", btn: "Bouton", link: "Lien", more: "Bouton", pill: "Étiquette", crumbs: "Fil d’Ariane", signature: "Signature", tag: "Étiquette" };

function libelleDe(parent) {
  if (parent === undefined) return "Texte";
  const tag = tagDe(parent);
  const classes = (attr(parent, "className") ?? "").split(/\s+/);
  for (const c of classes) if (LIBELLES_CLASSE[c] !== undefined && tag !== "h1" && tag !== "h2" && tag !== "h3") return LIBELLES_CLASSE[c];
  if (LIBELLES_BALISE[tag] !== undefined) return LIBELLES_BALISE[tag];
  if (tag === "Link" || tag === "a" || tag === "Lien") return "Lien";
  if (tag === "p") return "Paragraphe";
  return "Texte";
}

function valeurT(el) {
  if (!ts.isJsxElement(el)) return "";
  return el.children
    .map((c) => {
      if (ts.isJsxText(c)) return texteJsx(c.text);
      if (ts.isJsxExpression(c) && c.expression !== undefined && (ts.isStringLiteral(c.expression) || ts.isNoSubstitutionTemplateLiteral(c.expression))) return c.expression.text;
      return "";
    })
    .join("");
}

/* Texte affiché par un lien : textes (<T>) et texte brut qu'il contient, ou « Image » s'il ne contient qu'une image. */
function texteDeLien(el) {
  if (!ts.isJsxElement(el)) return "";
  let texte = "";
  let image = false;
  (function lire(n) {
    if (ts.isJsxText(n)) texte += texteJsx(n.text);
    else if ((ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) && tagDe(n) === "T") texte += valeurT(n);
    else if ((ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) && ["img", "Img"].includes(tagDe(n))) image = true;
    else ts.forEachChild(n, lire);
  })(el);
  const propre = rogner(texte.replace(/\s+/g, " "));
  return propre !== "" ? propre.slice(0, 80) : image ? "Image" : "";
}

function valeurLitterale(noeud) {
  if (noeud === undefined) return undefined;
  if (ts.isStringLiteral(noeud) || ts.isNoSubstitutionTemplateLiteral(noeud)) return noeud.text;
  return undefined;
}

function proprieteObjet(objet, nom) {
  if (objet === undefined || !ts.isObjectLiteralExpression(objet)) return undefined;
  for (const p of objet.properties) if (ts.isPropertyAssignment(p) && p.name.getText() === nom) return p.initializer;
  return undefined;
}

const GROUPES = [
  ["/pages/entreprise", "L’entreprise"],
  ["/pages/industrie/claviers", "Industrie · Claviers"],
  ["/pages/industrie/domaines", "Industrie · Domaines"],
  ["/pages/industrie", "Industrie"],
  ["/pages/luxe", "Luxe & PLV"],
  ["/pages/savoir-faire", "Savoir-faire"],
  ["/pages/ressources", "Ressources"],
  ["/pages/contact", "Contact"],
  ["/pages/legal", "Pages légales"],
];

function decrire(fichier) {
  const source = readFileSync(fichier, "utf8");
  const sf = ts.createSourceFile(fichier, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const route = routeDe(fichier);
  const page = { fichier: path.relative(RACINE, fichier).split(path.sep).join("/"), libelle: "", groupe: route === "/" ? "Accueil" : (GROUPES.find(([p]) => route.startsWith(p)) ?? ["", "Autres"])[1], seo: null, blocs: [], textes: [], images: [], liens: [] };

  /* titre, description et robots de la page (les pages sans description, comme « merci », n'ont pas de bloc Référencement) */
  let titrePage;
  sf.forEachChild((n) => {
    if (!ts.isVariableStatement(n)) return;
    for (const d of n.declarationList.declarations) {
      if (d.name.getText() !== "metadata" || d.initializer === undefined) continue;
      const titre = valeurLitterale(proprieteObjet(proprieteObjet(d.initializer, "title"), "absolute"));
      const description = valeurLitterale(proprieteObjet(d.initializer, "description"));
      const robots = valeurLitterale(proprieteObjet(d.initializer, "robots")) ?? "";
      titrePage = titre;
      if (titre !== undefined && description !== undefined) page.seo = { title: titre, description, robots };
    }
  });
  page.libelle = route === "/" ? "Accueil" : route === "_global" ? "Pied de page" : (titrePage?.split(" | ")[0] ?? route);

  const pile = [];
  const ordonnables = new Set();
  (function parcourir(n) {
    const estJsx = ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n);
    if (estJsx) {
      const tag = tagDe(n);
      if (tag === "Blocs" && ts.isJsxElement(n)) {
        for (const c of n.children) if ((ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c)) && tagDe(c) === "Bloc") ordonnables.add(attr(c, "id"));
      }
      if (tag === "Bloc") {
        const id = attr(n, "id");
        page.blocs.push({ id, libelle: "", fixe: attr(n, "fixe") !== undefined, ordonnable: ordonnables.has(id) });
        pile.push({ type: "bloc", id, el: n });
      } else if (tag === "T") {
        const parent = [...pile].reverse().find((p) => p.type === "el")?.el;
        const bloc = [...pile].reverse().find((p) => p.type === "bloc")?.id ?? "_";
        const defaut = rogner(valeurT(n));
        page.textes.push({ k: attr(n, "k"), bloc, libelle: libelleDe(parent), defaut });
        return;
      } else if (tag === "Lien") {
        const bloc = [...pile].reverse().find((p) => p.type === "bloc")?.id ?? "_";
        page.liens.push({ k: attr(n, "k"), bloc, libelle: texteDeLien(n), defaut: attr(n, "href") ?? "" });
        pile.push({ type: "el", el: n });
      } else if (tag === "Img") {
        const bloc = [...pile].reverse().find((p) => p.type === "bloc")?.id ?? "_";
        page.images.push({ k: attr(n, "k"), bloc, src: attr(n, "src") ?? "", alt: attr(n, "alt") ?? "", width: Number(attr(n, "width") ?? 0), height: Number(attr(n, "height") ?? 0) });
        return;
      } else if (tag !== "Blocs") {
        pile.push({ type: "el", el: n });
      }
      ts.forEachChild(n, parcourir);
      if (tag !== "Blocs") pile.pop();
      return;
    }
    ts.forEachChild(n, parcourir);
  })(trouverRetour(sf) ?? sf);

  /* libellé de chaque bloc : premier titre, sinon surtitre */
  for (const b of page.blocs) {
    const t = page.textes.filter((x) => x.bloc === b.id);
    const titre = t.find((x) => x.libelle === "Titre principal" || x.libelle === "Titre de section") ?? t.find((x) => x.libelle === "Sous-titre") ?? t.find((x) => x.libelle === "Surtitre") ?? t[0];
    b.libelle = titre !== undefined ? titre.defaut.slice(0, 80) : "Bloc sans texte";
  }
  return { route, page };
}

/* ---------- exécution ---------- */

const fichiers = pagesDe(DOSSIER_SITE);
let nombreModifies = 0;
for (const f of fichiers) {
  const r = marquer(f);
  if (r.modifie) {
    writeFileSync(f, r.source);
    nombreModifies++;
  }
}

const manifeste = {};
let champs = 0;
for (const f of fichiers) {
  const { route, page } = decrire(f);
  manifeste[route] = page;
  champs += page.textes.length + page.images.length;
}
writeFileSync(path.join(RACINE, "lib", "contenu", "manifeste.json"), JSON.stringify(manifeste, null, 1) + "\n");
console.log(`${nombreModifies} fichier(s) marqué(s), ${Object.keys(manifeste).length} pages décrites, ${champs} champs (textes et images).`);
