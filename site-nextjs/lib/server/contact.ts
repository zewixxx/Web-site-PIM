/* Traitement d'une demande de contact, indépendant de HTTP : contrôles dans l'ordre (taille, origine, champs, pot de miel,
   jeton, limites, puzzle, validation, anti-rejeu), puis envoi. La route (app/contact-envoi.php) lit la requête et
   transforme l'issue en réponse ; l'envoi et le journal sont fournis par l'appelant (remplaçables dans un test). */
import "server-only";
import { createHash } from "node:crypto";
import { passConsommer, passValide } from "./captcha";
import { config, type Config } from "./config";
import { egal, maintenant, signer } from "./securite";
import { etat, horodatages } from "./store";
import { CHAMPS_AUTORISES, valider, type Demande } from "./validation";

export const MSG_TECHNIQUE =
  "Le message n’a pas pu être envoyé pour une raison technique. Appelez-nous au 03 88 58 62 00 ou écrivez à info@pim-industrie.fr.";
export const MSG_MERCI = "Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées.";
export const MSG_REFUS_ORIGINE = "Envoi refusé. Merci d’utiliser le formulaire du site.";
const MSG_EXPIRE = "La page a expiré. Rechargez-la (touche F5) puis renvoyez votre message.";
const MSG_TROP_GROS = "Votre envoi est trop volumineux ou incomplet. Raccourcissez votre message et réessayez.";

/** Ce que la route sait de la requête. */
export interface RequeteContact {
  /** Content-Length déclaré (0 si absent) */
  longueur: number;
  /** champs texte et présence de fichiers ; lu seulement si la taille est acceptable */
  lireCorps: () => Promise<{ champs: Record<string, string>; fichiers: boolean }>;
  /** motif de refus du contrôle d'origine, "" si l'origine est acceptée */
  refusOrigine: () => string;
  /** valeur du cookie lié au jeton */
  cookie: string;
  ipHash: () => Promise<string>;
}

/** Ce dont le traitement a besoin pour agir. */
export interface ServicesContact {
  envoyer: (demande: Demande) => Promise<void>;
  noter: (niveau: string, message: string) => Promise<void>;
}

/** Issue d'une demande : message pour le visiteur, code HTTP, champ à signaler. */
export interface Issue {
  ok: boolean;
  message: string;
  code: number;
  champ?: string;
}

const refus = (message: string, code: number, champ?: string): Issue => ({ ok: false, message, code, champ });

const DIX_MINUTES = 600;
const UN_JOUR = 86400;
/** tentatives d'envoi (même refusées) par adresse IP sur 10 minutes, au plus */
const TENTATIVES_MAX_PAR_IP = 20;

/** Jeton signé « horodatage.nonce.signature » lié au cookie : renvoie ses parties, ou null s'il est invalide. */
async function lireJeton(jeton: string | undefined, cookie: string): Promise<string[] | null> {
  const parties = (jeton ?? "").split(".");
  const [horodatage, alea, signature] = parties;
  if (
    parties.length !== 3 ||
    !/^[0-9]+$/.test(horodatage) ||
    !/^[A-Za-z0-9_-]{24}$/.test(alea) ||
    !egal(await signer("jeton|" + horodatage + "|" + alea), signature) ||
    !egal(await signer("cookie|" + alea), cookie)
  ) {
    return null;
  }
  return parties;
}

/** Compte la tentative et dit quelle limite est dépassée ("" : aucune). Fichier « limites » :
 *  « essai:<ip> » = tentatives, « <ip> » = envois réussis de cette adresse, « _global » = tous les envois réussis. */
function verifierLimites(ipKey: string, maintenantS: number, cfg: Config): Promise<string> {
  return etat("limites", (d) => {
    for (const cle of Object.keys(d)) {
      const recents = horodatages(d[cle]).filter((t) => t > maintenantS - UN_JOUR);
      if (recents.length) d[cle] = recents;
      else delete d[cle];
    }
    const tentatives = horodatages(d["essai:" + ipKey]).filter((t) => t > maintenantS - DIX_MINUTES);
    tentatives.push(maintenantS);
    d["essai:" + ipKey] = tentatives;
    if (tentatives.length > TENTATIVES_MAX_PAR_IP) return "essais";
    const envoisDeCetteIp = horodatages(d[ipKey]);
    const envoisTotaux = horodatages(d._global);
    const envoisRecents = envoisDeCetteIp.filter((t) => t > maintenantS - DIX_MINUTES).length;
    if (envoisRecents >= cfg.limiteIp10min || envoisDeCetteIp.length >= cfg.limiteIpJour) return "ip";
    if (envoisTotaux.length >= cfg.limiteGlobaleJour) return "global";
    return "";
  });
}

/** Usage unique du jeton (anti-rejeu) : true s'il a déjà servi. */
function jetonDejaUtilise(aleaJeton: string, maintenantS: number, cfg: Config): Promise<boolean> {
  return etat("jetons-utilises", (d) => {
    for (const cle of Object.keys(d)) {
      const utilise = d[cle];
      if (typeof utilise !== "number" || !Number.isInteger(utilise) || utilise < maintenantS - cfg.delaiMax) delete d[cle];
    }
    const cle = createHash("sha256").update(aleaJeton).digest("hex");
    if (cle in d) return true;
    d[cle] = maintenantS;
    return false;
  });
}

/** Enregistre un envoi réussi dans les compteurs (par IP et global). */
function compterEnvoi(ipKey: string, maintenantS: number): Promise<void> {
  return etat("limites", (d) => {
    d[ipKey] = [...horodatages(d[ipKey]), maintenantS];
    d._global = [...horodatages(d._global), maintenantS];
  });
}

/** Contrôle puis envoie une demande de contact. */
export async function traiterContact(req: RequeteContact, { envoyer, noter }: ServicesContact): Promise<Issue> {
  const cfg = config();

  /* Contrôles de taille (texte seul : aucune pièce jointe acceptée) */
  const taille = req.longueur;
  if (taille <= 0 || taille > cfg.tailleMaxOctets) {
    await noter("refus", "taille requete " + taille);
    return refus(MSG_TROP_GROS, 413);
  }
  const { champs, fichiers } = await req.lireCorps();
  if (Object.keys(champs).length === 0) {
    await noter("refus", "taille requete " + taille);
    return refus(MSG_TROP_GROS, 413);
  }

  /* Contrôle d'origine */
  const origine = req.refusOrigine();
  if (origine) {
    await noter("refus", origine);
    return refus(MSG_REFUS_ORIGINE, 403);
  }

  /* Champs attendus uniquement */
  const autorises: readonly string[] = CHAMPS_AUTORISES;
  if (Object.keys(champs).some((k) => !autorises.includes(k))) {
    await noter("refus", "champ inattendu");
    return refus("Le formulaire envoyé n’est pas valide. Rechargez la page et réessayez.", 400);
  }
  /* Aucune pièce jointe acceptée : toute requête contenant un fichier est refusée (le fichier n'est jamais écrit) */
  if (fichiers) {
    await noter("refus", "fichier joint refuse");
    return refus("Les pièces jointes ne sont pas acceptées par ce formulaire. Envoyez vos fichiers par e-mail à info@pim-industrie.fr.", 400);
  }

  /* Pot de miel : un humain ne voit pas ce champ */
  if ((champs.website ?? "") !== "") {
    await noter("spam", "pot de miel rempli");
    return { ok: true, message: MSG_MERCI, code: 200 }; // faux succès
  }

  /* Jeton signé : délai minimum, expiration, cookie lié, usage unique */
  const jeton = await lireJeton(champs.jeton, req.cookie);
  if (jeton === null) {
    await noter("refus", "jeton invalide ou cookie absent");
    return refus(MSG_EXPIRE, 400);
  }
  const [horodatageJeton, aleaJeton] = jeton;
  const age = maintenant() - Number.parseInt(horodatageJeton, 10);
  if (age < cfg.delaiMin) {
    await noter("spam", "envoi trop rapide " + age + "s");
    return refus("Envoi trop rapide. Patientez quelques secondes puis réessayez.", 429);
  }
  if (age > cfg.delaiMax) {
    await noter("refus", "jeton expire");
    return refus(MSG_EXPIRE, 400);
  }

  /* Limitation de débit (par IP + globale) */
  const ipKey = await req.ipHash();
  const maintenantS = maintenant();
  const limite = await verifierLimites(ipKey, maintenantS, cfg);
  if (limite !== "") {
    await noter("limite", "depassement " + limite);
    return refus("Trop d’envois en peu de temps. Réessayez plus tard, ou écrivez directement à info@pim-industrie.fr.", 429);
  }

  /* Captcha puzzle : laissez-passer signé, non expiré (consommé plus bas, après la validation des champs) */
  const passNonce = await passValide(champs.captcha);
  if (passNonce === null) {
    await noter("refus", "captcha : laissez-passer absent, invalide ou expire");
    return refus("Faites glisser la pièce du puzzle à sa place, puis renvoyez votre message.", 400, "captcha");
  }

  /* Validation des champs (zod) */
  const validation = valider(champs, cfg.maxLiens);
  if (!validation.ok) {
    if (validation.spam) await noter("spam", validation.spam);
    return refus(validation.message, 422, validation.champ);
  }

  /* Captcha : le laissez-passer ne sert qu'une fois */
  if (!(await passConsommer(passNonce))) {
    await noter("refus", "captcha : laissez-passer deja utilise");
    return refus("La vérification a déjà servi. Refaites le puzzle, puis renvoyez votre message.", 400, "captcha");
  }

  if (await jetonDejaUtilise(aleaJeton, maintenantS, cfg)) {
    await noter("refus", "jeton deja utilise");
    return refus("Ce formulaire a déjà été envoyé. Rechargez la page pour envoyer un nouveau message.", 400);
  }

  /* Envoi (ou enregistrement en mode fichier) */
  try {
    await envoyer(validation.demande);
  } catch (e) {
    await noter("erreur", "echec de l envoi (" + (e instanceof Error ? e.message : "inconnu") + ")");
    console.error("[contact] envoi", e);
    return refus(MSG_TECHNIQUE, 500);
  }

  await compterEnvoi(ipKey, maintenantS);
  if (cfg.mode === "fichier") {
    await noter("ok", "mode fichier : message de test enregistre (aucun e-mail envoye)");
    return { ok: true, message: "Aperçu : le formulaire fonctionne. Message de test enregistré dans data/boite-test (aucun e-mail envoyé).", code: 200 };
  }
  await noter("ok", "message envoye");
  return { ok: true, message: MSG_MERCI, code: 200 };
}
