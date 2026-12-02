// Photo -> visuel sur fond blanc, bords fondus dans le blanc, format fixe (par défaut 1600x1000 = 16:10).
//   node fond-blanc.cjs <racine du projet> <entrée> <sortie.webp> [largeur=1600] [hauteur=1000] [marge de fondu=40]
// Écrit <sortie>.webp et <sortie>-800.webp (moitié de la taille).
const sharp = require(process.argv[2] + "/node_modules/sharp");
const [, , , entree, sortie, lArg, hArg, mArg] = process.argv;
const L = Number(lArg || 1600), H = Number(hArg || 1000), marge = Number(mArg || 40);
(async () => {
  const meta = await sharp(entree).metadata();
  const h = Math.round(H * 0.94);
  const l = Math.min(L, Math.round((meta.width / meta.height) * h));
  const hh = l === L ? Math.round((meta.height / meta.width) * L) : h;
  const photo = await sharp(entree).rotate().resize(l, hh, { kernel: "lanczos3" }).normalise({ lower: 0.5, upper: 99.5 }).modulate({ saturation: 1.05, brightness: 1.03 }).sharpen({ sigma: 0.9, m1: 0.7, m2: 1.6 }).ensureAlpha().png().toBuffer();
  const masque = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${hh}"><defs><filter id="f"><feGaussianBlur stdDeviation="${marge / 2}"/></filter></defs><rect x="${marge}" y="${marge}" width="${l - 2 * marge}" height="${hh - 2 * marge}" fill="#fff" filter="url(#f)"/></svg>`);
  const fondue = await sharp(photo).composite([{ input: masque, blend: "dest-in" }]).png().toBuffer();
  const total = await sharp({ create: { width: L, height: H, channels: 3, background: "#ffffff" } })
    .composite([{ input: fondue, left: Math.round((L - l) / 2), top: Math.round((H - hh) / 2) }])
    .png()
    .toBuffer();
  await sharp(total).webp({ quality: 90, effort: 5 }).toFile(sortie);
  await sharp(total).resize(Math.round(L / 2), Math.round(H / 2)).webp({ quality: 88 }).toFile(sortie.replace(/\.webp$/, "-800.webp"));
  console.log("ok", l + "x" + hh, "sur", L + "x" + H);
})();
