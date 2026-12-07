/* Utilisations d'une image de la médiathèque dans le contenu : où elle apparaît, et la retirer partout. */
import "server-only";
import { DOMAINE_PAR_CLE } from "@/lib/contenu/domaines";
import { ROUTE_IMAGES } from "@/lib/contenu/images";
import { idMedia } from "@/lib/contenu/liens";
import type { Contenu, ContenuPage, ImageModifiee } from "@/lib/contenu/types";
import { mediasDeBlocs, retirerImages } from "@/lib/contenu/valide";
import { sansPhoto } from "./emplacements";
import { imagesDuSite } from "./images-du-site";
import { libelleDe } from "./manifeste";
import { ecrireContenu, lireBrouillon, pageVide, serialiser } from "./stockage";

/** Où une image de la médiathèque est utilisée dans un contenu (pour l'administration). */
export function emplacementsMedia(contenu: Contenu, id: string): { route: string; libelle: string; ou: string }[] {
  const sortie: { route: string; libelle: string; ou: string }[] = [];
  const site = imagesDuSite();
  for (const [route, p] of Object.entries(contenu.pages)) {
    const libelle = libelleDe(route, contenu.pages);
    for (const [k, v] of Object.entries(p.images ?? {})) {
      if ((v.suite ?? []).some((s) => s.media === id)) sortie.push({ route, libelle, ou: `à côté de l’image ${k}` });
      if (v.media !== id) continue;
      if (route === ROUTE_IMAGES) {
        const n = site.get(k)?.usages.length ?? 0;
        sortie.push({ route, libelle: "Photo commune", ou: `remplace ${k.split("/").pop()} (${n} emplacement${n > 1 ? "s" : ""})` });
      } else sortie.push({ route, libelle, ou: `image ${k} (cette page seulement)` });
    }
    for (const [d, v] of Object.entries(p.domaines ?? {})) {
      if (v.media === id) sortie.push({ route, libelle, ou: `photo du volet ${DOMAINE_PAR_ROUTE_LIBELLE(d)}` });
      if (v.vignette?.media === id) sortie.push({ route, libelle, ou: `vignette du domaine ${DOMAINE_PAR_ROUTE_LIBELLE(d)}` });
    }
    for (const sv of p.services ?? []) if (sv.media === id) sortie.push({ route, libelle, ou: `service « ${sv.titre} »` });
    if (mediasDeBlocs(p.ajouts).includes(id)) sortie.push({ route, libelle, ou: "bloc ajouté" });
    if (p.creee?.image !== undefined && idMedia(p.creee.image) === id) sortie.push({ route, libelle, ou: "image de la carte" });
    for (const [cote, logo] of [["en-tête", p.reglages?.entete?.logo], ["pied de page", p.reglages?.pied?.logo]] as const) {
      if (logo !== undefined && idMedia(logo) === id) sortie.push({ route, libelle, ou: `logo (${cote})` });
    }
  }
  return sortie;
}

const DOMAINE_PAR_ROUTE_LIBELLE = (route: string): string => [...DOMAINE_PAR_CLE.values()].find((d) => d.route === route)?.libelle ?? route;

/** Retire une image de la médiathèque de tout le brouillon : chaque emplacement qui l'utilisait revient à sa photo d'origine
 *  (photo commune, photo propre à une page, photo de domaine, service, bloc ajouté, image de carte, logo). Renvoie le nombre
 *  d'utilisations retirées. Le fichier lui-même n'est effacé que lorsque plus aucun contenu (publié, archivé) ne l'utilise. */
export function retirerMediaPartout(id: string): Promise<number> {
  return serialiser(async () => {
    const brouillon = structuredClone(await lireBrouillon());
    let n = 0;
    for (const [route, p0] of Object.entries(brouillon.pages)) {
      const p: ContenuPage = { ...p0 };
      if (p.images !== undefined) {
        const images = { ...p.images };
        for (const [k, v] of Object.entries(images)) {
          let img: ImageModifiee | undefined = v;
          if (v.suite?.some((s) => s.media === id)) {
            const suite = v.suite.filter((s) => s.media !== id);
            n += v.suite.length - suite.length;
            img = { ...v };
            if (suite.length > 0) img.suite = suite;
            else delete img.suite;
          }
          if (img.media === id) {
            img = route === ROUTE_IMAGES ? undefined : sansPhoto(img);
            n++;
          }
          if (img === undefined || Object.keys(img).length === 0) delete images[k];
          else images[k] = img;
        }
        if (Object.keys(images).length > 0) p.images = images;
        else delete p.images;
      }
      if (p.domaines !== undefined) {
        const domaines = { ...p.domaines };
        for (const [d, v] of Object.entries(domaines)) {
          if (v.media !== id && v.vignette?.media !== id) continue;
          const reste = { ...v };
          if (reste.media === id) delete reste.media;
          if (reste.vignette?.media === id) delete reste.vignette;
          domaines[d] = reste;
          n++;
        }
        p.domaines = domaines;
      }
      if (p.services !== undefined) {
        p.services = p.services.map((sv) => {
          if (sv.media !== id) return sv;
          n++;
          const reste = { ...sv };
          delete reste.media;
          delete reste.alt;
          return reste;
        });
      }
      if (p.ajouts !== undefined && mediasDeBlocs(p.ajouts).includes(id)) {
        p.ajouts = p.ajouts.map((b) => ({ ...b, donnees: retirerImages(b.donnees, (src) => idMedia(src) !== id) }));
        n++;
      }
      if (p.creee?.image !== undefined && idMedia(p.creee.image) === id) {
        p.creee = { ...p.creee };
        delete p.creee.image;
        n++;
      }
      if (p.reglages !== undefined) {
        const r = structuredClone(p.reglages);
        if (r.entete?.logo !== undefined && idMedia(r.entete.logo) === id) {
          delete r.entete.logo;
          n++;
        }
        if (r.pied?.logo !== undefined && idMedia(r.pied.logo) === id) {
          delete r.pied.logo;
          n++;
        }
        p.reglages = r;
      }
      if (pageVide(p)) delete brouillon.pages[route];
      else brouillon.pages[route] = p;
    }
    if (n > 0) await ecrireContenu("brouillon", brouillon);
    return n;
  });
}
