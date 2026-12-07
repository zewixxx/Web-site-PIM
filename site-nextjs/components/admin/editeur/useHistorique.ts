"use client";
/* État édité avec historique « Annuler / Rétablir » : toute modification passe par `modifier` ; les frappes rapprochées
   (moins de 0,8 s) sont regroupées, 80 étapes au plus. `contenuRef` donne la dernière version aux gestionnaires d'événements. */
import { useCallback, useRef, useState } from "react";

export function useHistorique<T>(initial: T) {
  const [contenu, setContenu] = useState<T>(initial);
  const contenuRef = useRef<T>(initial);
  const historique = useRef<{ passe: T[]; futur: T[]; dernier: number }>({ passe: [], futur: [], dernier: 0 });
  const [piles, setPiles] = useState({ passe: 0, futur: 0 });

  /** Toute modification passe par ici : elle est mémorisée pour « Annuler » (les frappes rapprochées sont regroupées). */
  const modifier = useCallback((fn: (c: T) => T) => {
    const courant = contenuRef.current;
    const suivant = fn(courant);
    if (suivant === courant) return;
    const h = historique.current;
    const maintenant = Date.now();
    if (maintenant - h.dernier > 800 || h.passe.length === 0) {
      h.passe.push(courant);
      if (h.passe.length > 80) h.passe.shift();
    }
    h.dernier = maintenant;
    h.futur = [];
    contenuRef.current = suivant;
    setContenu(suivant);
    setPiles({ passe: h.passe.length, futur: 0 });
  }, []);

  const annuler = useCallback(() => {
    const h = historique.current;
    const avant = h.passe.pop();
    if (avant === undefined) return;
    h.futur.push(contenuRef.current);
    h.dernier = 0;
    contenuRef.current = avant;
    setContenu(avant);
    setPiles({ passe: h.passe.length, futur: h.futur.length });
  }, []);

  const retablir = useCallback(() => {
    const h = historique.current;
    const apres = h.futur.pop();
    if (apres === undefined) return;
    h.passe.push(contenuRef.current);
    h.dernier = 0;
    contenuRef.current = apres;
    setContenu(apres);
    setPiles({ passe: h.passe.length, futur: h.futur.length });
  }, []);

  return { contenu, contenuRef, piles, modifier, annuler, retablir };
}
