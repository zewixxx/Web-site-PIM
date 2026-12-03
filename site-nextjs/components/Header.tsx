/* En-tête commun à toutes les pages : menu, téléphone et bouton de contact viennent des réglages du site
   (modifiables dans l'administration, rubrique « Apparence »). Seul l'onglet actif change d'une page à l'autre. */
import { createElement } from "react";
import { LienRendu } from "@/components/blocs/LienRendu";
import { modeEdition, reglagesCourants } from "@/lib/contenu/courant";
import { LOGO_ORIGINE, type ItemMenu } from "@/lib/contenu/reglages";

/** Comptes de PIM Industrie, affichés en logos à la fin du menu */
const LINKEDIN = "https://www.linkedin.com/company/pim-industrie.com/";
const YOUTUBE = "https://www.youtube.com/channel/UCV6IFc3xGXDkXyLOE_SY3Ag";

/** Logos vers les comptes : à droite de « Nous contacter » (ordinateur) et en bas du menu (mobile) */
function Reseaux({ className }: { className: string }) {
  return (
    <span className={className}>
      <a className="li" href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label="PIM Industrie sur LinkedIn (nouvel onglet)" title="PIM Industrie sur LinkedIn">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
      </a>
      <a className="yt" href={YOUTUBE} target="_blank" rel="noopener noreferrer" aria-label="PIM Industrie sur YouTube (nouvel onglet)" title="PIM Industrie sur YouTube">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
      </a>
    </span>
  );
}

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
            <Reseaux className="soc nav-soc" />
          </nav>
          <LienRendu className="top-tel" href={entete.telephone.href}>{entete.telephone.texte}</LienRendu>
          <LienRendu className="btn" href={entete.bouton.href}>{entete.bouton.texte}</LienRendu>
          <Reseaux className="soc top-soc" />
        </div>
      </header>
    </>
  );
  return edition ? createElement("pim-c", { "data-pim-zone": "entete" }, barre) : barre;
}
