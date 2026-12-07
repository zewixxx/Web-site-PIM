/* Validation des champs du formulaire (zod), règle par règle :
   premier champ en erreur = message renvoyé au visiteur (422 + nom du champ). */
import "server-only";
import { z } from "zod";

export const SUJETS = {
  industrie: "Industrie : clavier, circuit, face avant, plaque métal",
  "luxe-plv": "Luxe & PLV : étiquette, insert, présentoir",
  particulier: "Une demande de particulier",
  candidature: "Une candidature",
  autre: "Autre demande",
} as const;
export type Sujet = keyof typeof SUJETS;

/** Champs acceptés (tout autre champ = formulaire refusé) */
export const CHAMPS_AUTORISES = ["name", "company", "email", "tel", "world", "message", "website", "jeton", "captcha"] as const;

const longueur = (v: string): number => Array.from(v).length;

/** Texte sur une ligne : sans caractères de contrôle ni caractères invisibles/bidirectionnels */
export function ligne(v: string): string {
  return v
    .replace(/[\x00-\x1F\x7F\u2028\u2029\u200B-\u200F\u202A-\u202E\u2066-\u2069]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Texte multiligne : garde les retours à la ligne, supprime les autres caractères de contrôle */
export function texteMultiligne(v: string): string {
  return v
    .replace(/\r\n|\r/g, "\n")
    .replace(/[\x00-\x08\x0B-\x1F\x7F\u2028\u2029\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

/** Téléphone (obligatoire) : même règle que le navigateur (lib/client/contact.ts, telValide) */
export function telValide(tel: string): boolean {
  if (!/^\+?[0-9 .()/-]{8,29}$/.test(tel)) return false;
  /** chiffres seuls du numéro */
  let chiffres = tel.replace(/\D/g, "");
  if (tel.charAt(0) === "+" || chiffres.startsWith("00")) {
    if (chiffres.startsWith("00")) chiffres = chiffres.slice(2);
    return /^[1-9][0-9]{7,14}$/.test(chiffres);
  }
  if (chiffres !== "" && chiffres.charAt(0) === "0") return chiffres.length === 10 && chiffres.charAt(1) !== "0";
  return chiffres.length >= 8 && chiffres.length <= 15;
}

const chaine = z.string().refine((v) => v.isWellFormed());

function schemas(maxLiens: number) {
  return {
    name: chaine
      .transform(ligne)
      .refine((v) => longueur(v) >= 2 && longueur(v) <= 100, "Indiquez votre nom et prénom (2 à 100 caractères).")
      .refine((v) => !/https?:|www\.|[<>{}[\]\\@]/iu.test(v), "Le nom contient des caractères non autorisés."),
    company: chaine
      .transform(ligne)
      .refine((v) => longueur(v) <= 120, "Le nom de société est trop long (120 caractères maximum).")
      .refine((v) => !/https?:|[<>{}]/iu.test(v), "Le nom de société contient des caractères non autorisés."),
    email: z
      .string()
      .transform((v) => v.trim())
      .refine(
        (v) => v !== "" && Buffer.byteLength(v) <= 254 && !/[\x00-\x20\x7F,;:<>"\\]/.test(v) && z.email().safeParse(v).success,
        "Indiquez une adresse e-mail valide.",
      ),
    tel: chaine
      .transform(ligne)
      .refine((v) => v !== "" && longueur(v) <= 30, "Indiquez votre numéro de téléphone, pour que nous puissions vous rappeler.")
      .refine(telValide, "Le numéro de téléphone n’est pas valide : par exemple 03 88 58 62 00, ou +33 3 88 58 62 00 depuis l’étranger."),
    world: z.enum(Object.keys(SUJETS) as [Sujet, ...Sujet[]], "Choisissez le type de projet dans la liste."),
    message: chaine
      .transform(texteMultiligne)
      .refine((v) => longueur(v) >= 10 && longueur(v) <= 5000, "Votre message doit faire entre 10 et 5 000 caractères.")
      .refine((v) => (v.match(/(https?:\/\/|www\.)/gi) ?? []).length <= maxLiens, "Votre message contient trop de liens. Retirez-les ou envoyez-les par e-mail.")
      .refine((v) => !/<\s*(a|script|iframe|img)\b|\[url[=\]]/i.test(v), "Le message ne doit pas contenir de code HTML."),
  };
}

export interface Demande {
  name: string;
  company: string;
  email: string;
  tel: string;
  world: Sujet;
  message: string;
}

export type Resultat = { ok: true; demande: Demande } | { ok: false; champ: keyof Demande; message: string; spam: string };

/** Valide champ par champ ; valeurs absentes : name/email/message → erreur, company/tel → "", world → "autre". */
export function valider(champs: Record<string, string>, maxLiens: number): Resultat {
  const regles = schemas(maxLiens);
  const valeurs: Record<keyof Demande, string | undefined> = {
    name: champs.name,
    company: champs.company ?? "",
    email: champs.email,
    tel: champs.tel ?? "",
    world: champs.world ?? "autre",
    message: champs.message,
  };
  const ordre: (keyof Demande)[] = ["name", "company", "email", "tel", "world", "message"];
  const sortie: Partial<Demande> = {};
  for (const champ of ordre) {
    const resultat = regles[champ].safeParse(valeurs[champ]);
    if (!resultat.success) {
      const premier = resultat.error.issues[0];
      const message =
        premier && premier.code === "custom" && premier.message && !premier.message.startsWith("Invalid")
          ? premier.message
          : messageParDefaut(champ);
      let spam = "";
      if (message.startsWith("Votre message contient trop de liens")) spam = "trop de liens";
      if (message.startsWith("Le message ne doit pas contenir")) spam = "balises dans le message";
      return { ok: false, champ, message, spam };
    }
    Object.assign(sortie, { [champ]: resultat.data });
  }
  return { ok: true, demande: sortie as Demande };
}

function messageParDefaut(champ: keyof Demande): string {
  switch (champ) {
    case "name":
      return "Indiquez votre nom et prénom (2 à 100 caractères).";
    case "company":
      return "Le nom de société est trop long (120 caractères maximum).";
    case "email":
      return "Indiquez une adresse e-mail valide.";
    case "tel":
      return "Indiquez votre numéro de téléphone, pour que nous puissions vous rappeler.";
    case "world":
      return "Choisissez le type de projet dans la liste.";
    case "message":
      return "Votre message doit faire entre 10 et 5 000 caractères.";
  }
}
