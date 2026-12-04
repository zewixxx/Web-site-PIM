"use client";
/* Modification d'un produit : uniquement ses images, ses textes et ses services (pas d'aperçu de page). */
import { useRouter } from "next/navigation";
import { useState } from "react";
import CadrageImage, { type Cadrage } from "@/components/admin/CadrageImage";
import GestionServices from "@/components/admin/GestionServices";
import { appelerApi } from "@/lib/client/admin";
import { confirmer } from "@/lib/client/dialogue";
import { cleImage, imageEffective, srcAffichee } from "@/lib/contenu/images";
import { SUITE_MAX, type ChampImage, type ChampTexte, type ContenuPage, type ImageModifiee, type ImageSuite, type PageManifeste, type ServiceProduit } from "@/lib/contenu/types";

type DomaineProduit = { route: string; libelle: string; present: boolean; image: string | null };

type Onglet = "images" | "textes" | "services" | "domaines";

export default function EditionProduit({
  route,
  csrf,
  champs,
  initial,
  partagees: partageesInitiales,
  services,
  domaines,
  nonPublie,
  onglet: ongletInitial,
}: {
  route: string;
  csrf: string;
  champs: { textes: ChampTexte[]; images: ChampImage[]; blocs: PageManifeste["blocs"] };
  initial: ContenuPage;
  /** images de la fiche remplacées sur toutes les pages qui les affichent */
  partagees: Record<string, ImageModifiee>;
  services: ServiceProduit[];
  domaines: DomaineProduit[];
  nonPublie: boolean;
  onglet: Onglet;
}) {
  const routeur = useRouter();
  const [onglet, setOnglet] = useState<Onglet>(ongletInitial);
  const [contenu, setContenu] = useState<ContenuPage>(initial);
  const [partagees, setPartagees] = useState<Record<string, ImageModifiee>>(partageesInitiales);
  const effective = (im: ChampImage) => imageEffective(contenu.images?.[im.k], partagees[cleImage(im)]).modif;
  const [saisie, setSaisie] = useState<Record<string, string>>(() => Object.fromEntries(champs.textes.map((t) => [t.k, initial.textes?.[t.k] ?? t.defaut])));
  const [recherche, setRecherche] = useState("");
  const [aPublier, setAPublier] = useState(nonPublie);
  const [occupe, setOccupe] = useState("");
  const [message, setMessage] = useState<{ erreur: boolean; texte: string } | null>(null);
  const [cadrage, setCadrage] = useState<{ src: string; ratio: number; legende: string; fichier: File; envoyer: (fichier: File, zone: Cadrage) => Promise<boolean> } | null>(null);

  const libelleBloc = (id: string) => champs.blocs.find((b) => b.id === id)?.libelle ?? "Page";

  async function enregistrer(suivant: ContenuPage, succes: string): Promise<boolean> {
    const r = await appelerApi("/admin/api/page", csrf, { route, contenu: suivant });
    if (!r.ok) {
      setMessage({ erreur: true, texte: r.message ?? "Enregistrement impossible." });
      return false;
    }
    setContenu(r.contenu as ContenuPage);
    setAPublier(true);
    setMessage({ erreur: false, texte: succes });
    routeur.refresh();
    return true;
  }

  function ouvrirCadrage(fichier: File, ratio: number, legende: string, envoyer: (fichier: File, zone: Cadrage) => Promise<boolean>) {
    if (cadrage !== null) URL.revokeObjectURL(cadrage.src);
    setMessage(null);
    setCadrage({ src: URL.createObjectURL(fichier), ratio, legende, fichier, envoyer });
  }

  function fermerCadrage() {
    if (occupe !== "") return;
    if (cadrage !== null) URL.revokeObjectURL(cadrage.src);
    setCadrage(null);
  }

  async function changerImage(champ: ChampImage, fichier: File | null, zone?: Cadrage): Promise<boolean> {
    setOccupe(champ.k);
    setMessage(null);
    let media: string | undefined;
    if (fichier !== null) {
      const form = new FormData();
      form.set("fichier", fichier);
      form.set("route", route);
      form.set("k", champ.k);
      form.set("recadrer", "1");
      if (zone !== undefined) form.set("cadrage", JSON.stringify(zone));
      const r = await appelerApi("/admin/api/image", csrf, form);
      if (!r.ok || typeof r.media !== "string") {
        setMessage({ erreur: true, texte: r.message ?? "Image refusée." });
        setOccupe("");
        return false;
      }
      media = r.media;
    }
    /* la photo est commune à toutes les pages qui affichent la même image ; une ancienne photo propre à cette page est retirée */
    const cle = cleImage(champ);
    const r = await appelerApi("/admin/api/images-partagees", csrf, { action: "remplacer", changements: { [cle]: media === undefined ? null : { media } } });
    if (!r.ok) {
      setMessage({ erreur: true, texte: r.message ?? "Enregistrement impossible." });
      setOccupe("");
      return false;
    }
    setPartagees((p) => {
      const suivant = { ...p };
      if (media === undefined) delete suivant[cle];
      else suivant[cle] = { media };
      return suivant;
    });
    let ok = true;
    const locale = contenu.images?.[champ.k];
    if (locale !== undefined && (locale.media !== undefined || locale.src !== undefined || locale.masquee === true)) {
      const images = { ...contenu.images };
      if (locale.suite !== undefined) images[champ.k] = { suite: locale.suite };
      else delete images[champ.k];
      ok = await enregistrer({ ...contenu, images }, "");
    }
    setAPublier(true);
    setMessage({ erreur: false, texte: media === undefined ? "Image d’origine rétablie sur toutes les pages qui l’affichent." : "Image remplacée sur toutes les pages qui l’affichent." });
    routeur.refresh();
    setOccupe("");
    return ok;
  }

  /** Images ajoutées à côté d'un emplacement : propres à cette fiche. */
  async function enregistrerSuite(champ: ChampImage, suite: ImageSuite[], succes: string): Promise<boolean> {
    const images = { ...contenu.images };
    const img: ImageModifiee = { ...images[champ.k] };
    if (suite.length > 0) img.suite = suite;
    else delete img.suite;
    if (Object.keys(img).length > 0) images[champ.k] = img;
    else delete images[champ.k];
    return enregistrer({ ...contenu, images }, succes);
  }

  async function ajouterACote(champ: ChampImage, fichier: File, zone: Cadrage): Promise<boolean> {
    setOccupe(champ.k);
    setMessage(null);
    const form = new FormData();
    form.set("fichier", fichier);
    form.set("route", route);
    form.set("k", champ.k);
    form.set("recadrer", "1");
    form.set("cadrage", JSON.stringify(zone));
    const r = await appelerApi("/admin/api/image", csrf, form);
    if (!r.ok || typeof r.media !== "string") {
      setMessage({ erreur: true, texte: r.message ?? "Image refusée." });
      setOccupe("");
      return false;
    }
    const ok = await enregistrerSuite(champ, [...(contenu.images?.[champ.k]?.suite ?? []), { media: r.media }], "Image ajoutée à côté. Pensez à publier.");
    setOccupe("");
    return ok;
  }

  function imagePrincipale(): string | null {
    const im = champs.images[0];
    if (im === undefined) return null;
    return srcAffichee(effective(im), im, true);
  }

  function coche(d: DomaineProduit): boolean {
    const entree = contenu.domaines?.[d.route];
    return d.present ? entree?.absent !== true : entree !== undefined && entree.absent !== true;
  }

  async function definirDomaine(d: DomaineProduit, actif: boolean) {
    if (!actif && !(await confirmer(`La page du domaine « ${d.libelle} » ne l’affichera plus une fois publiée. Vous pourrez le remettre à tout moment.`, { titre: "Retirer cette réalisation du domaine ?", confirmer: "Retirer", danger: true }))) return;
    const liste = { ...(contenu.domaines ?? {}) };
    const media = liste[d.route]?.media;
    if (d.present) {
      if (actif) {
        if (media !== undefined) liste[d.route] = { media };
        else delete liste[d.route];
      } else liste[d.route] = media !== undefined ? { media, absent: true } : { absent: true };
    } else if (actif) liste[d.route] = media !== undefined ? { media } : {};
    else delete liste[d.route];
    setOccupe(d.route);
    await enregistrer({ ...contenu, domaines: liste }, actif ? `Ajouté à « ${d.libelle} ». Pensez à publier.` : `Retiré de « ${d.libelle} ». Pensez à publier.`);
    setOccupe("");
  }

  async function photoDomaine(d: DomaineProduit, fichier: File | null, zone?: Cadrage): Promise<boolean> {
    setOccupe(d.route);
    setMessage(null);
    let media = contenu.domaines?.[d.route]?.media;
    if (fichier !== null) {
      const form = new FormData();
      form.set("fichier", fichier);
      form.set("route", route);
      form.set("k", "domaine");
      if (zone !== undefined) form.set("cadrage", JSON.stringify(zone));
      const r = await appelerApi("/admin/api/image", csrf, form);
      if (!r.ok || typeof r.media !== "string") {
        setMessage({ erreur: true, texte: r.message ?? "Image refusée." });
        setOccupe("");
        return false;
      }
      media = r.media;
    } else media = undefined;
    const liste = { ...(contenu.domaines ?? {}) };
    const entree: { media?: string; absent?: boolean } = {};
    if (media !== undefined) entree.media = media;
    if (liste[d.route]?.absent === true) entree.absent = true;
    if (entree.media === undefined && entree.absent !== true && d.present) delete liste[d.route];
    else liste[d.route] = entree;
    const ok = await enregistrer({ ...contenu, domaines: liste }, media !== undefined ? `Photo « ${d.libelle} » remplacée.` : `Photo « ${d.libelle} » : retour à l’originale.`);
    setOccupe("");
    return ok;
  }

  async function enregistrerTextes() {
    setOccupe("textes");
    setMessage(null);
    await enregistrer({ ...contenu, textes: { ...saisie } }, "Textes enregistrés.");
    setOccupe("");
  }

  async function publier() {
    if (!(await confirmer("Les modifications seront visibles par tous les visiteurs.", { titre: "Publier cette réalisation ?", confirmer: "Publier" }))) return;
    setOccupe("publier");
    const r = await appelerApi("/admin/api/publier", csrf, { route });
    setOccupe("");
    setMessage({ erreur: !r.ok, texte: r.ok ? "Réalisation publiée : les modifications sont en ligne." : (r.message ?? "Publication impossible.") });
    if (r.ok) {
      setAPublier(false);
      routeur.refresh();
    }
  }

  const q = recherche.trim().toLowerCase();
  const textes = champs.textes.filter((t) => q === "" || t.libelle.toLowerCase().includes(q) || saisie[t.k]?.toLowerCase().includes(q));
  const blocsTextes = [...new Set(textes.map((t) => t.bloc))];
  const nbModifies = champs.textes.filter((t) => saisie[t.k] !== (contenu.textes?.[t.k] ?? t.defaut)).length;

  return (
    <>
      <div className="adm-entete svc-barre">
        <nav className="prd-onglets" aria-label="Contenu de la réalisation">
          {(
            [
              ["images", `Images (${champs.images.length})`],
              ["textes", `Textes (${champs.textes.length})`],
              ["services", `Services (${services.length})`],
              ["domaines", `Domaines (${domaines.filter(coche).length})`],
            ] as const
          ).map(([id, libelle]) => (
            <button key={id} type="button" className={onglet === id ? "actif" : undefined} aria-pressed={onglet === id} onClick={() => setOnglet(id)}>
              {libelle}
            </button>
          ))}
        </nav>
        <div className="svc-actions">
          {aPublier && <span className="svc-attente">Modifications à publier</span>}
          <a className="adm-btn" href={route} target="_blank" rel="noopener">
            Voir la page ↗
          </a>
          <button type="button" className="adm-btn primaire" disabled={occupe !== "" || !aPublier} onClick={() => void publier()}>
            {occupe === "publier" ? "Publication…" : "Publier"}
          </button>
        </div>
      </div>

      {message !== null && (
        <p className={"adm-alerte" + (message.erreur ? "" : " adm-ok")} role="status">
          {message.texte}
        </p>
      )}

      {onglet === "images" &&
        (champs.images.length === 0 ? (
          <p className="adm-vide">Cette fiche n’a pas d’image modifiable.</p>
        ) : (
          <ul className="prd-images">
            {champs.images.map((im) => {
              const modif = effective(im);
              const media = modif?.media ?? modif?.src;
              const src = srcAffichee(modif, im, true);
              return (
                <li key={im.k} className="prd-carte">
                  <div className="prd-image">
                    <img src={src} alt="" loading="lazy" />
                    {media !== undefined && <em className="prd-badge">Remplacée</em>}
                  </div>
                  <div className="prd-corps">
                    <h3>{libelleBloc(im.bloc)}</h3>
                    <small>{im.alt || "Sans description"}</small>
                    <div className="prd-boutons">
                      <label className="adm-btn primaire" aria-disabled={occupe !== ""}>
                        {occupe === im.k ? "Envoi…" : "Changer l’image"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={occupe !== ""}
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            e.target.value = "";
                            if (f !== null) ouvrirCadrage(f, im.width / Math.max(1, im.height), `${im.width} × ${im.height} px`, (fichier, zone) => changerImage(im, fichier, zone));
                          }}
                        />
                      </label>
                      {media !== undefined && (
                        <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void changerImage(im, null)}>
                          Rétablir
                        </button>
                      )}
                      {(contenu.images?.[im.k]?.suite?.length ?? 0) < SUITE_MAX && (
                        <label className="adm-btn" aria-disabled={occupe !== ""}>
                          + Ajouter une image à côté
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={occupe !== ""}
                            onChange={(e) => {
                              const f = e.target.files?.[0] ?? null;
                              e.target.value = "";
                              if (f !== null) ouvrirCadrage(f, im.width / Math.max(1, im.height), `${im.width} × ${im.height} px`, (fichier, zone) => ajouterACote(im, fichier, zone));
                            }}
                          />
                        </label>
                      )}
                    </div>
                    {(contenu.images?.[im.k]?.suite?.length ?? 0) > 0 && (
                      <ul className="prd-suite">
                        {contenu.images![im.k].suite!.map((s, i, tous) => (
                          <li key={(s.media ?? s.src ?? "") + i}>
                            <img src={s.media !== undefined ? `/media/${s.media}-800.webp` : s.src} alt="" loading="lazy" />
                            <button type="button" className="adm-btn danger" disabled={occupe !== ""} onClick={() => void enregistrerSuite(im, tous.filter((_, j) => j !== i), "Image ajoutée retirée. Pensez à publier.")}>
                              Retirer
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ))}

      {onglet === "textes" && (
        <>
          <div className="prd-barre prd-barre-textes">
            <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un texte…" aria-label="Rechercher un texte" />
            <span className="adm-espace" />
            <span className="adm-note">{nbModifies > 0 ? `${nbModifies} texte${nbModifies > 1 ? "s" : ""} modifié${nbModifies > 1 ? "s" : ""}` : "Aucun changement"}</span>
            <button type="button" className="adm-btn primaire" disabled={occupe !== "" || nbModifies === 0} onClick={() => void enregistrerTextes()}>
              {occupe === "textes" ? "Enregistrement…" : "Enregistrer les textes"}
            </button>
          </div>
          {blocsTextes.map((bloc) => (
            <section key={bloc} className="prd-texte-groupe">
              <h2>{libelleBloc(bloc)}</h2>
              {textes
                .filter((t) => t.bloc === bloc)
                .map((t) => (
                  <label key={t.k} className="prd-texte">
                    <span>{t.libelle}</span>
                    <textarea value={saisie[t.k] ?? ""} rows={Math.min(8, Math.max(1, Math.ceil((saisie[t.k] ?? "").length / 90)))} maxLength={4000} onChange={(e) => setSaisie({ ...saisie, [t.k]: e.target.value })} />
                  </label>
                ))}
            </section>
          ))}
          {blocsTextes.length === 0 && <p className="adm-vide">Aucun texte ne correspond.</p>}
        </>
      )}

      {onglet === "services" && <GestionServices route={route} csrf={csrf} services={services} />}

      {onglet === "domaines" && (
        <>
          <p className="adm-note">Les domaines déjà cochés sont ceux où cette réalisation figure aujourd’hui. La photo est celle de la tuile. Décochez pour la retirer, ou cochez un autre domaine : sa photo part de l’image principale, et se change ici.</p>
          <ul className="dom-grille">
            {domaines.map((d) => {
              const choisi = coche(d);
              const media = contenu.domaines?.[d.route]?.media;
              const src = media !== undefined ? `/media/${media}-800.webp` : (d.image ?? imagePrincipale());
              return (
                <li key={d.route} className={choisi ? "actif" : undefined}>
                  <label className="dom-entete">
                    <input type="checkbox" checked={choisi} disabled={occupe !== ""} onChange={(e) => void definirDomaine(d, e.target.checked)} />
                    <span>
                      <strong>{d.libelle}</strong>
                      <small>{choisi ? (d.present ? "Déjà sur cette page" : "Ajouté à cette page") : "Pas sur cette page"}</small>
                    </span>
                  </label>
                  {choisi && (
                    <>
                      <div className="dom-visuel">{src !== null ? <img src={src} alt="" /> : <span>Sans photo</span>}</div>
                      <p className="dom-legende">{media !== undefined ? "Photo choisie pour ce domaine" : d.image !== null ? "Photo actuelle de la page" : "Image principale de la réalisation"}</p>
                      <div className="dom-actions">
                        <label className="adm-btn primaire">
                          {occupe === d.route ? "Envoi…" : "Changer la photo"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={occupe !== ""}
                            onChange={(e) => {
                              const f = e.target.files?.[0] ?? null;
                              e.target.value = "";
                              if (f !== null) ouvrirCadrage(f, 4 / 3, "1600 × 1200 px", (fichier, zone) => photoDomaine(d, fichier, zone));
                            }}
                          />
                        </label>
                        {media !== undefined && (
                          <button type="button" className="adm-btn" disabled={occupe !== ""} onClick={() => void photoDomaine(d, null)}>
                            Photo d’origine
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {cadrage !== null && (
        <CadrageImage
          src={cadrage.src}
          ratio={cadrage.ratio}
          legende={cadrage.legende}
          occupe={occupe !== ""}
          erreur={message?.erreur === true ? message.texte : null}
          onAnnuler={fermerCadrage}
          onAppliquer={(zone) => {
            void cadrage.envoyer(cadrage.fichier, zone).then((ok) => {
              if (!ok) return;
              URL.revokeObjectURL(cadrage.src);
              setCadrage(null);
            });
          }}
        />
      )}
    </>
  );
}
