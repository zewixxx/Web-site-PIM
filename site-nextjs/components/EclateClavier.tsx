import Link from "next/link";

const TOUCHES = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => [168 + c * 46, 46 + r * 46] as const));

function Defs() {
  return (
    <defs>
      <linearGradient id="lexan" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f3f0eb" />
        <stop offset="1" stopColor="#c9c3bb" />
      </linearGradient>
      <linearGradient id="verre" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8fd9cf" />
        <stop offset="1" stopColor="#1d3d42" />
      </linearGradient>
      <radialGradient id="dome" cx="38%" cy="32%">
        <stop offset="0" stopColor="#fff" />
        <stop offset=".55" stopColor="#c8c8c8" />
        <stop offset="1" stopColor="#6e6e6e" />
      </radialGradient>
      <linearGradient id="cuivre" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#e7d7a2" />
        <stop offset="1" stopColor="#b8904a" />
      </linearGradient>
    </defs>
  );
}

function Face() {
  return (
    <svg viewBox="0 0 320 200">
      <Defs />
      <rect width="320" height="200" rx="10" fill="url(#lexan)" stroke="#a39d95" />
      <rect x="18" y="18" width="112" height="70" rx="4" fill="#162023" />
      <rect x="24" y="24" width="100" height="58" rx="2" fill="url(#verre)" />
      <rect x="24" y="24" width="100" height="16" fill="#fff" opacity=".18" />
      {TOUCHES.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="16" fill="#f7f5f2" stroke="#9c968e" />
          <circle cx={x} cy={y} r="11" fill="none" stroke="#d4cfc8" />
        </g>
      ))}
      <text x="20" y="186" fontSize="13" fill="#970232" fontFamily="var(--font-roboto), Roboto, sans-serif" fontWeight="700">PIM</text>
    </svg>
  );
}

function CircuitLed() {
  const trous = TOUCHES.map(([x, y]) => `M${x + 11} ${y}a11 11 0 1 0 -22 0a11 11 0 1 0 22 0`).join("");
  return (
    <svg viewBox="0 0 320 200">
      <Defs />
      <path fill="#146b40" stroke="#0d4a2c" fillRule="evenodd" d={`M10 0h300a10 10 0 0 1 10 10v180a10 10 0 0 1-10 10H10A10 10 0 0 1 0 190V10A10 10 0 0 1 10 0z${trous}`} />
      <path d="M36 40h90M36 70h70M150 36h140M150 82h120M150 128h130" stroke="url(#cuivre)" strokeWidth="2" fill="none" />
      <rect x="40" y="48" width="18" height="9" rx="1" fill="#f4f4f0" />
      <rect x="64" y="48" width="12" height="9" rx="1" fill="#111" />
      <rect x="80" y="48" width="12" height="9" rx="1" fill="#e6c56a" />
      <rect x="142" y="198" width="36" height="52" fill="#d7e6de" stroke="#8eaea2" />
      <path d="M150 206v36M160 206v36M170 206v36" stroke="#146b40" strokeWidth="1.4" />
    </svg>
  );
}

function CircuitCoupelles() {
  return (
    <svg viewBox="0 0 320 200">
      <Defs />
      <rect width="320" height="200" rx="10" fill="#c6a15a" opacity=".55" />
      <rect x="8" y="8" width="304" height="184" rx="8" fill="#187646" stroke="#0e4e2e" />
      <path d="M28 150h260M40 166h200" stroke="url(#cuivre)" strokeWidth="1.6" fill="none" />
      {TOUCHES.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="12" fill="url(#dome)" stroke="#5c5c5c" />
      ))}
      <rect x="142" y="198" width="36" height="52" fill="#d7e6de" stroke="#8eaea2" />
      <path d="M150 206v36M160 206v36M170 206v36" stroke="#146b40" strokeWidth="1.4" />
    </svg>
  );
}

function Dos() {
  return (
    <svg viewBox="0 0 320 200">
      <Defs />
      <rect width="320" height="200" rx="10" fill="#1c1e1d" stroke="#050505" />
      <rect x="22" y="22" width="104" height="62" rx="3" fill="#0a1012" stroke="#3a3a3a" />
      <rect x="28" y="28" width="92" height="50" rx="2" fill="#102428" />
      <rect x="22" y="150" width="86" height="26" rx="2" fill="#111" stroke="#555" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={30 + i * 9} y="156" width="4" height="14" rx="0.5" fill="#c6a15a" />
      ))}
    </svg>
  );
}

const COUCHES = [
  { n: "3", titre: "Façade graphique", texte: "Le décor, la fenêtre et l’entretoise des LED tiennent sur le même film Lexan. Une sérigraphie, puis une découpe.", dessin: <Face /> },
  { n: "2", titre: "Circuit des LED", texte: "Les LED sont posées sur le circuit, dans l’espace laissé aux coupelles. Sérigraphie conductrice et pose des composants.", dessin: <CircuitLed /> },
  { n: "1", titre: "Circuit à coupelles", texte: "Les coupelles métalliques et l’adhésif du dos partagent le même film. Le clic est là, sans collage en plus.", dessin: <CircuitCoupelles /> },
  { n: "0", titre: "Carte support", texte: "Le dos rigide reçoit l’écran. Le clavier souple y est laminé, et la limande rejoint votre électronique.", dessin: <Dos /> },
];

export default function EclateClavier() {
  const pile = [...COUCHES].reverse();
  return (
    <section className="eclate" id="couches" aria-labelledby="eclate-titre">
      <div className="eclate-pin">
        <div className="eclate-scene" aria-hidden="true">
          <div className="pile eco">
            {pile.map((c, i) => (
              <div key={c.n} className="couche" style={{ ["--i" as string]: i, zIndex: i }}>{c.dessin}</div>
            ))}
          </div>
        </div>
        <div className="eclate-textes">
          <p className="k">Écoconception</p>
          <h2 id="eclate-titre">Quatre couches suffisent.</h2>
          <p className="lead">Sur un clavier classique, dix films s’empilent. Ici, la façade, les LED et les coupelles tiennent dans quatre couches. Neuf étapes au lieu de quinze.</p>
          <ol>
            {COUCHES.map((c) => (
              <li key={c.n} className="ecl-note">
                <span>{c.n}</span>
                <div>
                  <strong>{c.titre}</strong>
                  <p>{c.texte}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link className="more" href="/pages/industrie/claviers/clavier-membrane">Le clavier à membrane</Link>
        </div>
      </div>
    </section>
  );
}
