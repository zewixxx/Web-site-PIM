/* Pied de page commun à toutes les pages : colonnes de liens, coordonnées, signature et mentions viennent des réglages du site
   (modifiables dans l'administration, rubrique « Apparence »). */
import { createElement, Fragment } from "react";
import { LienRendu } from "@/components/blocs/LienRendu";
import { modeEdition, reglagesCourants } from "@/lib/contenu/courant";
import { LOGO_ORIGINE } from "@/lib/contenu/reglages";

export default async function Footer() {
  const { pied } = await reglagesCourants();
  const edition = await modeEdition();

  const pave = (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-grid" data-n={pied.colonnes.length}>
          <div>
            <LienRendu className="brand" href="/">
              {pied.logo === LOGO_ORIGINE ? <img src={pied.logo} alt="PIM Industrie" loading="lazy" width="160" height="34" /> : <img src={pied.logo} alt="PIM Industrie" loading="lazy" width="160" />}
            </LienRendu>
            <p className="foot-addr">
              {pied.adresse.map((ligne, i) => (
                <Fragment key={i}>
                  {i > 0 && <br />}
                  {ligne}
                </Fragment>
              ))}
            </p>
            {pied.contacts.map((c) => (
              <LienRendu key={c.href + c.texte} href={c.href}>
                {c.texte}
              </LienRendu>
            ))}
          </div>
          {pied.colonnes.map((col) => (
            <div key={col.titre}>
              <p className="foot-h">{col.titre}</p>
              {col.liens.map((l) => (
                <LienRendu key={l.href + l.texte} href={l.href}>
                  {l.texte}
                </LienRendu>
              ))}
            </div>
          ))}
        </div>
        {pied.signature !== "" && <p className="signature">{pied.signature}</p>}
        <div className="foot-bottom">
          <span>{pied.copyright}</span>
          <span className="foot-legal">
            {pied.legaux.map((l) => (
              <LienRendu key={l.href + l.texte} href={l.href}>
                {l.texte}
              </LienRendu>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
  return edition ? createElement("pim-c", { "data-pim-zone": "pied" }, pave) : pave;
}
