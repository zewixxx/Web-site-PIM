"use client";
/* Compte les pages vues (sans cookie) pour les statistiques de l'administration. */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let premiere = true;

export default function Suivi() {
  const chemin = usePathname();
  useEffect(() => {
    if (chemin.startsWith("/admin") || navigator.doNotTrack === "1") return;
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
