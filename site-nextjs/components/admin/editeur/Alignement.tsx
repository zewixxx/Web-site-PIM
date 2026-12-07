/* Choix de l'alignement d'un bloc (gauche, centré, droite). */

export default function Alignement({ valeur, onChange }: { valeur: "gauche" | "centre" | "droite"; onChange: (align: "gauche" | "centre" | "droite") => void }) {
  const choix = [
    ["gauche", "Gauche"],
    ["centre", "Centré"],
    ["droite", "Droite"],
  ] as const;
  return (
    <div className="wpe-align" role="group" aria-label="Alignement du bloc">
      {choix.map(([id, libelle]) => (
        <button type="button" key={id} className={valeur === id ? "actif" : undefined} aria-pressed={valeur === id} onClick={() => onChange(id)}>
          {libelle}
        </button>
      ))}
    </div>
  );
}
