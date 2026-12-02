"use client";
/* Avant d'appliquer une image : toute la photo est visible, et un cadre en pointillés (le format de l'emplacement tel
   qu'il est affiché sur la page) se déplace et change de taille.
   Le cadre peut être plus petit que la photo (on en garde une partie) ou plus grand (toute la photo est gardée, les
   bords vides deviennent transparents) : « Photo entière » et « Remplir le cadre » donnent les deux réglages extrêmes. */
import { useCallback, useEffect, useRef, useState } from "react";

export interface Cadrage {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Props {
  src: string;
  /** Largeur / hauteur de l'emplacement. */
  ratio: number;
  legende: string;
  occupe?: boolean;
  erreur?: string | null;
  onAnnuler: () => void;
  onAppliquer: (cadrage: Cadrage) => void;
}

type Zone = Cadrage;

/** Cadre au format de l'emplacement qui remplit l'emplacement de photo (la photo déborde, on en coupe un peu). */
function zoneRemplir(nw: number, nh: number, ratio: number): Zone {
  let w = nw;
  let h = w / ratio;
  if (h > nh) {
    h = nh;
    w = h * ratio;
  }
  return { x: (nw - w) / 2, y: (nh - h) / 2, w, h };
}

/** Cadre au format de l'emplacement qui contient toute la photo (bords vides transparents). */
function zoneEntiere(nw: number, nh: number, ratio: number): Zone {
  let w = nw;
  let h = w / ratio;
  if (h < nh) {
    h = nh;
    w = h * ratio;
  }
  return { x: (nw - w) / 2, y: (nh - h) / 2, w, h };
}

/** Position d'un côté du cadre : il garde toujours une partie de la photo. */
const borne = (v: number, taille: number, image: number) => (taille <= image ? Math.max(0, Math.min(image - taille, v)) : Math.max(image - taille, Math.min(0, v)));

export default function CadrageImage({ src, ratio, legende, occupe = false, erreur = null, onAnnuler, onAppliquer }: Props) {
  const format = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  const [scene] = useState(() => {
    if (typeof window === "undefined") return { w: 720, h: 460 };
    const w = Math.max(280, Math.min(900, window.innerWidth - 300));
    const h = Math.max(240, Math.min(560, Math.round(window.innerHeight * 0.58)));
    return { w, h };
  });
  const [dim, setDim] = useState<{ nw: number; nh: number } | null>(null);
  const [zone, setZone] = useState<Zone | null>(null);
  const [echec, setEchec] = useState(false);
  const maintien = useRef<{ delai: number; suite: number | null } | null>(null);
  const glisse = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const arreter = useCallback(() => {
    const cours = maintien.current;
    if (cours === null) return;
    window.clearTimeout(cours.delai);
    if (cours.suite !== null) window.clearInterval(cours.suite);
    maintien.current = null;
  }, []);

  useEffect(() => arreter, [arreter]);

  const placer = useCallback(
    (z: Zone): Zone => (dim === null ? z : { ...z, x: borne(z.x, z.w, dim.nw), y: borne(z.y, z.h, dim.nh) }),
    [dim],
  );

  const deplacer = useCallback((dx: number, dy: number) => setZone((z) => (z === null ? z : placer({ ...z, x: z.x + dx, y: z.y + dy }))), [placer]);

  /** Agrandit ou réduit le cadre autour de son centre, entre un petit cadre et « photo entière ». */
  const changerTaille = useCallback(
    (facteur: number) => {
      setZone((z) => {
        if (z === null || dim === null) return z;
        const max = zoneEntiere(dim.nw, dim.nh, format);
        let w = Math.min(max.w, z.w * facteur);
        let h = w / format;
        if (h > max.h) {
          h = max.h;
          w = h * format;
        }
        if (w < 48 || h < 48) return z;
        const cx = z.x + z.w / 2;
        const cy = z.y + z.h / 2;
        return placer({ x: cx - w / 2, y: cy - h / 2, w, h });
      });
    },
    [dim, format, placer],
  );

  const pas = dim === null ? 0 : Math.max(8, Math.round(Math.min(dim.nw, dim.nh) * 0.025));

  function tenir(action: () => void) {
    arreter();
    action();
    const cours = { delai: 0, suite: null as number | null };
    cours.delai = window.setTimeout(() => {
      cours.suite = window.setInterval(action, 55);
    }, 260);
    maintien.current = cours;
  }

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (occupe || dim === null) return;
      if (e.key === "Escape") {
        onAnnuler();
        return;
      }
      const geste =
        e.key === "ArrowLeft" ? () => deplacer(-pas, 0)
        : e.key === "ArrowRight" ? () => deplacer(pas, 0)
        : e.key === "ArrowUp" ? () => deplacer(0, -pas)
        : e.key === "ArrowDown" ? () => deplacer(0, pas)
        : e.key === "+" || e.key === "=" ? () => changerTaille(1.06)
        : e.key === "-" || e.key === "_" ? () => changerTaille(0.94)
        : null;
      if (geste === null) return;
      e.preventDefault();
      geste();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [changerTaille, deplacer, dim, occupe, onAnnuler, pas]);

  function appliquer() {
    if (zone === null || occupe) return;
    onAppliquer({ x: Math.round(zone.x), y: Math.round(zone.y), w: Math.max(1, Math.round(zone.w)), h: Math.max(1, Math.round(zone.h)) });
  }

  /* La scène montre la photo entière et la place autour qu'un cadre « photo entière » peut prendre. */
  const monde = dim === null ? null : zoneEntiere(dim.nw, dim.nh, format);
  const echelle = monde === null ? 1 : Math.min(scene.w / monde.w, scene.h / monde.h) * 0.96;
  const origineX = monde === null ? 0 : (scene.w - monde.w * echelle) / 2 - monde.x * echelle;
  const origineY = monde === null ? 0 : (scene.h - monde.h * echelle) / 2 - monde.y * echelle;
  const max = monde;
  const auMax = zone !== null && max !== null && zone.w >= max.w - 1.5;
  const auMin = zone !== null && (zone.w <= 52 || zone.h <= 52);
  const bloque = dim === null || occupe;
  const deborde = zone !== null && dim !== null && (zone.x < -0.5 || zone.y < -0.5 || zone.x + zone.w > dim.nw + 0.5 || zone.y + zone.h > dim.nh + 0.5);

  const bouton = (fleche: string, mot: string, action: () => void, disabled: boolean) => (
    <button
      type="button"
      className="adm-btn cad-touche"
      disabled={disabled}
      aria-label={mot}
      onPointerDown={(e) => {
        if (disabled) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        tenir(action);
      }}
      onPointerUp={arreter}
      onPointerCancel={arreter}
    >
      <span>{fleche}</span>
      <small>{mot}</small>
    </button>
  );

  return (
    <div className="mdl-voile cad-voile" onMouseDown={(e) => e.target === e.currentTarget && !occupe && onAnnuler()}>
      <div className="mdl-fenetre cad-fenetre" role="dialog" aria-modal="true" aria-labelledby="cad-titre">
        <header className="mdl-haut">
          <div>
            <h2 id="cad-titre">Ajuster l’image</h2>
            <p className="adm-note">
              Le cadre en pointillés est ce qui sera affiché ({legende}). Faites-le glisser, agrandissez-le ou réduisez-le (molette de la souris, boutons ou touches + et −). Il peut dépasser de la photo
              pour la garder entière.
            </p>
          </div>
          <span className="adm-espace" />
          <button type="button" className="svc-fermer" onClick={onAnnuler} disabled={occupe} aria-label="Fermer">
            ×
          </button>
        </header>
        <div className="cad-corps">
          {echec ? (
            <p className="adm-alerte">Cette image ne peut pas être affichée.</p>
          ) : (
            <div
              className="cad-scene"
              style={{ width: scene.w, height: scene.h }}
              onWheel={(e) => {
                if (bloque) return;
                changerTaille(e.deltaY < 0 ? 1.05 : 0.95);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                draggable={false}
                style={dim === null ? { opacity: 0 } : { left: origineX, top: origineY, width: dim.nw * echelle, height: dim.nh * echelle }}
                onLoad={(e) => {
                  const im = e.currentTarget;
                  if (im.naturalWidth < 1 || im.naturalHeight < 1) {
                    setEchec(true);
                    return;
                  }
                  setDim({ nw: im.naturalWidth, nh: im.naturalHeight });
                  setZone(zoneRemplir(im.naturalWidth, im.naturalHeight, format));
                }}
                onError={() => setEchec(true)}
              />
              {zone !== null && (
                <div
                  className={"cad-cadre" + (deborde ? " deborde" : "")}
                  style={{ left: origineX + zone.x * echelle, top: origineY + zone.y * echelle, width: zone.w * echelle, height: zone.h * echelle }}
                  onPointerDown={(e) => {
                    if (occupe) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    glisse.current = { px: e.clientX, py: e.clientY, x: zone.x, y: zone.y };
                  }}
                  onPointerMove={(e) => {
                    const g = glisse.current;
                    if (g === null) return;
                    const dx = (e.clientX - g.px) / echelle;
                    const dy = (e.clientY - g.py) / echelle;
                    setZone((z) => (z === null ? z : placer({ ...z, x: g.x + dx, y: g.y + dy })));
                  }}
                  onPointerUp={() => {
                    glisse.current = null;
                  }}
                  onPointerCancel={() => {
                    glisse.current = null;
                  }}
                >
                  <span>Affiché · {legende}</span>
                </div>
              )}
            </div>
          )}

          <div className="cad-manettes" role="group" aria-label="Déplacer et redimensionner le cadre">
            <div className="cad-rapides">
              <button type="button" className="adm-btn" disabled={bloque} onClick={() => dim !== null && setZone(zoneEntiere(dim.nw, dim.nh, format))} title="Toute la photo est visible ; les bords vides seront transparents">
                Photo entière
              </button>
              <button type="button" className="adm-btn" disabled={bloque} onClick={() => dim !== null && setZone(zoneRemplir(dim.nw, dim.nh, format))} title="La photo remplit tout l’emplacement">
                Remplir le cadre
              </button>
            </div>
            {bouton("↑", "Haut", () => deplacer(0, -pas), bloque)}
            <div className="cad-ligne">
              {bouton("←", "Gauche", () => deplacer(-pas, 0), bloque)}
              {bouton("→", "Droite", () => deplacer(pas, 0), bloque)}
            </div>
            {bouton("↓", "Bas", () => deplacer(0, pas), bloque)}
            <div className="cad-ligne cad-zoom">
              {bouton("−", "Réduire", () => changerTaille(0.92), bloque || auMin)}
              {bouton("+", "Agrandir", () => changerTaille(1.08), bloque || auMax)}
            </div>
            {deborde && <p className="adm-note cad-info">Le cadre dépasse de la photo : les bords vides seront transparents.</p>}
          </div>
          {erreur !== null && erreur !== "" && (
            <p className="adm-alerte" role="alert">
              {erreur}
            </p>
          )}
        </div>
        <footer className="mdl-pied">
          <span className="adm-espace" />
          <button type="button" className="adm-btn" disabled={occupe} onClick={onAnnuler}>
            Annuler
          </button>
          <button type="button" className="adm-btn primaire" disabled={zone === null || echec || occupe} onClick={appliquer}>
            {occupe ? "Application…" : "Appliquer"}
          </button>
        </footer>
      </div>
    </div>
  );
}
