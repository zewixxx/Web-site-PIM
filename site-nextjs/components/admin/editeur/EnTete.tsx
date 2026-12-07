/* Barre du haut de l'éditeur : menu, page modifiée, annuler/rétablir, taille de l'aperçu, statut, enregistrer, publier. */
import type { Dispatch, SetStateAction } from "react";
import type { InfoPage } from "@/components/blocs/RenduBloc";
import type { MetaCreee, PageManifeste } from "@/lib/contenu/types";
import ChoixPage from "./ChoixPage";
import MenuAdmin from "./MenuAdmin";
import type { Appareil, ChoixBibliotheque } from "./types";

export default function EnTete({
  route,
  page,
  estCreee,
  creee,
  pagesTriees,
  piles,
  annuler,
  retablir,
  appareil,
  setAppareil,
  setBibliotheque,
  statut,
  etatStatut,
  urlApercu,
  occupe,
  modifie,
  enregistrer,
  publier,
  allerA,
  sortirVers,
  choixPage,
  setChoixPage,
  menuAdmin,
  setMenuAdmin,
}: {
  route: string;
  page: PageManifeste;
  estCreee: boolean;
  creee: MetaCreee | undefined;
  pagesTriees: InfoPage[];
  piles: { passe: number; futur: number };
  annuler: () => void;
  retablir: () => void;
  appareil: Appareil;
  setAppareil: (a: Appareil) => void;
  setBibliotheque: ChoixBibliotheque;
  statut: string;
  etatStatut: string;
  urlApercu: string;
  occupe: boolean;
  modifie: boolean;
  enregistrer: () => Promise<boolean>;
  publier: () => Promise<void>;
  allerA: (route: string) => Promise<void>;
  sortirVers: (href: string) => Promise<void>;
  choixPage: boolean;
  setChoixPage: Dispatch<SetStateAction<boolean>>;
  menuAdmin: boolean;
  setMenuAdmin: Dispatch<SetStateAction<boolean>>;
}) {
  return (
    <header className="wpe-haut">
      <div className="wpe-haut-gauche">
        <div className="wpe-menu-admin">
          <button type="button" className="wpe-retour" aria-expanded={menuAdmin} aria-haspopup="menu" onClick={() => setMenuAdmin((v) => !v)} title="Menu de l’administration">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="sr">Menu de l’administration</span>
          </button>
          {menuAdmin && (
            <MenuAdmin
              onFermer={() => setMenuAdmin(false)}
              onAller={(href) => {
                setMenuAdmin(false);
                void sortirVers(href);
              }}
            />
          )}
        </div>
        <div className="wpe-titre">
          <small className="wpe-rubrique">{estCreee ? creee?.groupe || (creee?.modele === "produit" ? "Réalisation" : "Page créée") : page.groupe}</small>
          <button type="button" className="wpe-choix-page" aria-expanded={choixPage} aria-haspopup="dialog" onClick={() => setChoixPage((v) => !v)} title={"Modifier une autre page (actuellement " + route + ")"}>
            <strong>{estCreee ? (creee?.titre ?? page.libelle) : page.libelle}</strong>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {choixPage && <ChoixPage pages={pagesTriees} actuelle={route} onChoisir={(r) => void allerA(r)} onFermer={() => setChoixPage(false)} />}
        </div>
      </div>

      <div className="wpe-haut-centre">
        <div className="wpe-groupe-boutons" role="group" aria-label="Historique">
          <button type="button" disabled={piles.passe === 0} onClick={annuler} title="Annuler (Ctrl+Z)" aria-label="Annuler la dernière modification">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" disabled={piles.futur === 0} onClick={retablir} title="Rétablir (Ctrl+Y)" aria-label="Rétablir">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div className="wpe-appareils" role="group" aria-label="Taille de l’aperçu">
          {(
            [
              ["ordinateur", "Ordinateur", "M4 5h16v11H4V5zm-2 13h20v2H2v-2z"],
              ["tablette", "Tablette", "M6 2h12a1 1 0 011 1v18a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1zm1 2v14h10V4H7zm5 15.2a.9.9 0 100 1.8.9.9 0 000-1.8z"],
              ["mobile", "Mobile", "M8 2h8a1 1 0 011 1v18a1 1 0 01-1 1H8a1 1 0 01-1-1V3a1 1 0 011-1zm1 2v13h6V4H9zm3 14.5a.9.9 0 100 1.8.9.9 0 000-1.8z"],
            ] as const
          ).map(([id, nom, d]) => (
            <button key={id} type="button" className={appareil === id ? "actif" : undefined} aria-pressed={appareil === id} aria-label={nom} title={nom} onClick={() => setAppareil(id)}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d={d} fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
        <button type="button" className="adm-btn wpe-ajout" onClick={() => setBibliotheque({})}>
          <span aria-hidden="true">+</span> Ajouter un bloc
        </button>
      </div>

      <div className="wpe-haut-droite">
        <span className={"wpe-statut " + etatStatut} role="status" aria-live="polite" title={statut}>
          <span className="pastille" aria-hidden="true" />
          <span className="texte">{statut}</span>
        </span>
        <a className="wpe-icone-lien" href={urlApercu} target="_blank" rel="noopener" title="Voir la page dans un nouvel onglet">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sr">Voir la page (nouvel onglet)</span>
        </a>
        <button type="button" className="adm-btn" disabled={occupe || !modifie} onClick={() => void enregistrer()} title="Enregistrer le brouillon (Ctrl+S)">
          Enregistrer le brouillon
        </button>
        <button type="button" className="adm-btn primaire" disabled={occupe} onClick={() => void publier()} title="Met en ligne cette page uniquement ; les autres brouillons restent en attente (tableau de bord : « Publier le site »)">
          Publier la page
        </button>
      </div>
    </header>
  );
}
