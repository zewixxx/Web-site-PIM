/* Statistiques de fréquentation maison, sans cookie ni donnée personnelle : par jour, nombre de visites, de visiteurs
   (empreinte quotidienne non réversible, supprimée avec le jour), pages vues et sites d'origine. Stockées dans DATA_DIR/stats.json. */
import "server-only";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "./config";
import { ipHash } from "./securite";
import { etat } from "./store";

interface Jour {
  v: number;
  u: number;
  p: Record<string, number>;
  r: Record<string, number>;
}
interface Fichier {
  jours?: Record<string, Jour>;
  vus?: Record<string, string[]>;
}

const CONSERVATION_JOURS = 395; // 13 mois au plus (recommandation CNIL), annoncé dans « Protection des données »
const VISITEURS_MAX = 20000;
const jourParis = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(d);

export async function enregistrerVue(headers: Headers, chemin: string, origine: string): Promise<void> {
  const maintenant = new Date();
  const jour = jourParis(maintenant);
  const empreinte = createHash("sha256")
    .update((await ipHash(headers)) + (headers.get("user-agent") ?? "") + jour)
    .digest("hex")
    .slice(0, 12);
  const limite = jourParis(new Date(maintenant.getTime() - CONSERVATION_JOURS * 86400000));
  await etat("stats", (d) => {
    const f = d as unknown as Fichier;
    const jours = (f.jours ??= {});
    const vus = (f.vus ??= {});
    const j = (jours[jour] ??= { v: 0, u: 0, p: {}, r: {} });
    j.v++;
    const liste = (vus[jour] ??= []);
    if (!liste.includes(empreinte) && liste.length < VISITEURS_MAX) {
      liste.push(empreinte);
      j.u++;
    }
    j.p[chemin] = (j.p[chemin] ?? 0) + 1;
    const cle = origine === "" ? "(accès direct)" : origine;
    if (Object.hasOwn(j.r, cle) || Object.keys(j.r).length < 60) j.r[cle] = (j.r[cle] ?? 0) + 1;
    for (const k of Object.keys(jours)) if (k < limite) delete jours[k];
    for (const k of Object.keys(vus)) if (k !== jour) delete vus[k];
  });
}

export interface Statistiques {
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
  let f: Fichier = {};
  try {
    f = JSON.parse(await readFile(path.join(config().dossierDonnees, "stats.json"), "utf8")) as Fichier;
  } catch {
    /* aucune visite enregistrée pour le moment */
  }
  const jours = f.jours ?? {};
  const maintenant = Date.now();
  const date = (i: number) => jourParis(new Date(maintenant - i * 86400000));
  const serie = Array.from({ length: nb }, (_, k) => {
    const dte = date(nb - 1 - k);
    return { date: dte, v: jours[dte]?.v ?? 0, u: jours[dte]?.u ?? 0 };
  });
  const precedent = Array.from({ length: nb }, (_, k) => jours[date(nb + k)]);
  const cumul = (m: Record<string, number>, ajout: Record<string, number> | undefined) => {
    for (const [cle, n] of Object.entries(ajout ?? {})) m[cle] = (m[cle] ?? 0) + n;
  };
  const pages: Record<string, number> = {};
  const sources: Record<string, number> = {};
  for (const s of serie) {
    cumul(pages, jours[s.date]?.p);
    cumul(sources, jours[s.date]?.r);
  }
  const trier = (m: Record<string, number>, n: number): [string, number][] => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  return {
    jours: serie,
    visites: serie.reduce((t, s) => t + s.v, 0),
    visiteurs: serie.reduce((t, s) => t + s.u, 0),
    precedentVisites: precedent.reduce((t, j) => t + (j?.v ?? 0), 0),
    precedentVisiteurs: precedent.reduce((t, j) => t + (j?.u ?? 0), 0),
    pages: trier(pages, 10),
    sources: trier(sources, 8),
  };
}
