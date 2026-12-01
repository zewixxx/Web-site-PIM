/* Vérification et mise en forme (synchrones, sans accès au disque) de tout ce que l'administration enregistre :
   blocs, réglages du site, fiche d'une page créée. Utilisée à l'écriture (routes /admin/api) et à la lecture du
   contenu sur le disque : le site public ne rend jamais autre chose que des données qui ont passé ces règles. */
import { champsCommuns, nouvelIdBloc, TYPE_PAR_ID, type Champ } from "./blocs";
import { idMedia, imageValide, lienValide, videoIntegrable } from "./liens";
import { COULEUR_ORIGINE, REGLAGES_ORIGINE, type ColonnePied, type ItemMenu, type LienMenu, type Reglages } from "./reglages";
import { BLOCS_MAX, ID_BLOC, LONGUEUR_ALT_MAX, LONGUEUR_TITRE_MAX, nettoyerTexte, type BlocPerso, type DonneesBloc, type MetaCreee } from "./types";

export function estObjet(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

const ligne = (v: unknown, max: number): string => (nettoyerTexte(v, max) ?? "").replace(/\s+/g, " ").trim();

/* ---------- blocs ---------- */

function normaliserChamp(c: Champ, v: unknown): unknown {
  switch (c.type) {
    case "texte": {
      const t = c.k === "ancre" ? ligne(v, c.max ?? 40).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : ligne(v, c.max ?? 300);
      return t !== "" || v !== undefined ? t : (c.defaut ?? "");
    }
    case "zone":
    case "riche": {
      const t = nettoyerTexte(v, c.max ?? 2000);
      return t === null ? (c.defaut ?? "") : t;
    }
    case "choix":
      return typeof v === "string" && c.options.some(([valeur]) => valeur === v) ? v : c.defaut;
    case "nombre": {
      const n = typeof v === "number" && Number.isFinite(v) ? v : c.defaut;
      const borne = Math.min(c.max, Math.max(c.min, n));
      return c.pas !== undefined && c.pas >= 1 ? Math.round(borne) : borne;
    }
    case "case":
      return typeof v === "boolean" ? v : c.defaut;
    case "image": {
      if (!estObjet(v)) return undefined;
      const src = imageValide(v.src);
      if (src === "") return undefined;
      return { src, alt: ligne(v.alt, LONGUEUR_ALT_MAX) };
    }
    case "lien":
      return lienValide(v);
    case "groupe":
      return ligne(v, 60);
    case "liste": {
      if (!Array.isArray(v)) return [];
      return v.slice(0, c.max).map((item) => normaliserDonnees(c.champs, item));
    }
  }
}

/** Ne garde que les champs décrits, avec la bonne forme ; un champ absent reçoit sa valeur par défaut. */
export function normaliserDonnees(champs: readonly Champ[], brut: unknown): DonneesBloc {
  const source = estObjet(brut) ? brut : {};
  const sortie: DonneesBloc = {};
  for (const c of champs) {
    const v = normaliserChamp(c, source[c.k]);
    if (v !== undefined) sortie[c.k] = v;
  }
  return sortie;
}

/** Bloc vérifié, ou null si son type est inconnu. L'identifiant est conservé s'il est valide, sinon « » (à renouveler par l'appelant). */
export function normaliserBloc(brut: unknown): BlocPerso | null {
  if (!estObjet(brut) || typeof brut.type !== "string") return null;
  const type = TYPE_PAR_ID.get(brut.type);
  if (type === undefined) return null;
  const donnees = normaliserDonnees([...type.champs, ...champsCommuns(type)], brut.donnees);
  if (type.id === "video" && typeof donnees.url === "string" && videoIntegrable(donnees.url) === "") donnees.url = "";
  return { id: typeof brut.id === "string" && ID_BLOC.test(brut.id) ? brut.id : "", type: type.id, donnees };
}

/** Liste de blocs vérifiée (identifiants uniques) ; null si elle est trop longue ou mal formée. */
export function normaliserAjouts(brut: unknown): BlocPerso[] | null {
  if (!Array.isArray(brut) || brut.length > BLOCS_MAX) return null;
  const vus = new Set<string>();
  const blocs: BlocPerso[] = [];
  for (const entree of brut) {
    const bloc = normaliserBloc(entree);
    if (bloc === null) continue;
    let id = bloc.id;
    while (id === "" || vus.has(id)) id = nouvelIdBloc();
    vus.add(id);
    blocs.push({ ...bloc, id });
  }
  return blocs;
}

/** Sources d'image (/media/… et /img/…) utilisées dans des données de bloc. */
export function imagesDeDonnees(valeur: unknown, sortie: string[] = []): string[] {
  if (Array.isArray(valeur)) valeur.forEach((v) => imagesDeDonnees(v, sortie));
  else if (estObjet(valeur)) {
    if (typeof valeur.src === "string" && imageValide(valeur.src) !== "") sortie.push(valeur.src);
    Object.values(valeur).forEach((v) => imagesDeDonnees(v, sortie));
  }
  return sortie;
}

/** Retire des données de bloc les images dont `existe` répond faux. */
export function retirerImages<T>(valeur: T, existe: (src: string) => boolean): T {
  if (Array.isArray(valeur)) return valeur.map((v) => retirerImages(v, existe)) as T;
  if (estObjet(valeur)) {
    const sortie: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valeur)) {
      if (estObjet(v) && typeof v.src === "string" && imageValide(v.src) !== "" && !existe(v.src)) continue;
      sortie[k] = retirerImages(v, existe);
    }
    return sortie as T;
  }
  return valeur;
}

/** Identifiants des images envoyées dont dépendent des blocs. */
export function mediasDeBlocs(blocs: readonly BlocPerso[] | undefined): string[] {
  return (blocs ?? []).flatMap((b) => imagesDeDonnees(b.donnees).flatMap((src) => idMedia(src) ?? []));
}

/* ---------- fiche d'une page créée ---------- */

export function normaliserCreee(brut: unknown, existante?: MetaCreee): MetaCreee | null {
  if (!estObjet(brut)) return existante ?? null;
  const titre = ligne(brut.titre, LONGUEUR_TITRE_MAX);
  if (titre === "") return existante ?? null;
  const meta: MetaCreee = {
    titre,
    modele: brut.modele === "produit" || (brut.modele === undefined && existante?.modele === "produit") ? "produit" : "page",
    groupe: ligne(brut.groupe, 60),
    cree: existante?.cree ?? (typeof brut.cree === "string" && !Number.isNaN(Date.parse(brut.cree)) ? brut.cree : new Date().toISOString()),
  };
  const resume = ligne(brut.resume, 300);
  if (resume !== "") meta.resume = resume;
  const image = imageValide(brut.image);
  if (image !== "") meta.image = image;
  if (brut.noindex === true) meta.noindex = true;
  return meta;
}

/* ---------- réglages du site ---------- */

function lienMenu(v: unknown): LienMenu | null {
  if (!estObjet(v)) return null;
  const texte = ligne(v.texte, 60);
  const href = lienValide(v.href);
  return texte !== "" && href !== "" ? { texte, href } : null;
}

const lienMenus = (v: unknown, max: number): LienMenu[] => (Array.isArray(v) ? v.slice(0, max).flatMap((x) => lienMenu(x) ?? []) : []);

function itemMenu(v: unknown): ItemMenu | null {
  const base = lienMenu(v);
  if (base === null || !estObjet(v)) return null;
  const item: ItemMenu = { ...base };
  if (typeof v.actif === "string" && /^[a-z-]{1,20}$/.test(v.actif)) item.actif = v.actif;
  const enfants = lienMenus(v.enfants, 12);
  if (enfants.length > 0) item.enfants = enfants;
  return item;
}

const identique = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Réglages vérifiés ; une valeur identique à celle d'origine n'est pas conservée (seules les différences sont enregistrées). */
export function normaliserReglages(brut: unknown): Reglages {
  const sortie: Reglages = {};
  if (!estObjet(brut)) return sortie;
  const o = REGLAGES_ORIGINE;

  if (estObjet(brut.entete)) {
    const e = brut.entete;
    const entete: NonNullable<Reglages["entete"]> = {};
    if (Array.isArray(e.menu)) {
      const menu = e.menu.slice(0, 12).flatMap((x) => itemMenu(x) ?? []);
      if (menu.length > 0 && !identique(menu, o.entete.menu)) entete.menu = menu;
    }
    const bouton = lienMenu(e.bouton);
    if (bouton !== null && !identique(bouton, o.entete.bouton)) entete.bouton = bouton;
    const telephone = lienMenu(e.telephone);
    if (telephone !== null && !identique(telephone, o.entete.telephone)) entete.telephone = telephone;
    const logo = imageValide(e.logo);
    if (logo !== "" && logo !== o.entete.logo) entete.logo = logo;
    if (Object.keys(entete).length > 0) sortie.entete = entete;
  }

  if (estObjet(brut.pied)) {
    const p = brut.pied;
    const pied: NonNullable<Reglages["pied"]> = {};
    if (Array.isArray(p.adresse)) {
      const adresse = p.adresse.slice(0, 5).map((l) => ligne(l, 80)).filter((l) => l !== "");
      if (adresse.length > 0 && !identique(adresse, o.pied.adresse)) pied.adresse = adresse;
    }
    if (Array.isArray(p.contacts)) {
      const contacts = lienMenus(p.contacts, 10);
      if (!identique(contacts, o.pied.contacts)) pied.contacts = contacts;
    }
    if (Array.isArray(p.colonnes)) {
      const colonnes: ColonnePied[] = p.colonnes.slice(0, 6).flatMap((c) => {
        if (!estObjet(c)) return [];
        const titre = ligne(c.titre, 40);
        return titre === "" ? [] : [{ titre, liens: lienMenus(c.liens, 14) }];
      });
      if (!identique(colonnes, o.pied.colonnes)) pied.colonnes = colonnes;
    }
    const signature = ligne(p.signature, 200);
    if (typeof p.signature === "string" && signature !== o.pied.signature) pied.signature = signature;
    const copyright = ligne(p.copyright, 200);
    if (typeof p.copyright === "string" && copyright !== o.pied.copyright) pied.copyright = copyright;
    if (Array.isArray(p.legaux)) {
      const legaux = lienMenus(p.legaux, 10);
      if (!identique(legaux, o.pied.legaux)) pied.legaux = legaux;
    }
    const logo = imageValide(p.logo);
    if (logo !== "" && logo !== o.pied.logo) pied.logo = logo;
    if (Object.keys(pied).length > 0) sortie.pied = pied;
  }

  if (estObjet(brut.theme) && typeof brut.theme.couleur === "string") {
    const couleur = brut.theme.couleur.trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(couleur) && couleur !== COULEUR_ORIGINE) sortie.theme = { couleur };
  }
  return sortie;
}
