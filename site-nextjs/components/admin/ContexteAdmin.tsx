"use client";
/* Ce que les formulaires de l'administration partagent : jeton de sécurité, liste des pages du site (pour choisir une cible
   de lien), catégories existantes, et la fenêtre de choix d'une image (médiathèque). */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { InfoPage } from "@/components/blocs/RenduBloc";
import SelecteurMedia, { type ImageChoisie } from "./SelecteurMedia";

export interface ContexteAdmin {
  csrf: string;
  pages: InfoPage[];
  groupes: string[];
  /** ouvre la médiathèque ; renvoie l'image choisie, ou null si la fenêtre est fermée sans choix */
  choisirImage: () => Promise<ImageChoisie | null>;
}

const Contexte = createContext<ContexteAdmin | null>(null);

export function useAdmin(): ContexteAdmin {
  const c = useContext(Contexte);
  if (c === null) throw new Error("useAdmin doit être utilisé dans <FournisseurAdmin>.");
  return c;
}

export function FournisseurAdmin({ csrf, pages, groupes, children }: { csrf: string; pages: InfoPage[]; groupes: string[]; children: ReactNode }) {
  const [demande, setDemande] = useState<{ resoudre: (r: ImageChoisie | null) => void } | null>(null);

  const choisirImage = useCallback(
    () =>
      new Promise<ImageChoisie | null>((resoudre) => {
        setDemande({ resoudre });
      }),
    [],
  );
  const valeur = useMemo(() => ({ csrf, pages, groupes, choisirImage }), [csrf, pages, groupes, choisirImage]);

  return (
    <Contexte.Provider value={valeur}>
      {children}
      {demande !== null && (
        <SelecteurMedia
          csrf={csrf}
          onFermer={(choix) => {
            demande.resoudre(choix);
            setDemande(null);
          }}
        />
      )}
    </Contexte.Provider>
  );
}
