/* Construction et envoi de l'e-mail de contact (nodemailer).
   Mode « smtp » : envoi réel par le serveur SMTP (.env). Mode « fichier » : message .eml écrit dans DATA_DIR/boite-test, aucun envoi.
   Expéditeur fixe (CONTACT_FROM), Reply-To = adresse du visiteur (déjà validée, sans CR/LF). */
import "server-only";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import nodemailer from "nodemailer";
import { z } from "zod";
import { config } from "./config";
import { SUJETS, type Demande } from "./validation";

/** Date « d/m/Y à H:i » à l'heure de Paris */
function dateCourte(d: Date): string {
  const p = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const v = (t: Intl.DateTimeFormatPartTypes): string => p.find((x) => x.type === t)?.value ?? "";
  return `${v("day")}/${v("month")}/${v("year")} à ${v("hour")}:${v("minute")}`;
}

function horodatageFichier(d: Date): string {
  const p = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const v = (t: Intl.DateTimeFormatPartTypes): string => p.find((x) => x.type === t)?.value ?? "";
  return `${v("year")}${v("month")}${v("day")}-${v("hour")}${v("minute")}${v("second")}`;
}

export function corps(dm: Demande, quand: Date): string {
  const trait = "-".repeat(60);
  return (
    "Nouvelle demande envoyée depuis le formulaire de contact du site www.pim-industrie.com\n" +
    trait + "\n" +
    "Nom        : " + dm.name + "\n" +
    "Société    : " + (dm.company !== "" ? dm.company : "(non renseignée)") + "\n" +
    "E-mail     : " + dm.email + "\n" +
    "Téléphone  : " + dm.tel + "\n" +
    "Projet     : " + SUJETS[dm.world] + "\n" +
    trait + "\n" +
    "Message :\n\n" + dm.message + "\n\n" +
    trait + "\n" +
    "Pour répondre, utilisez simplement « Répondre » : la réponse ira à " + dm.email + ".\n" +
    "Envoyé le " + dateCourte(quand) + ". Ne communiquez jamais de mot de passe ou de coordonnées bancaires en réponse à un message non vérifié.\n"
  );
}

/** Envoie (ou enregistre) le message. Lève une erreur en cas d'échec ou de configuration invalide. */
export async function envoyer(dm: Demande): Promise<void> {
  const cfg = config();
  const adresse = z.email();
  if (!adresse.safeParse(cfg.from).success || !adresse.safeParse(cfg.to).success) throw new Error("config e-mail invalide");
  const domaineFrom = cfg.from.slice(cfg.from.indexOf("@") + 1);
  const quand = new Date();
  const entetes: Record<string, string> = {
    "X-Auto-Response-Suppress": "All",
    "Auto-Submitted": "auto-generated",
  };
  const replyTo = dm.email.replace(/[\r\n]/g, "");
  const sujet = "[Site web] Demande de contact - " + SUJETS[dm.world];
  // Dernière barrière anti-injection : aucun en-tête ne doit contenir CR ou LF
  for (const v of [replyTo, sujet, cfg.from, cfg.fromName, cfg.to, ...Object.keys(entetes), ...Object.values(entetes)]) {
    if (/[\r\n]/.test(v)) throw new Error("injection en-tete detectee");
  }
  const message = {
    from: { name: cfg.fromName, address: cfg.from },
    to: cfg.to,
    replyTo,
    subject: sujet,
    text: corps(dm, quand),
    textEncoding: "base64" as const,
    messageId: "<" + randomBytes(16).toString("hex") + "@" + domaineFrom + ">",
    date: quand,
    headers: entetes,
    envelope: { from: cfg.from, to: cfg.to }, // les retours d'erreur vont à l'expéditeur
  };

  if (cfg.mode === "fichier") {
    const transport = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "windows" });
    const info = await transport.sendMail(message);
    const brut = info.message;
    if (!Buffer.isBuffer(brut)) throw new Error("message non genere");
    const dossier = path.join(cfg.dossierDonnees, "boite-test");
    await mkdir(dossier, { recursive: true, mode: 0o700 });
    const fichier = path.join(dossier, horodatageFichier(quand) + "-" + randomBytes(3).toString("hex") + ".eml");
    await writeFile(fichier, brut, { mode: 0o600 });
    await chmod(fichier, 0o600);
    return;
  }

  /* Messagerie locale du serveur : équivalent de mail() de PHP (aucun identifiant ; l'expéditeur d'enveloppe est CONTACT_FROM, comme « -f ») */
  if (cfg.mode === "sendmail") {
    if (!/^[\w./-]+$/.test(cfg.sendmailChemin)) throw new Error("SENDMAIL_PATH invalide");
    await nodemailer.createTransport({ sendmail: true, path: cfg.sendmailChemin, newline: "unix" }).sendMail(message);
    return;
  }

  if (!cfg.smtp.host) throw new Error("SMTP_HOST manquant");
  const transport = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    requireTLS: !cfg.smtp.secure,
    auth: cfg.smtp.user ? { user: cfg.smtp.user, pass: cfg.smtp.pass } : undefined,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
  });
  await transport.sendMail(message);
}
