/* Historique des versions publiées : DATA_DIR/contenu/historique/AAAAMMJJTHHMMSSZ.json. */
import "server-only";
import { readFile, readdir, rm } from "node:fs/promises";
import path from "node:path";
import type { Contenu } from "@/lib/contenu/types";
import { config } from "../config";
import { dossierHistorique, normaliserContenu } from "../contenu-lecture";
import { ecrireFichier } from "../ecriture";

async function listeHistorique(): Promise<string[]> {
  try {
    return (await readdir(dossierHistorique())).filter((f) => /^\d{8}T\d{6}Z\.json$/.test(f)).sort().reverse();
  } catch {
    return [];
  }
}

export async function historique(): Promise<{ nom: string; date: string }[]> {
  return (await listeHistorique()).map((nom) => {
    const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z\.json$/.exec(nom);
    return { nom, date: m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : nom };
  });
}

/** Garde une copie du contenu publié avant de le modifier (les plus anciennes copies sont supprimées au-delà de la limite). */
export async function archiver(ancien: Contenu): Promise<void> {
  /* un nom libre : plusieurs publications dans la même seconde n'écrasent aucune archive */
  const existantes = new Set(await listeHistorique());
  const nom = (decalage: number) => new Date(Date.now() + decalage * 1000).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  let decalage = 0;
  while (existantes.has(nom(decalage) + ".json")) decalage++;
  const horodatage = nom(decalage);
  await ecrireFichier(path.join(dossierHistorique(), horodatage + ".json"), JSON.stringify(ancien, null, 1));
  const garder = config().admin.historique;
  for (const vieux of (await listeHistorique()).slice(garder)) await rm(path.join(dossierHistorique(), vieux), { force: true });
}

/** Contenu d'une version archivée, ou null si elle n'existe pas. */
export async function lireArchive(nom: string): Promise<Contenu | null> {
  if (!(await listeHistorique()).includes(nom)) return null;
  return normaliserContenu(JSON.parse(await readFile(path.join(dossierHistorique(), nom), "utf8")));
}
