/* /admin/versions : versions publiées précédentes, rechargeables dans le brouillon (équivalent des révisions de WordPress). */
import Console from "@/components/admin/Console";
import { Historique } from "@/components/admin/Publication";
import { ecranProtege } from "@/lib/server/admin-ecrans";
import { historique } from "@/lib/server/contenu";

export default async function PageVersions() {
  const { session, modifiees } = await ecranProtege();
  const versions = await historique();
  return (
    <Console csrf={session.csrf} actif="versions" enAttente={modifiees.length}>
      <h1 className="adm-titre-page">Versions précédentes</h1>
      <p className="adm-note">
        À chaque publication, la version du site qui était en ligne est archivée. Vous pouvez en recharger une dans le brouillon, puis la publier pour revenir en arrière.
      </p>
      <div className="adm-boite">
        <Historique csrf={session.csrf} versions={versions} />
      </div>
    </Console>
  );
}
