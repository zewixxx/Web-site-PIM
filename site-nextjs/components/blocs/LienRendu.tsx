/* Lien d'un bloc : page du site (navigation sans rechargement), ou adresse externe (nouvel onglet).
   Dans l'aperçu de l'éditeur, un simple <a> (les clics y sont interceptés par l'éditeur). */
import Link from "next/link";
import type { ReactNode } from "react";
import { estLienExterne, lienValide } from "@/lib/contenu/liens";

interface Props {
  href: string;
  className?: string;
  apercu?: boolean;
  children?: ReactNode;
  "aria-label"?: string;
}

export function LienRendu({ href, className, apercu = false, children, ...reste }: Props) {
  const cible = lienValide(href);
  if (cible === "") return <span className={className}>{children}</span>;
  if (apercu) {
    return (
      <a href={cible} className={className} {...reste}>
        {children}
      </a>
    );
  }
  if (estLienExterne(cible)) {
    return (
      <a href={cible} className={className} target="_blank" rel="noopener noreferrer" {...reste}>
        {children}
      </a>
    );
  }
  if (cible.startsWith("/") && !cible.includes("#")) {
    return (
      <Link href={cible} className={className} {...reste}>
        {children}
      </Link>
    );
  }
  return (
    <a href={cible} className={className} {...reste}>
      {children}
    </a>
  );
}
