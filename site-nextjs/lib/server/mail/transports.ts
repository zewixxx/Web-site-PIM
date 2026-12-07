/* Transports d'envoi : un par mode (CONTACT_MODE). Ajouter un mode = ajouter une entrée à TRANSPORTS.
   « fichier » : message .eml écrit dans DATA_DIR/boite-test, aucun envoi.
   « sendmail » : messagerie locale du serveur, équivalent de mail() de PHP (aucun identifiant ; l'expéditeur
   d'enveloppe est CONTACT_FROM).
   « smtp » : envoi réel par le serveur SMTP (.env). */
import "server-only";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import nodemailer from "nodemailer";
import type { Config, ModeEnvoi } from "../config";
import type { MessageContact } from "./message";

/** Ce dont l'envoi a besoin : remplaçable dans les tests. */
export interface TransportMail {
  envoyer(message: MessageContact): Promise<void>;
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

export function transportFichier(dossierDonnees: string): TransportMail {
  return {
    async envoyer(message) {
      const transport = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "windows" });
      const info = await transport.sendMail(message);
      const brut = info.message;
      if (!Buffer.isBuffer(brut)) throw new Error("message non genere");
      const dossier = path.join(dossierDonnees, "boite-test");
      await mkdir(dossier, { recursive: true, mode: 0o700 });
      const fichier = path.join(dossier, horodatageFichier(message.date) + "-" + randomBytes(3).toString("hex") + ".eml");
      await writeFile(fichier, brut, { mode: 0o600 });
      await chmod(fichier, 0o600);
    },
  };
}

export function transportSendmail(chemin: string): TransportMail {
  return {
    async envoyer(message) {
      if (!/^[\w./-]+$/.test(chemin)) throw new Error("SENDMAIL_PATH invalide");
      await nodemailer.createTransport({ sendmail: true, path: chemin, newline: "unix" }).sendMail(message);
    },
  };
}

export function transportSmtp(smtp: Config["smtp"]): TransportMail {
  return {
    async envoyer(message) {
      if (!smtp.host) throw new Error("SMTP_HOST manquant");
      const transport = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        requireTLS: !smtp.secure,
        auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 30000,
      });
      await transport.sendMail(message);
    },
  };
}

const TRANSPORTS: Record<ModeEnvoi, (cfg: Config) => TransportMail> = {
  fichier: (cfg) => transportFichier(cfg.dossierDonnees),
  sendmail: (cfg) => transportSendmail(cfg.sendmailChemin),
  smtp: (cfg) => transportSmtp(cfg.smtp),
};

/** Transport correspondant au mode configuré. */
export function transportDepuisConfig(cfg: Config): TransportMail {
  return TRANSPORTS[cfg.mode](cfg);
}
