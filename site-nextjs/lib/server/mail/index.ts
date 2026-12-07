/* Envoi de l'e-mail de contact : construit le message (message.ts) puis le confie au transport du mode
   configuré (transports.ts). Le transport peut être fourni, par exemple pour un test. */
import "server-only";
import { config } from "../config";
import type { Demande } from "../validation";
import { construireMessage } from "./message";
import { transportDepuisConfig, type TransportMail } from "./transports";

export { corps, type MessageContact } from "./message";
export type { TransportMail } from "./transports";

/** Envoie (ou enregistre) le message. Lève une erreur en cas d'échec ou de configuration invalide. */
export async function envoyer(dm: Demande, transport?: TransportMail): Promise<void> {
  const cfg = config();
  const message = construireMessage(dm, cfg, new Date());
  await (transport ?? transportDepuisConfig(cfg)).envoyer(message);
}
