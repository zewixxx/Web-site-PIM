"use client";
/* Bouton « Ajouter une page » / « Ajouter une réalisation » et sa fenêtre : titre, modèle de départ, famille, adresse, image.
   La page est créée en brouillon puis ouverte dans l'éditeur. */
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { appelerApi } from "@/lib/client/admin";
import { GABARITS } from "@/lib/contenu/gabarits";
import { routeCreeeValide, slugDe } from "@/lib/contenu/liens";
import type { ModelePage } from "@/lib/contenu/types";
import { SelecteurImage } from "./ChampsFormulaire";
import { FournisseurAdmin } from "./ContexteAdmin";

interface Props {
  csrf: string;
  groupes: string[];
  modele?: ModelePage;
  libelle?: string;
  primaire?: boolean;
  grand?: boolean;
}

const FAMILLES = [
  { id: "Industrie", texte: "Claviers, circuits souples, faces avant, plaques métal." },
  { id: "Luxe & PLV", texte: "Étiquettes, dômage résine, présentoirs et PLV." },
] as const;

/** Rubriques déjà présentes sur le site : elles ne sont pas proposées comme nouvelle famille de produits. */
const GROUPES_SITE = new Set(["Accueil", "L’entreprise", "Industrie", "Industrie · Claviers", "Industrie · Domaines", "Luxe & PLV", "Savoir-faire", "Ressources", "Contact", "Pages légales", "Tout le site", "Produits", "Pages créées", "Réalisations ajoutées"]);

export default function BoutonCreation({ csrf, groupes, modele = "page", libelle, primaire = true, grand = false }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const texte = libelle ?? (modele === "produit" ? "Ajouter une réalisation" : "Ajouter une page");
  return (
    <>
      <button type="button" className={"adm-btn" + (primaire ? " primaire" : "") + (grand ? " grand" : "")} onClick={() => setOuvert(true)}>
        {texte}
      </button>
      {ouvert &&
        createPortal(
          <FournisseurAdmin csrf={csrf} pages={[]} groupes={groupes}>
            {modele === "produit" ? <FenetreProduit csrf={csrf} groupes={groupes} onFermer={() => setOuvert(false)} /> : <FenetreCreation csrf={csrf} groupes={groupes} modeleInitial="page" onFermer={() => setOuvert(false)} />}
          </FournisseurAdmin>,
          document.querySelector(".adm") ?? document.body,
        )}
    </>
  );
}

const DOMAINES = [
  ["/pages/industrie/domaines/domaine-aeronautique", "Aéronautique"],
  ["/pages/industrie/domaines/domaine-automatisation", "Automatisation"],
  ["/pages/industrie/domaines/domaine-automobile", "Automobile"],
  ["/pages/industrie/domaines/domaine-electronique", "Électronique"],
  ["/pages/industrie/domaines/domaine-machines-outils", "Machines-outils"],
  ["/pages/industrie/domaines/domaine-medical", "Médical"],
  ["/pages/industrie/domaines/domaine-nautique", "Nautique"],
  ["/pages/industrie/domaines/domaine-transports", "Transports"],
] as const;

const CARACTERISTIQUES = ["Matériaux", "Épaisseur", "Étanchéité", "Option", "Séries", "Quantité minimale", "Délai de prototype"];

function FenetreProduit({ csrf, groupes, onFermer }: { csrf: string; groupes: string[]; onFermer: () => void }) {
  const routeur = useRouter();
  const id = useId();
  const [nom, setNom] = useState("");
  const [famille, setFamille] = useState("Industrie");
  const [autre, setAutre] = useState(false);
  const [accroche, setAccroche] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<{ src: string; alt: string } | undefined>(undefined);
  const [domaines, setDomaines] = useState<string[]>([]);
  const [lignes, setLignes] = useState(() => CARACTERISTIQUES.map((cle) => ({ cle, valeur: "" })));
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !occupe) onFermer();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer, occupe]);

  const famillesSupp = groupes.filter((g) => !GROUPES_SITE.has(g));
  const adresse = "/" + (slugDe(nom) || "nouveau-produit");

  async function creer() {
    if (nom.trim() === "") {
      setMessage("Indiquez le nom de la réalisation.");
      return;
    }
    if (famille.trim() === "") {
      setMessage("Choisissez Industrie ou Luxe & PLV.");
      return;
    }
    setOccupe(true);
    setMessage("");
    const r = await appelerApi("/admin/api/pages", csrf, {
      action: "creer",
      titre: nom.trim(),
      modele: "produit",
      gabarit: "produit",
      groupe: famille.trim(),
      resume: accroche.trim(),
      description: description.trim(),
      image: image?.src ?? "",
      lignes,
      domaines,
    });
    if (!r.ok || typeof r.route !== "string") {
      setOccupe(false);
      setMessage(r.message ?? "Création impossible.");
      return;
    }
    routeur.push("/admin/editer?page=" + encodeURIComponent(r.route));
  }

  return (
    <div className="mdl-voile" onMouseDown={(e) => e.target === e.currentTarget && !occupe && onFermer()}>
      <form
        className="mdl-fenetre prd-creer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        onSubmit={(e) => {
          e.preventDefault();
          void creer();
        }}
      >
        <header className="mdl-haut">
          <div>
            <h2 id={id}>Nouvelle réalisation</h2>
            <p className="adm-note">Chaque champ est recopié à sa place sur la fiche : titre, famille, domaines, description et caractéristiques.</p>
          </div>
          <button type="button" className="svc-fermer" onClick={onFermer} aria-label="Fermer" disabled={occupe}>
            ×
          </button>
        </header>
        <div className="mdl-corps mdl-formulaire">
          <label className="adm-etiquette" htmlFor={id + "-nom"}>Nom de la réalisation</label>
          <input id={id + "-nom"} type="text" autoFocus required value={nom} maxLength={120} placeholder="Ex. : Clavier à touches rétroéclairées" onChange={(e) => setNom(e.target.value)} />

          <span className="adm-etiquette" id={id + "-fam"}>Famille</span>
          <div className="mdl-choix" role="radiogroup" aria-labelledby={id + "-fam"}>
            {FAMILLES.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={!autre && famille === f.id} className={!autre && famille === f.id ? "actif" : undefined} onClick={() => { setAutre(false); setFamille(f.id); }}>
                <strong>{f.id}</strong>
                <small>{f.texte}</small>
              </button>
            ))}
            {famillesSupp.map((nomFamille) => (
              <button key={nomFamille} type="button" role="radio" aria-checked={!autre && famille === nomFamille} className={!autre && famille === nomFamille ? "actif" : undefined} onClick={() => { setAutre(false); setFamille(nomFamille); }}>
                <strong>{nomFamille}</strong>
                <small>Famille déjà utilisée</small>
              </button>
            ))}
          </div>
          {autre ? (
            <input type="text" value={famille} maxLength={60} placeholder="Nom de la nouvelle famille" aria-label="Nom de la nouvelle famille" onChange={(e) => setFamille(e.target.value)} />
          ) : (
            <button type="button" className="prd-creer-lien" onClick={() => { setAutre(true); setFamille(""); }}>
              Cette réalisation n’est ni Industrie ni Luxe
            </button>
          )}

          <label className="adm-etiquette" htmlFor={id + "-acc"}>Phrase sous le titre</label>
          <textarea id={id + "-acc"} value={accroche} rows={2} maxLength={300} placeholder="Le clavier à membrane dans sa forme la plus simple. Fin, résistant, sur mesure." onChange={(e) => setAccroche(e.target.value)} />

          <label className="adm-etiquette" htmlFor={id + "-desc"}>Description</label>
          <textarea id={id + "-desc"} value={description} rows={5} maxLength={4000} placeholder="À quoi il sert, comment il est fabriqué, ce qui le distingue." onChange={(e) => setDescription(e.target.value)} />

          <span className="adm-etiquette">Photo principale</span>
          <SelecteurImage valeur={image} alt={false} onChange={setImage} />

          <span className="adm-etiquette">Domaines d’activité</span>
          <p className="adm-note">La réalisation apparaît sur la page de chaque domaine coché, avec sa photo et son nom.</p>
          <ul className="prd-creer-domaines">
            {DOMAINES.map(([routeDomaine, libelle]) => (
              <li key={routeDomaine}>
                <label>
                  <input
                    type="checkbox"
                    checked={domaines.includes(routeDomaine)}
                    onChange={(e) => setDomaines(e.target.checked ? [...domaines, routeDomaine] : domaines.filter((d) => d !== routeDomaine))}
                  />
                  {libelle}
                </label>
              </li>
            ))}
          </ul>

          <span className="adm-etiquette">Caractéristiques</span>
          <p className="adm-note">Chaque ligne remplie devient une ligne du tableau « En bref ». Une ligne vide n’est pas affichée.</p>
          <ul className="prd-creer-specs">
            {lignes.map((ligne, i) => (
              <li key={i}>
                <input type="text" value={ligne.cle} maxLength={80} aria-label="Caractéristique" onChange={(e) => setLignes(lignes.map((l, j) => (j === i ? { ...l, cle: e.target.value } : l)))} />
                <input type="text" value={ligne.valeur} maxLength={300} aria-label={"Valeur de " + ligne.cle} placeholder="Valeur" onChange={(e) => setLignes(lignes.map((l, j) => (j === i ? { ...l, valeur: e.target.value } : l)))} />
                <button type="button" aria-label="Retirer cette ligne" onClick={() => setLignes(lignes.filter((_, j) => j !== i))}>✕</button>
              </li>
            ))}
          </ul>
          <button type="button" className="adm-btn" onClick={() => setLignes([...lignes, { cle: "", valeur: "" }])}>Ajouter une caractéristique</button>
          <p className="adm-note">Adresse de la fiche : www.pim-industrie.com{adresse}</p>

          {message !== "" && (
            <p className="adm-alerte" role="alert">
              {message}
            </p>
          )}
        </div>
        <footer className="mdl-pied">
          <span className="adm-espace" />
          <button type="button" className="adm-btn" onClick={onFermer} disabled={occupe}>
            Annuler
          </button>
          <button type="submit" className="adm-btn primaire" disabled={occupe || nom.trim() === "" || famille.trim() === ""}>
            {occupe ? "Création…" : "Créer la réalisation"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function FenetreCreation({ csrf, groupes, modeleInitial, onFermer }: { csrf: string; groupes: string[]; modeleInitial: ModelePage; onFermer: () => void }) {
  const routeur = useRouter();
  const id = useId();
  const [modele, setModele] = useState<ModelePage>(modeleInitial);
  const [titre, setTitre] = useState("");
  const [gabarit, setGabarit] = useState(modeleInitial === "produit" ? "produit" : "texte");
  const [groupe, setGroupe] = useState(modeleInitial === "produit" ? "Industrie" : "");
  const [autre, setAutre] = useState(false);
  const [resume, setResume] = useState("");
  const [image, setImage] = useState<{ src: string; alt: string } | undefined>(undefined);
  const [adresse, setAdresse] = useState("");
  const [adresseLibre, setAdresseLibre] = useState(false);
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !occupe) onFermer();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer, occupe]);

  const famillesSupp = groupes.filter((g) => !GROUPES_SITE.has(g));
  const adresseAuto = "/" + (slugDe(titre) || "nouvelle-page");
  const adresseFinale = adresseLibre ? adresse : adresseAuto;
  const adresseOk = routeCreeeValide(adresseFinale) !== "";

  function choisirModele(m: ModelePage) {
    setModele(m);
    if (m === "produit") {
      setGabarit("produit");
      if (groupe.trim() === "") setGroupe("Industrie");
    } else if (gabarit === "produit") setGabarit("texte");
  }

  function choisirFamille(nom: string) {
    setAutre(false);
    setGroupe(nom);
  }

  async function creer() {
    if (titre.trim() === "") {
      setMessage(modele === "produit" ? "Donnez un nom au produit." : "Donnez un titre à la page.");
      return;
    }
    if (modele === "produit" && groupe.trim() === "") {
      setMessage("Choisissez une famille : Industrie ou Luxe & PLV.");
      return;
    }
    if (!adresseOk) {
      setMessage("Adresse invalide : lettres minuscules, chiffres et tirets seulement.");
      return;
    }
    setOccupe(true);
    setMessage("");
    const r = await appelerApi("/admin/api/pages", csrf, {
      action: "creer",
      titre: titre.trim(),
      modele,
      gabarit,
      groupe: groupe.trim(),
      resume: resume.trim(),
      image: image?.src ?? "",
      route: adresseLibre ? adresse.trim() : "",
    });
    if (!r.ok || typeof r.route !== "string") {
      setOccupe(false);
      setMessage(r.message ?? "Création impossible.");
      return;
    }
    routeur.push("/admin/editer?page=" + encodeURIComponent(r.route));
  }

  const gabarits = GABARITS.filter((g) => modele === "produit" || g.id !== "produit");
  const familleChoisie = !autre && (FAMILLES.some((f) => f.id === groupe) || famillesSupp.includes(groupe));

  return (
    <div className="mdl-voile" onMouseDown={(e) => e.target === e.currentTarget && !occupe && onFermer()}>
      <form
        className="mdl-fenetre mdl-creation"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id + "-titre"}
        onSubmit={(e) => {
          e.preventDefault();
          void creer();
        }}
      >
        <header className="mdl-haut">
          <h2 id={id + "-titre"}>{modele === "produit" ? "Nouvelle réalisation" : "Nouvelle page"}</h2>
          <span className="adm-espace" />
          <button type="button" className="svc-fermer" onClick={onFermer} aria-label="Fermer" disabled={occupe}>
            ×
          </button>
        </header>
        <div className="mdl-corps mdl-formulaire">
          <div className="mdl-choix" role="group" aria-label="Type de contenu">
            <button type="button" className={modele === "page" ? "actif" : undefined} aria-pressed={modele === "page"} onClick={() => choisirModele("page")}>
              <strong>Page</strong>
              <small>Une page d’information, de rubrique ou d’accueil</small>
            </button>
            <button type="button" className={modele === "produit" ? "actif" : undefined} aria-pressed={modele === "produit"} onClick={() => choisirModele("produit")}>
              <strong>Réalisation</strong>
              <small>Une fiche classée dans Industrie ou Luxe & PLV</small>
            </button>
          </div>

          <label className="adm-etiquette" htmlFor={id + "-t"}>
            {modele === "produit" ? "Nom de la réalisation" : "Titre de la page"}
          </label>
          <input id={id + "-t"} type="text" autoFocus required value={titre} maxLength={120} onChange={(e) => setTitre(e.target.value)} placeholder={modele === "produit" ? "Ex. : Clavier à touches rétroéclairées" : "Ex. : Nos certifications"} />

          {modele === "produit" ? (
            <>
              <span className="adm-etiquette" id={id + "-fam"}>
                Famille de la réalisation
              </span>
              <div className="mdl-choix" role="radiogroup" aria-labelledby={id + "-fam"}>
                {FAMILLES.map((f) => (
                  <button key={f.id} type="button" role="radio" aria-checked={familleChoisie && groupe === f.id} className={familleChoisie && groupe === f.id ? "actif" : undefined} onClick={() => choisirFamille(f.id)}>
                    <strong>{f.id}</strong>
                    <small>{f.texte}</small>
                  </button>
                ))}
                {famillesSupp.map((nom) => (
                  <button key={nom} type="button" role="radio" aria-checked={familleChoisie && groupe === nom} className={familleChoisie && groupe === nom ? "actif" : undefined} onClick={() => choisirFamille(nom)}>
                    <strong>{nom}</strong>
                    <small>Famille déjà créée</small>
                  </button>
                ))}
              </div>
              {autre ? (
                <>
                  <label className="adm-etiquette" htmlFor={id + "-c"}>
                    Nom de la nouvelle famille
                  </label>
                  <input id={id + "-c"} type="text" value={groupe} maxLength={60} autoFocus placeholder="Ex. : Signalétique" onChange={(e) => setGroupe(e.target.value)} />
                  <button type="button" className="adm-btn" onClick={() => choisirFamille("Industrie")}>
                    Revenir aux familles existantes
                  </button>
                </>
              ) : (
                <button type="button" className="adm-btn" onClick={() => { setAutre(true); setGroupe(""); }}>
                  Créer une autre famille
                </button>
              )}
            </>
          ) : (
            <>
              <label className="adm-etiquette" htmlFor={id + "-c"}>
                Rubrique (facultatif)
              </label>
              <select id={id + "-c"} value={GROUPES_SITE.has(groupe) || groupe === "" ? groupe : "__autre"} onChange={(e) => (e.target.value === "__autre" ? (setAutre(true), setGroupe("")) : (setAutre(false), setGroupe(e.target.value)))}>
                <option value="">Sans rubrique</option>
                {[...GROUPES_SITE].filter((g) => g !== "Tout le site" && g !== "Réalisations ajoutées").map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
                <option value="__autre">Une autre rubrique…</option>
              </select>
              {(autre || (groupe !== "" && !GROUPES_SITE.has(groupe))) && (
                <input type="text" value={groupe} maxLength={60} placeholder="Nom de la rubrique" aria-label="Nom de la rubrique" onChange={(e) => setGroupe(e.target.value)} />
              )}
            </>
          )}

          <label className="adm-etiquette" htmlFor={id + "-g"}>
            Modèle de départ
          </label>
          <div className="mdl-gabarits" role="radiogroup" aria-label="Modèle de départ">
            {gabarits.map((g) => (
              <button key={g.id} type="button" role="radio" aria-checked={gabarit === g.id} className={gabarit === g.id ? "actif" : undefined} onClick={() => setGabarit(g.id)}>
                <strong>{g.nom}</strong>
                <small>{g.description}</small>
              </button>
            ))}
          </div>

          <label className="adm-etiquette" htmlFor={id + "-r"}>
            Résumé en une ou deux phrases (facultatif)
          </label>
          <textarea id={id + "-r"} rows={2} maxLength={300} value={resume} onChange={(e) => setResume(e.target.value)} />

          {(modele === "produit" || gabarit === "vitrine") && (
            <>
              <span className="adm-etiquette">Photo principale (facultatif)</span>
              <SelecteurImage valeur={image} alt={false} onChange={setImage} />
            </>
          )}

          <label className="adm-etiquette" htmlFor={id + "-a"}>
            Adresse de la page
          </label>
          <input
            id={id + "-a"}
            type="text"
            value={adresseFinale}
            maxLength={120}
            aria-invalid={!adresseOk}
            className={adresseOk ? undefined : "invalide"}
            onChange={(e) => {
              setAdresseLibre(true);
              setAdresse(e.target.value);
            }}
          />
          <small className="adm-note">www.pim-industrie.com{adresseFinale}{adresseLibre ? "" : " (créée à partir du titre)"}</small>

          {message !== "" && (
            <p className="adm-alerte" role="alert">
              {message}
            </p>
          )}
        </div>
        <footer className="mdl-pied">
          <span className="adm-espace" />
          <button type="button" className="adm-btn" onClick={onFermer} disabled={occupe}>
            Annuler
          </button>
          <button type="submit" className="adm-btn primaire" disabled={occupe || titre.trim() === "" || (modele === "produit" && groupe.trim() === "")}>
            {occupe ? "Création…" : "Créer et modifier"}
          </button>
        </footer>
      </form>
    </div>
  );
}
