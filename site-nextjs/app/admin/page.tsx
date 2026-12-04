/* /admin : page de connexion, ou tableau de bord quand on est connecté. */
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Console from "@/components/admin/Console";
import { BoutonsPublication } from "@/components/admin/Publication";
import { administrationActive, sessionCourante } from "@/lib/server/admin";
import { ecranProtege } from "@/lib/server/admin-ecrans";
import BoutonCreation from "@/components/admin/BoutonCreation";
import { catalogue, groupesDe } from "@/lib/server/catalogue";
import { historique, libelleDe, manifeste } from "@/lib/server/contenu";
import { lireBrouillon } from "@/lib/server/contenu-lecture";
import Courbe, { Variation } from "@/components/admin/Courbe";
import { activiteAdmin, alertesSecurite } from "@/lib/server/journal";
import { statistiques } from "@/lib/server/stats";

const MESSAGES: Record<string, string> = {
  identifiants: "Identifiant ou mot de passe incorrect.",
  bloque: "Trop de tentatives échouées. Réessayez dans quelques minutes.",
};

const ACCES_RAPIDE = ["/", "/pages/contact/contact", "/pages/entreprise/a-propos", "/pages/industrie/industrie"];

const dateLongue = (iso: string) => new Date(iso).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });

export default async function PageAdmin({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  await connection();
  if (!administrationActive()) notFound();
  if ((await sessionCourante()) === null) return <Connexion erreur={MESSAGES[(await searchParams).e ?? ""]} />;

  const { session, modifiees, publie } = await ecranProtege();
  const [versions, activite, alertes, stats, brouillon] = await Promise.all([historique(), activiteAdmin(8), alertesSecurite(24), statistiques(7), lireBrouillon()]);
  const nbPages = Object.keys(manifeste).length + Object.values(brouillon.pages).filter((p) => p.creee !== undefined).length;
  const groupes = groupesDe(catalogue(brouillon));
  /* Garde-fou : la publication remplace chaque page par son brouillon. On signale les pages dont le brouillon a perdu
     des textes, photos ou volets « Ce produit chez vous » qui sont actuellement en ligne. */
  const manquants = (avant?: object, apres?: object): number => Object.keys(avant ?? {}).filter((k) => !Object.hasOwn(apres ?? {}, k)).length;
  const pertes = modifiees.flatMap((r) => {
    const avant = publie.pages[r];
    const apres = brouillon.pages[r];
    if (avant === undefined || r.startsWith("_")) return [];
    const n = manquants(avant.textes, apres?.textes) + manquants(avant.images, apres?.images) + manquants(avant.domaines, apres?.domaines);
    return n > 0 ? [{ route: r, n }] : [];
  });

  return (
    <Console csrf={session.csrf} actif="tableau" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Tableau de bord</h1>

      <section className="adm-bienvenue" aria-labelledby="bienvenue">
        <h2 id="bienvenue">Bienvenue dans l’administration de PIM Industrie</h2>
        <p>Modifiez les textes, les images et les liens, créez des pages et des réalisations, ajoutez des blocs (texte, photos, texte posé sur une image…), changez le menu et les couleurs : comme dans WordPress, sans toucher au code.</p>
        <div className="adm-etapes">
          <div>
            <b>1</b>
            <h3>Choisissez ou créez une page</h3>
            <p>Ouvrez la liste des pages et cliquez sur « Modifier », ou ajoutez une nouvelle page ou une nouvelle réalisation.</p>
          </div>
          <div>
            <b>2</b>
            <h3>Cliquez sur ce que vous voulez changer</h3>
            <p>Dans la page affichée, cliquez sur un texte, une image, un bouton ou un bloc, puis modifiez-le dans le panneau de gauche. « + Ajouter un bloc » ajoute du contenu.</p>
          </div>
          <div>
            <b>3</b>
            <h3>Enregistrez, puis publiez</h3>
            <p>« Enregistrer le brouillon » garde votre travail en privé. « Publier » le met en ligne.</p>
          </div>
        </div>
        <p style={{ margin: "18px 0 0" }}>
          <Link className="adm-btn primaire grand" href="/admin/editer?page=%2F">
            Modifier la page d’accueil
          </Link>{" "}
          <Link className="adm-btn grand" href="/admin/pages">
            Voir toutes les pages
          </Link>
        </p>
        <p style={{ margin: "10px 0 0", display: "flex", flexWrap: "wrap", gap: 10 }}>
          <BoutonCreation csrf={session.csrf} groupes={groupes} modele="page" libelle="+ Ajouter une page" primaire={false} grand />
          <BoutonCreation csrf={session.csrf} groupes={groupes} modele="produit" libelle="+ Ajouter une réalisation" primaire={false} grand />
          <Link className="adm-btn grand" href="/admin/apparence">
            Menu, pied de page et couleurs
          </Link>
        </p>
      </section>

      <div className="adm-widgets">
        <section className="adm-widget" aria-labelledby="w-visites">
          <h2 id="w-visites">Visites des 7 derniers jours</h2>
          <p className="adm-gros">
            <b>{stats.visites}</b> <Variation actuel={stats.visites} precedent={stats.precedentVisites} />
          </p>
          <Courbe jours={stats.jours} compact />
          <p className="adm-note" style={{ margin: "8px 0 0" }}>
            {stats.visiteurs} visiteur{stats.visiteurs > 1 ? "s" : ""} · <Link href="/admin/statistiques">Voir le détail</Link>
          </p>
        </section>
        <section className="adm-widget" aria-labelledby="w-glance">
          <h2 id="w-glance">En un coup d’œil</h2>
          <ul className="adm-chiffres">
            <li>
              <Link href="/admin/pages">
                <b>{nbPages}</b> pages
              </Link>
            </li>
            <li>
              <Link href="/admin/pages?filtre=brouillons">
                <b>{modifiees.length}</b> brouillon{modifiees.length > 1 ? "s" : ""} à publier
              </Link>
            </li>
            <li>
              <Link href="/admin/versions">
                <b>{versions.length}</b> version{versions.length > 1 ? "s" : ""} archivée{versions.length > 1 ? "s" : ""}
              </Link>
            </li>
          </ul>
          <p className="adm-note">{publie.modifie !== undefined ? "Dernière publication : " + dateLongue(publie.modifie) : "Aucune publication pour le moment : le site affiche son contenu d’origine."}</p>
        </section>

        <section className="adm-widget" aria-labelledby="w-publier">
          <h2 id="w-publier">Publication</h2>
          <p>
            {modifiees.length === 0 ? "Le site publié est à jour." : `${modifiees.length} page${modifiees.length > 1 ? "s" : ""} modifiée${modifiees.length > 1 ? "s" : ""}, pas encore en ligne :`}
          </p>
          {modifiees.length > 0 && (
            <ul className="adm-simple">
              {modifiees.map((r) => (
                <li key={r}>
                  <Link href={r === "_reglages" ? "/admin/apparence" : r === "_images" ? "/admin/medias?onglet=site" : "/admin/editer?page=" + encodeURIComponent(r)}>{libelleDe(r, brouillon.pages, publie.pages)}</Link>
                </li>
              ))}
            </ul>
          )}
          {pertes.length > 0 && (
            <div className="adm-note" role="alert">
              <p>
                <b>⚠ À vérifier avant de publier :</b> sur {pertes.length > 1 ? "ces pages" : "cette page"}, le brouillon ne contient plus certains textes ou photos
                actuellement en ligne. Publier les remplacerait par le contenu d’origine.
              </p>
              <ul className="adm-simple">
                {pertes.map((p) => (
                  <li key={p.route}>
                    <Link href={"/admin/editer?page=" + encodeURIComponent(p.route)}>{libelleDe(p.route, brouillon.pages, publie.pages)}</Link> : {p.n} élément{p.n > 1 ? "s" : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <BoutonsPublication csrf={session.csrf} nombre={modifiees.length} />
        </section>

        <section className="adm-widget" aria-labelledby="w-rapide">
          <h2 id="w-rapide">Accès rapide</h2>
          <ul className="adm-simple">
            {ACCES_RAPIDE.filter((r) => Object.hasOwn(manifeste, r)).map((r) => (
              <li key={r}>
                <Link href={"/admin/editer?page=" + encodeURIComponent(r)}>{manifeste[r].libelle}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="adm-widget" aria-labelledby="w-activite">
          <h2 id="w-activite">Activité récente</h2>
          {alertes > 0 && (
            <p className="adm-note" role="status">
              ⚠ {alertes} tentative{alertes > 1 ? "s" : ""} d’accès refusée{alertes > 1 ? "s" : ""} ces dernières 24 h (mauvais mot de passe ou requête suspecte). Si ce n’était pas vous, changez le mot de passe.
            </p>
          )}
          {activite.length === 0 ? (
            <p className="adm-note">Rien à signaler pour le moment.</p>
          ) : (
            <ul className="adm-simple adm-activite">
              {activite.map((a, i) => (
                <li key={i}>
                  <small>{dateLongue(a.date)}</small>
                  {a.message}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Console>
  );
}

function Connexion({ erreur }: { erreur: string | undefined }) {
  return (
    <main className="adm-login">
      <div className="adm-carte">
        <img src="/img/logo-pim-industrie.webp" alt="PIM Industrie" width="170" height="36" />
        <form method="post" action="/admin/api/connexion">
          <label className="adm-champ">
            <span>Identifiant</span>
            <input type="text" name="identifiant" autoComplete="username" required maxLength={100} autoFocus />
          </label>
          <label className="adm-champ">
            <span>Mot de passe</span>
            <input type="password" name="mot_de_passe" autoComplete="current-password" required maxLength={256} />
          </label>
          {erreur !== undefined && (
            <p className="adm-alerte" role="alert">
              {erreur}
            </p>
          )}
          <button type="submit" className="adm-btn primaire grand">
            Se connecter
          </button>
        </form>
        <p className="adm-retour">
          <Link href="/">← Retour au site</Link>
        </p>
      </div>
    </main>
  );
}
