/* Les huit domaines d'activité (pages domaine, filtres de Réalisations, volets « Ce produit chez vous » des fiches).
   `cle` : valeur du filtre de Réalisations et suffixe du volet d'une fiche (#usage-<cle>). Module partagé serveur / navigateur. */

export interface Domaine {
  cle: string;
  route: string;
  libelle: string;
}

export const DOMAINES: readonly Domaine[] = [
  { cle: "medical", route: "/pages/industrie/domaines/domaine-medical", libelle: "Médical" },
  { cle: "aeronautique", route: "/pages/industrie/domaines/domaine-aeronautique", libelle: "Aéronautique et défense" },
  { cle: "automobile", route: "/pages/industrie/domaines/domaine-automobile", libelle: "Automobile" },
  { cle: "automatisation", route: "/pages/industrie/domaines/domaine-automatisation", libelle: "Automatisation" },
  { cle: "machines", route: "/pages/industrie/domaines/domaine-machines-outils", libelle: "Machines-outils" },
  { cle: "nautique", route: "/pages/industrie/domaines/domaine-nautique", libelle: "Nautique" },
  { cle: "electronique", route: "/pages/industrie/domaines/domaine-electronique", libelle: "Électronique" },
  { cle: "transports", route: "/pages/industrie/domaines/domaine-transports", libelle: "Transports" },
];

export const DOMAINE_PAR_CLE = new Map(DOMAINES.map((d) => [d.cle, d]));
export const DOMAINE_PAR_ROUTE = new Map(DOMAINES.map((d) => [d.route, d]));

/** Ancre du volet d'un domaine sur une fiche produit. */
export const ancreVolet = (cle: string): string => "usage-" + cle;
