/* Durée de vie des comportements d'une page : tout ce qui est branché ici est défait au démontage
   (écouteurs via AbortSignal, minuteurs, images d'animation, requêtes en cours). Client uniquement. */
export interface Portee {
  readonly signal: AbortSignal;
  plusTard(fn: () => void, ms: number): void;
  image(fn: FrameRequestCallback): void;
}

export function creerPortee(): { portee: Portee; fermer: () => void } {
  const controleur = new AbortController();
  const minuteurs = new Set<number>();
  const images = new Set<number>();
  const portee: Portee = {
    signal: controleur.signal,
    plusTard(fn, ms) {
      if (controleur.signal.aborted) return;
      const id = window.setTimeout(() => {
        minuteurs.delete(id);
        fn();
      }, ms);
      minuteurs.add(id);
    },
    image(fn) {
      if (controleur.signal.aborted) return;
      const id = window.requestAnimationFrame((t) => {
        images.delete(id);
        fn(t);
      });
      images.add(id);
    },
  };
  const fermer = (): void => {
    controleur.abort();
    minuteurs.forEach((id) => window.clearTimeout(id));
    images.forEach((id) => window.cancelAnimationFrame(id));
    minuteurs.clear();
    images.clear();
  };
  return { portee, fermer };
}
