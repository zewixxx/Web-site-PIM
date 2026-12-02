"use client";
/* Compte les pages vues (sans cookie) pour les statistiques de l'administration. */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let premiere = true;

export default function Suivi() {
  const chemin = usePathname();
  useEffect(() => {
    /* Ni l'administration, ni l'aperçu dans un cadre (éditeur, outils de contrôle), ni un navigateur piloté par un robot */
    if (chemin.startsWith("/admin") || navigator.doNotTrack === "1" || window.self !== window.top || navigator.webdriver) return;
    let origine = "";
    if (premiere) {
      try {
        const hote = new URL(document.referrer).host;
        if (hote !== window.location.host) origine = hote;
      } catch {
        /* pas de page d'origine */
      }
      premiere = false;
    }
    navigator.sendBeacon("/api/vue", new Blob([JSON.stringify({ p: chemin, r: origine })], { type: "application/json" }));
  }, [chemin]);
  return null;
}
