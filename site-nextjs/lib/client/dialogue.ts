/* Boîte de confirmation de l'administration (remplace window.confirm). Le composant <DialogueAdmin /> doit être monté une fois. */
export interface OptionsDialogue {
  titre?: string;
  confirmer?: string;
  annuler?: string;
  /** action destructive : bouton de confirmation rouge */
  danger?: boolean;
}

export interface DemandeDialogue extends OptionsDialogue {
  message: string;
  resoudre: (ok: boolean) => void;
}

export const EVENEMENT_DIALOGUE = "pim-dialogue";

export function confirmer(message: string, options: OptionsDialogue = {}): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resoudre) => {
    window.dispatchEvent(new CustomEvent<DemandeDialogue>(EVENEMENT_DIALOGUE, { detail: { message, resoudre, ...options } }));
  });
}
