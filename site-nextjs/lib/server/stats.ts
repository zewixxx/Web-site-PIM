/* Statistiques de fréquentation maison, sans cookie ni donnée personnelle : par jour, nombre de visites, de visiteurs
   (empreinte quotidienne non réversible, supprimée avec le jour), pages vues et sites d'origine. Stockées dans DATA_DIR/stats.json. */
import "server-only";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "./config";
import { ipHash } from "./securite";
import { etat } from "./store";

/** Compteurs d'un jour dans stats.json (clés courtes : format du fichier, gardé tel quel pour ne pas perdre l'historique). */
interface Jour {
  /** visites (pages vues) */
  v: number;
  /** visiteurs uniques */
  u: number;
  /** vues par page (chemin -> nombre) */
  p: Record<string, number>;
  /** visites par site d'origine (référent -> nombre) */
  r: Record<string, number>;
}
interface Fichier {
  jours?: Record<string, Jour>;
  /** empreintes des visiteurs du jour en cours (pour compter les visiteurs uniques), effacées le lendemain */
  vus?: Record<string, string[]>;
}

const CONSERVATION_JOURS = 395; // 13 mois au plus (recommandation CNIL), annoncé dans « Protection des données »
/** visiteurs distincts comptés par jour, au plus (borne la taille du fichier) */
const VISITEURS_MAX = 20000;
/** sites d'origine distincts gardés par jour, au plus */
const ORIGINES_MAX = 60;
/** empreinte quotidienne d'un visiteur : 12 caractères hexadécimaux */
const EMPREINTE_VISITEUR_LONGUEUR = 12;
const UN_JOUR_MS = 86_400_000;
const jourParis = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(d);

export async function enregistrerVue(headers: Headers, chemin: string, origine: string): Promise<void> {
  const maintenant = new Date();
  const jour = jourParis(maintenant);
  const empreinte = createHash("sha256")
    .update((await ipHash(headers)) + (headers.get("user-agent") ?? "") + jour)
    .digest("hex")
    .slice(0, EMPREINTE_VISITEUR_LONGUEUR);
  const limite = jourParis(new Date(maintenant.getTime() - CONSERVATION_JOURS * UN_JOUR_MS));
  await etat("stats", (d) => {
    const fichier = d as unknown as Fichier;
    const jours = (fichier.jours ??= {});
    const vus = (fichier.vus ??= {});
    const compteurs = (jours[jour] ??= { v: 0, u: 0, p: {}, r: {} });
    compteurs.v++;
    const visiteursDuJour = (vus[jour] ??= []);
    if (!visiteursDuJour.includes(empreinte) && visiteursDuJour.length < VISITEURS_MAX) {
      visiteursDuJour.push(empreinte);
      compteurs.u++;
    }
    compteurs.p[chemin] = (compteurs.p[chemin] ?? 0) + 1;
    const source = origine === "" ? "(accès direct)" : origine;
    if (Object.hasOwn(compteurs.r, source) || Object.keys(compteurs.r).length < ORIGINES_MAX) compteurs.r[source] = (compteurs.r[source] ?? 0) + 1;
    for (const date of Object.keys(jours)) if (date < limite) delete jours[date];
    for (const date of Object.keys(vus)) if (date !== jour) delete vus[date];
  });
}

/** pages et sites d'origine les plus fréquents montrés dans l'administration */
const PAGES_AFFICHEES = 10;
const SOURCES_AFFICHEES = 8;

export interface Statistiques {
  /** par jour : v = visites, u = visiteurs uniques */
  jours: { date: string; v: number; u: number }[];
  visites: number;
  visiteurs: number;
  precedentVisites: number;
  precedentVisiteurs: number;
  pages: [string, number][];
  sources: [string, number][];
}

/** Statistiques des `nb` derniers jours (aujourd'hui compris) et totaux des `nb` jours précédents. */
export async function statistiques(nb: number): Promise<Statistiques> {
  let fichier: Fichier = {};
  try {
    fichier = JSON.parse(await readFile(path.join(config().dossierDonnees, "stats.json"), "utf8")) as Fichier;
  } catch {
    /* aucune visite enregistrée pour le moment */
  }
  const jours = fichier.jours ?? {};
  const maintenant = Date.now();
  /** date (AAAA-MM-JJ, heure de Paris) d'il y a « joursEnArriere » jours */
  const dateIlYA = (joursEnArriere: number) => jourParis(new Date(maintenant - joursEnArriere * UN_JOUR_MS));
  const serie = Array.from({ length: nb }, (_, rang) => {
    const date = dateIlYA(nb - 1 - rang);
    return { date, v: jours[date]?.v ?? 0, u: jours[date]?.u ?? 0 };
  });
  const precedent = Array.from({ length: nb }, (_, rang) => jours[dateIlYA(nb + rang)]);
  const cumul = (totaux: Record<string, number>, ajout: Record<string, number> | undefined) => {
    for (const [cle, nombre] of Object.entries(ajout ?? {})) totaux[cle] = (totaux[cle] ?? 0) + nombre;
  };
  const pages: Record<string, number> = {};
  const sources: Record<string, number> = {};
  for (const s of serie) {
    cumul(pages, jours[s.date]?.p);
    cumul(sources, jours[s.date]?.r);
  }
  const lesPlusFrequents = (totaux: Record<string, number>, combien: number): [string, number][] => Object.entries(totaux).sort((a, b) => b[1] - a[1]).slice(0, combien);
  return {
    jours: serie,
    visites: serie.reduce((t, s) => t + s.v, 0),
    visiteurs: serie.reduce((t, s) => t + s.u, 0),
    precedentVisites: precedent.reduce((t, j) => t + (j?.v ?? 0), 0),
    precedentVisiteurs: precedent.reduce((t, j) => t + (j?.u ?? 0), 0),
    pages: lesPlusFrequents(pages, PAGES_AFFICHEES),
    sources: lesPlusFrequents(sources, SOURCES_AFFICHEES),
  };
}
