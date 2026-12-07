/* Construction de l'e-mail de contact : texte du message et en-têtes.
   Expéditeur fixe (CONTACT_FROM), Reply-To = adresse du visiteur (déjà validée, sans CR/LF). */
import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { Config } from "../config";
import { SUJETS, type Demande } from "../validation";

/** Message prêt à envoyer (format nodemailer). */
export interface MessageContact {
  from: { name: string; address: string };
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  textEncoding: "base64";
  messageId: string;
  date: Date;
  headers: Record<string, string>;
  envelope: { from: string; to: string };
}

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

/** Construit le message. Lève une erreur si la configuration est invalide ou si un en-tête contient CR/LF. */
export function construireMessage(dm: Demande, cfg: Pick<Config, "from" | "fromName" | "to">, quand: Date): MessageContact {
  const adresse = z.email();
  if (!adresse.safeParse(cfg.from).success || !adresse.safeParse(cfg.to).success) throw new Error("config e-mail invalide");
  const domaineFrom = cfg.from.slice(cfg.from.indexOf("@") + 1);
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
  return {
    from: { name: cfg.fromName, address: cfg.from },
    to: cfg.to,
    replyTo,
    subject: sujet,
    text: corps(dm, quand),
    textEncoding: "base64",
    messageId: "<" + randomBytes(16).toString("hex") + "@" + domaineFrom + ">",
    date: quand,
    headers: entetes,
    envelope: { from: cfg.from, to: cfg.to }, // les retours d'erreur vont à l'expéditeur
  };
}
