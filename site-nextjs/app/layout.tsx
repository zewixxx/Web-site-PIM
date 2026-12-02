import type { Metadata, Viewport } from "next";
import { Roboto, Roboto_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { reglagesCourants } from "@/lib/contenu/courant";
import { cssTheme } from "@/lib/contenu/reglages";
import { SITE } from "@/lib/site";
import "./style.css";

import Suivi from "@/components/Suivi";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/img/favicon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/img/apple-touch-icon.png",
  },
};

/* Polices hébergées par le site lui-même (téléchargées au build) : aucune requête vers Google, donc aucune adresse IP
   de visiteur transmise à un tiers (RGPD). */
const roboto = Roboto({ weight: ["300", "400", "500", "700"], subsets: ["latin"], display: "swap", variable: "--font-roboto" });
const robotoMono = Roboto_Mono({ weight: "500", subsets: ["latin"], display: "swap", variable: "--font-roboto-mono" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#970232",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  /* couleur principale choisie dans l'administration (la valeur est vérifiée : « #rrggbb » uniquement) */
  const theme = cssTheme((await reglagesCourants()).theme.couleur);
  return (
    <html lang="fr" className={`${roboto.variable} ${robotoMono.variable}`}>
      <head>
        {theme !== "" && <style dangerouslySetInnerHTML={{ __html: theme }} />}
      </head>
      <body>
        {children}
        <Suivi />
      </body>
    </html>
  );
}
