/* En-tête commun à toutes les pages : menu, téléphone et bouton de contact viennent des réglages du site
   (modifiables dans l'administration, rubrique « Apparence »). Seul l'onglet actif change d'une page à l'autre. */
import { createElement } from "react";
import { LienRendu } from "@/components/blocs/LienRendu";
import { modeEdition, reglagesCourants } from "@/lib/contenu/courant";
import { LOGO_ORIGINE, type ItemMenu } from "@/lib/contenu/reglages";

export type Actif = "accueil" | "a-propos" | "prestations" | "industrie" | "luxe" | "realisations";

interface Props {
  /** onglet allumé sur les pages codées */
  actif?: Actif;
  /** adresse de la page affichée (pages créées dans l'administration) */
  route?: string;
}

export default async function Header({ actif, route }: Props) {
  const { entete } = await reglagesCourants();
  const edition = await modeEdition();
  const estActif = (item: ItemMenu): boolean => (actif !== undefined && item.actif === actif) || (route !== undefined && (item.href === route || (item.enfants ?? []).some((e) => e.href === route)));

  const barre = (
    <>
      <a className="skip" href="#main">Aller au contenu</a>
      <header className="top">
        <div className="top-in">
          <LienRendu className="brand" href="/" aria-label="PIM Industrie, accueil">
            {entete.logo === LOGO_ORIGINE ? <img src={entete.logo} alt="PIM Industrie" width="170" height="36" /> : <img src={entete.logo} alt="PIM Industrie" width="170" />}
          </LienRendu>
          <button type="button" className="burger" id="burger" aria-expanded="false" aria-controls="site-nav">
            <span className="sr">Menu</span>
            <i></i>
            <i></i>
            <i></i>
          </button>
          <nav className="nav" id="site-nav" aria-label="Navigation principale">
            {entete.menu.map((item) => {
              const on = estActif(item);
              const lien = (
                <LienRendu key={item.href + item.texte} href={item.href} className={on ? "on" : undefined} {...(on ? { "aria-current": "page" as const } : {})}>
                  {item.texte}
                </LienRendu>
              );
              if (item.enfants === undefined || item.enfants.length === 0) return lien;
              return (
                <div className="has-sub" key={item.href + item.texte}>
                  {lien}
                  <div className="sub">
                    {item.enfants.map((e) => (
                      <LienRendu key={e.href + e.texte} href={e.href}>
                        {e.texte}
                      </LienRendu>
                    ))}
                  </div>
                </div>
              );
            })}
            <LienRendu className="nav-m" href={entete.bouton.href}>{entete.bouton.texte}</LienRendu>
            <LienRendu className="nav-m" href={entete.telephone.href}>{entete.telephone.texte}</LienRendu>
          </nav>
          <LienRendu className="top-tel" href={entete.telephone.href}>{entete.telephone.texte}</LienRendu>
          <LienRendu className="btn" href={entete.bouton.href}>{entete.bouton.texte}</LienRendu>
        </div>
      </header>
    </>
  );
  return edition ? createElement("pim-c", { "data-pim-zone": "entete" }, barre) : barre;
}
