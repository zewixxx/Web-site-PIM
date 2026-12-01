"use client";
/* Avant d'appliquer une image : toute la photo est visible, et un cadre en pointillés
   (le format de l'emplacement) se déplace et change de taille. */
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

interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
}

const bornes = (valeur: number, min: number, max: number) => Math.min(max, Math.max(min, valeur));

/** Plus grand rectangle au format de l'emplacement qui tient dans l'image. */
function zoneMaximale(nw: number, nh: number, ratio: number): Zone {
  let w = nw;
  let h = w / ratio;
  if (h > nh) {
    h = nh;
    w = h * ratio;
  }
  return { x: (nw - w) / 2, y: (nh - h) / 2, w, h };
}

/** Au départ le cadre est un peu plus petit que la photo, pour pouvoir le déplacer tout de suite. */
function zoneDepart(nw: number, nh: number, ratio: number): Zone {
  const max = zoneMaximale(nw, nh, ratio);
  const w = max.w * 0.78;
  const h = max.h * 0.78;
  return { x: (nw - w) / 2, y: (nh - h) / 2, w, h };
}

export default function CadrageImage({ src, ratio, legende, occupe = false, erreur = null, onAnnuler, onAppliquer }: Props) {
  const format = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  const [scene] = useState(() => {
    const maxW = typeof window === "undefined" ? 560 : Math.max(280, Math.min(560, window.innerWidth - 280));
    const maxH = Math.min(420, Math.round(maxW * 0.72));
    return { w: maxW, h: Math.max(220, maxH) };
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

  const deplacer = useCallback((dx: number, dy: number) => {
    setZone((z) => {
      if (z === null || dim === null) return z;
      return { ...z, x: bornes(z.x + dx, 0, dim.nw - z.w), y: bornes(z.y + dy, 0, dim.nh - z.h) };
    });
  }, [dim]);

  const changerTaille = useCallback((facteur: number) => {
    setZone((z) => {
      if (z === null || dim === null) return z;
      const max = zoneMaximale(dim.nw, dim.nh, format);
      let w = z.w * facteur;
      let h = w / format;
      const minCote = 48;
      if (w > max.w) {
        w = max.w;
        h = max.h;
      }
      if (h > max.h) {
        h = max.h;
        w = max.w;
      }
      if (w < minCote || h < minCote) return z;
      const cx = z.x + z.w / 2;
      const cy = z.y + z.h / 2;
      return { x: bornes(cx - w / 2, 0, dim.nw - w), y: bornes(cy - h / 2, 0, dim.nh - h), w, h };
    });
  }, [dim, format]);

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
    onAppliquer({
      x: Math.max(0, Math.round(zone.x)),
      y: Math.max(0, Math.round(zone.y)),
      w: Math.max(1, Math.round(zone.w)),
      h: Math.max(1, Math.round(zone.h)),
    });
  }

  const echelle = dim === null ? 1 : Math.min(scene.w / dim.nw, scene.h / dim.nh);
  const imgW = dim === null ? 0 : dim.nw * echelle;
  const imgH = dim === null ? 0 : dim.nh * echelle;
  const imgX = (scene.w - imgW) / 2;
  const imgY = (scene.h - imgH) / 2;
  const max = dim === null ? null : zoneMaximale(dim.nw, dim.nh, format);
  const auMax = zone !== null && max !== null && zone.w >= max.w - 1.5;
  const auMin = zone !== null && (zone.w <= 52 || zone.h <= 52);
  const bloque = dim === null || occupe;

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
            <p className="adm-note">Le rectangle en pointillés est ce qui sera affiché ({legende}). Déplacez-le, ou changez sa taille.</p>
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
            <div className="cad-scene" style={{ width: scene.w, height: scene.h }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                draggable={false}
                style={dim === null ? { opacity: 0 } : { left: imgX, top: imgY, width: imgW, height: imgH }}
                onLoad={(e) => {
                  const im = e.currentTarget;
                  if (im.naturalWidth < 1 || im.naturalHeight < 1) {
                    setEchec(true);
                    return;
                  }
                  setDim({ nw: im.naturalWidth, nh: im.naturalHeight });
                  setZone(zoneDepart(im.naturalWidth, im.naturalHeight, format));
                }}
                onError={() => setEchec(true)}
              />
              {zone !== null && (
                <div
                  className="cad-cadre"
                  style={{ left: imgX + zone.x * echelle, top: imgY + zone.y * echelle, width: zone.w * echelle, height: zone.h * echelle }}
                  onPointerDown={(e) => {
                    if (occupe) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    glisse.current = { px: e.clientX, py: e.clientY, x: zone.x, y: zone.y };
                  }}
                  onPointerMove={(e) => {
                    const g = glisse.current;
                    if (g === null || dim === null) return;
                    const dx = (e.clientX - g.px) / echelle;
                    const dy = (e.clientY - g.py) / echelle;
                    setZone((z) => (z === null ? z : { ...z, x: bornes(g.x + dx, 0, dim.nw - z.w), y: bornes(g.y + dy, 0, dim.nh - z.h) }));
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
            {bouton("↑", "Haut", () => deplacer(0, -pas), bloque || (zone !== null && zone.y <= 0.5))}
            <div className="cad-ligne">
              {bouton("←", "Gauche", () => deplacer(-pas, 0), bloque || (zone !== null && zone.x <= 0.5))}
              {bouton("→", "Droite", () => deplacer(pas, 0), bloque || (zone !== null && dim !== null && zone.x >= dim.nw - zone.w - 0.5))}
            </div>
            {bouton("↓", "Bas", () => deplacer(0, pas), bloque || (zone !== null && dim !== null && zone.y >= dim.nh - zone.h - 0.5))}
            <div className="cad-ligne cad-zoom">
              {bouton("−", "Réduire", () => changerTaille(0.92), bloque || auMin)}
              {bouton("+", "Agrandir", () => changerTaille(1.08), bloque || auMax)}
            </div>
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
