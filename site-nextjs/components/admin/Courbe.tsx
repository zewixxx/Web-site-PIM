/* Histogramme des visites par jour (CSS pur) et variation par rapport à la période précédente. */
export function Variation({ actuel, precedent }: { actuel: number; precedent: number }) {
  if (precedent === 0) return <span className="adm-delta">{actuel > 0 ? "nouveau" : "—"}</span>;
  const pc = Math.round(((actuel - precedent) / precedent) * 100);
  return <span className={"adm-delta " + (pc >= 0 ? "haut" : "bas")}>{(pc >= 0 ? "▲ +" : "▼ ") + pc + " %"}</span>;
}

export default function Courbe({ jours, compact = false }: { jours: { date: string; v: number; u: number }[]; compact?: boolean }) {
  const max = Math.max(1, ...jours.map((j) => j.v));
  const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  return (
    <div className={"adm-courbe" + (compact ? " compact" : "")} role="img" aria-label={`Visites par jour, du ${fmt(jours[0].date)} au ${fmt(jours[jours.length - 1].date)}`}>
      <div className="adm-barres">
        {jours.map((j) => (
          <div key={j.date} className="adm-barre-jour" title={`${fmt(j.date)} : ${j.v} visite${j.v > 1 ? "s" : ""}, ${j.u} visiteur${j.u > 1 ? "s" : ""}`}>
            <i style={{ height: Math.max(j.v > 0 ? 4 : 1, Math.round((j.v / max) * 100)) + "%" }} />
          </div>
        ))}
      </div>
      {!compact && (
        <div className="adm-axe">
          <span>{fmt(jours[0].date)}</span>
          <span>{fmt(jours[jours.length - 1].date)}</span>
        </div>
      )}
    </div>
  );
}
