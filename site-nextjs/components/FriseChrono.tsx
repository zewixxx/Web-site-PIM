"use client";
/* Frise chronologique qui défile à l'horizontale (classe .tl) : à l'arrivée sur la page, elle est calée tout à droite,
   sur l'année la plus récente ; le visiteur remonte le temps en faisant défiler vers la gauche. */
import { useEffect, useRef, type ReactNode } from "react";

export default function FriseChrono({ label, children }: { label: string; children: ReactNode }) {
  const frise = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = frise.current;
    if (el !== null) el.scrollLeft = el.scrollWidth;
  }, []);
  return (
    <div ref={frise} className="tl" tabIndex={0} role="region" aria-label={label}>
      {children}
    </div>
  );
}
