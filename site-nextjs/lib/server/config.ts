/* Configuration du serveur (formulaire de contact et administration). Les réglages propres à l'hébergement (SMTP, secret,
   mode, compte admin) viennent des variables d'environnement (.env, voir .env.example) ; les seuils anti-spam et de
   sécurité sont ici. Lu uniquement côté serveur. */
import "server-only";
import path from "node:path";

function texte(nom: string, defaut: string): string {
  const v = process.env[nom];
  return v !== undefined && v.trim() !== "" ? v.trim() : defaut;
}

function entier(nom: string, defaut: number): number {
  const v = Number.parseInt(process.env[nom] ?? "", 10);
  return Number.isFinite(v) ? v : defaut;
}

function borne(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export type ModeEnvoi = "smtp" | "fichier" | "sendmail";

export interface Config {
  to: string;
  from: string;
  fromName: string;
  mode: ModeEnvoi;
  hotes: string[];
  secret: string;
  dossierDonnees: string;
  dossierJournaux: string;
  dossierImages: string;
  smtp: { host: string; port: number; secure: boolean; user: string; pass: string };
  sendmailChemin: string;
  delaiMin: number;
  delaiMax: number;
  maxLiens: number;
  limiteIp10min: number;
  limiteIpJour: number;
  limiteGlobaleJour: number;
  tailleMaxOctets: number;
  captcha: { tolerance: number; essais: number; dureeDefi: number; dureePass: number; limite10min: number };
  pageMerci: string;
  pageErreur: string;
  admin: {
    utilisateur: string;
    empreinte: string;
    hotes: string[];
    dureeSession: number;
    inactivite: number;
    echecsMax: number;
    fenetreEchecs: number;
    echecsGlobauxMax: number;
    tailleImageMax: number;
    historique: number;
  };
}

const HOTES_SITE = "www.pim-industrie.com,pim-industrie.com";

function liste(valeur: string): string[] {
  return valeur
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter((h) => h !== "");
}

export function config(): Config {
  /* Le serveur autonome (.next/standalone/server.js) se place dans son propre dossier : les chemins relatifs
     restent calculés depuis le dossier du projet, pour que data/ et logs/ survivent à chaque nouveau build. */
  const cwd = process.cwd();
  const racine =
    path.basename(cwd) === "standalone" && path.basename(path.dirname(cwd)) === ".next" ? path.resolve(cwd, "..", "..") : cwd;
  /* sendmail = messagerie locale du serveur (comme mail() de PHP sur l'hébergement OVH), sans identifiants SMTP */
  const brutMode = texte("CONTACT_MODE", "smtp");
  const mode: ModeEnvoi = brutMode === "fichier" ? "fichier" : brutMode === "sendmail" ? "sendmail" : "smtp";
  const port = entier("SMTP_PORT", 465);
  return {
    to: texte("CONTACT_TO", "info@pim-industrie.fr"),
    from: texte("CONTACT_FROM", "no-reply@pim-industrie.com"),
    fromName: texte("CONTACT_FROM_NAME", "Site web PIM Industrie"),
    /* smtp = envoi réel ; fichier = message enregistré dans DATA_DIR/boite-test (essais, aucun e-mail) */
    mode,
    hotes: liste(texte("CONTACT_HOTES", HOTES_SITE)),
    /* clé de signature : CONTACT_SECRET (32 caractères min.) ou clé générée dans DATA_DIR/cle-secrete.key */
    secret: process.env.CONTACT_SECRET ?? "",
    dossierDonnees: path.resolve(racine, texte("DATA_DIR", "data")),
    dossierJournaux: path.resolve(racine, texte("LOG_DIR", "logs")),
    dossierImages: path.resolve(racine, texte("CAPTCHA_IMAGES_DIR", "private/captcha-images")),
    smtp: {
      host: texte("SMTP_HOST", ""),
      port,
      secure: texte("SMTP_SECURE", port === 465 ? "true" : "false") === "true",
      user: texte("SMTP_USER", ""),
      pass: process.env.SMTP_PASS ?? "",
    },
    sendmailChemin: texte("SENDMAIL_PATH", "/usr/sbin/sendmail"),
    delaiMin: 4, // secondes minimum entre l'affichage du formulaire et l'envoi
    delaiMax: 7200, // jeton valable 2 h
    maxLiens: 3, // au-delà, message refusé
    limiteIp10min: 3, // envois max par adresse IP sur 10 minutes
    limiteIpJour: 10, // envois max par adresse IP sur 24 h
    limiteGlobaleJour: 100, // envois max au total sur 24 h (anti-inondation de la boîte)
    tailleMaxOctets: 64 * 1024,
    captcha: {
      tolerance: 6, // écart accepté, en unités du puzzle (640 de large) : ± 6
      essais: 5, // essais par image ; au-delà, une nouvelle image est proposée
      dureeDefi: borne(entier("CAPTCHA_DUREE_DEFI", 300), 60, 900), // une image est valable 5 minutes par défaut
      dureePass: 900, // le puzzle réussi reste valable 15 minutes pour envoyer le message
      limite10min: 30, // images par adresse IP sur 10 minutes
    },
    pageMerci: "/pages/contact/contact-merci",
    pageErreur: "/pages/contact/contact-erreur",
    admin: {
      utilisateur: texte("ADMIN_USER", "admin"),
      /* empreinte scrypt (voir scripts/admin-mot-de-passe.mjs) ; vide = administration désactivée (/admin répond 404) */
      empreinte: texte("ADMIN_PASSWORD_HASH", ""),
      hotes: liste(texte("ADMIN_HOTES", texte("CONTACT_HOTES", HOTES_SITE))),
      dureeSession: borne(entier("ADMIN_SESSION_HEURES", 12), 1, 72) * 3600, // durée maximale d'une session
      inactivite: 2 * 3600, // session fermée après 2 h sans action
      echecsMax: 5, // échecs de connexion par adresse IP avant blocage
      fenetreEchecs: 900, // fenêtre de comptage et durée du blocage : 15 min
      echecsGlobauxMax: 40, // échecs par heure, toutes adresses confondues
      tailleImageMax: 8 * 1024 * 1024,
      historique: 20, // versions publiées conservées
    },
  };
}
