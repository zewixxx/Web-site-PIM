/* Texte mis en forme simplement (sans HTML) : **gras**, *italique*, [texte](lien), « - » ou « 1. » pour une liste,
   « ## » pour un intertitre, ligne vide pour un nouveau paragraphe. Le rendu est construit élément par élément :
   aucune balise saisie par l'administrateur n'est jamais interprétée. */
import { Fragment, type ReactNode } from "react";
import { LienRendu } from "@/components/blocs/LienRendu";
import { lienValide } from "./liens";

const MOTIF_INLINE = /(\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\))/g;

function enLigne(texte: string, apercu: boolean, profondeur = 0): ReactNode[] {
  const morceaux = texte.split(MOTIF_INLINE);
  return morceaux.map((m, i) => {
    if (m === "") return null;
    if (profondeur < 2 && m.startsWith("**") && m.endsWith("**") && m.length > 4) return <strong key={i}>{enLigne(m.slice(2, -2), apercu, profondeur + 1)}</strong>;
    if (profondeur < 2 && m.startsWith("*") && m.endsWith("*") && m.length > 2) return <em key={i}>{enLigne(m.slice(1, -1), apercu, profondeur + 1)}</em>;
    const lien = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(m);
    if (lien !== null) {
      const href = lienValide(lien[2]);
      if (href !== "") {
        return (
          <LienRendu key={i} href={href} className="link" apercu={apercu}>
            {lien[1]}
          </LienRendu>
        );
      }
      return <Fragment key={i}>{lien[1]}</Fragment>;
    }
    return <Fragment key={i}>{m}</Fragment>;
  });
}

function lignesEnLigne(lignes: string[], apercu: boolean): ReactNode[] {
  return lignes.flatMap((l, i) => (i === 0 ? enLigne(l, apercu) : [<br key={"br" + i} />, ...enLigne(l, apercu)]));
}

const PUCE = /^\s*[-*]\s+(.*)$/;
const NUMERO = /^\s*\d+[.)]\s+(.*)$/;

export function TexteRiche({ texte, apercu = false, classe = "copy" }: { texte: string; apercu?: boolean; classe?: string }) {
  const sortie: ReactNode[] = [];
  let paragraphe: string[] = [];
  let liste: { ordonnee: boolean; items: string[] } | null = null;
  let n = 0;

  const viderParagraphe = () => {
    if (paragraphe.length > 0) {
      sortie.push(
        <p className={classe} key={n++}>
          {lignesEnLigne(paragraphe, apercu)}
        </p>,
      );
      paragraphe = [];
    }
  };
  const viderListe = () => {
    if (liste !== null) {
      const items = liste.items.map((it, i) => <li key={i}>{enLigne(it, apercu)}</li>);
      sortie.push(liste.ordonnee ? <ol className="pb-liste-num" key={n++}>{items}</ol> : <ul className="ticks" key={n++}>{items}</ul>);
      liste = null;
    }
  };

  for (const ligne of texte.replace(/\r\n?/g, "\n").split("\n")) {
    if (ligne.trim() === "") {
      viderParagraphe();
      viderListe();
      continue;
    }
    const titre = /^##\s+(.+)$/.exec(ligne);
    if (titre !== null) {
      viderParagraphe();
      viderListe();
      sortie.push(
        <h3 className="sub-h" key={n++}>
          {enLigne(titre[1], apercu)}
        </h3>,
      );
      continue;
    }
    const puce = PUCE.exec(ligne);
    const numero = NUMERO.exec(ligne);
    if (puce !== null || numero !== null) {
      const ordonnee = numero !== null;
      viderParagraphe();
      if (liste !== null && liste.ordonnee !== ordonnee) viderListe();
      if (liste === null) liste = { ordonnee, items: [] };
      liste.items.push((puce ?? numero)![1]);
      continue;
    }
    viderListe();
    paragraphe.push(ligne);
  }
  viderParagraphe();
  viderListe();
  return <>{sortie}</>;
}
