/* /admin/statistiques : fréquentation de la semaine ou du mois, comparée à la période précédente. */
import Link from "next/link";
import Console from "@/components/admin/Console";
import Courbe, { Variation } from "@/components/admin/Courbe";
import { ecranProtege } from "@/lib/server/admin-ecrans";
import { libelleDe } from "@/lib/server/contenu";
import { lireBrouillon } from "@/lib/server/contenu-lecture";
import { statistiques } from "@/lib/server/stats";

export default async function PageStatistiques({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const { session, modifiees } = await ecranProtege();
  const mois = (await searchParams).periode === "mois";
  const nb = mois ? 30 : 7;
  const [s, brouillon] = await Promise.all([statistiques(nb), lireBrouillon()]);
  const total = Math.max(1, s.pages.reduce((t, [, n]) => t + n, 0));
  const sources = Math.max(1, s.sources.reduce((t, [, n]) => t + n, 0));

  return (
    <Console csrf={session.csrf} actif="stats" enAttente={modifiees.length}>
      <div className="adm-entete">
        <h1 className="adm-titre-page">Statistiques</h1>
        <div className="adm-periode" role="group" aria-label="Période">
          <Link href="/admin/statistiques" className={mois ? undefined : "actif"} aria-current={mois ? undefined : "true"}>
            7 jours
          </Link>
          <Link href="/admin/statistiques?periode=mois" className={mois ? "actif" : undefined} aria-current={mois ? "true" : undefined}>
            30 jours
          </Link>
        </div>
      </div>

      <div className="adm-kpis">
        <div>
          <small>Visites</small>
          <b>{s.visites}</b>
          <Variation actuel={s.visites} precedent={s.precedentVisites} />
        </div>
        <div>
          <small>Visiteurs</small>
          <b>{s.visiteurs}</b>
          <Variation actuel={s.visiteurs} precedent={s.precedentVisiteurs} />
        </div>
        <div>
          <small>Moyenne par jour</small>
          <b>{Math.round(s.visites / nb)}</b>
          <Variation actuel={s.visites} precedent={s.precedentVisites} />
        </div>
      </div>
      <p className="adm-note">Variation par rapport aux {nb} jours précédents.</p>

      <section className="adm-widget" aria-labelledby="s-courbe">
        <h2 id="s-courbe">Visites par jour</h2>
        <Courbe jours={s.jours} />
      </section>

      <div className="adm-widgets" style={{ marginTop: 20 }}>
        <section className="adm-widget" aria-labelledby="s-pages">
          <h2 id="s-pages">Pages les plus vues</h2>
          {s.pages.length === 0 ? (
            <p className="adm-note">Aucune visite enregistrée sur cette période.</p>
          ) : (
            <ul className="adm-classement">
              {s.pages.map(([route, n]) => (
                <li key={route}>
                  <span style={{ width: Math.round((n / s.pages[0][1]) * 100) + "%" }} aria-hidden="true" />
                  <Link href={"/admin/editer?page=" + encodeURIComponent(route)}>{libelleDe(route, brouillon.pages)}</Link>
                  <b>{n}</b>
                  <small>{Math.round((n / total) * 100)} %</small>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="adm-widget" aria-labelledby="s-sources">
          <h2 id="s-sources">D’où viennent les visiteurs</h2>
          {s.sources.length === 0 ? (
            <p className="adm-note">Aucune visite enregistrée sur cette période.</p>
          ) : (
            <ul className="adm-classement">
              {s.sources.map(([hote, n]) => (
                <li key={hote}>
                  <span style={{ width: Math.round((n / s.sources[0][1]) * 100) + "%" }} aria-hidden="true" />
                  <em>{hote}</em>
                  <b>{n}</b>
                  <small>{Math.round((n / sources) * 100)} %</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <p className="adm-note" style={{ marginTop: 18 }}>
        Mesure interne, sans cookie ni donnée personnelle : une visite est une page vue ; un visiteur est compté une fois par jour. Vos propres passages (connecté à l’administration) et les robots ne sont pas
        comptés. Le suivi démarre à la mise en service de cette fonction.
      </p>
    </Console>
  );
}
