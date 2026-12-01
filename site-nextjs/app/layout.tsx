import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#970232",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  /* couleur principale choisie dans l'administration (la valeur est vérifiée : « #rrggbb » uniquement) */
  const theme = cssTheme((await reglagesCourants()).theme.couleur);
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@500&family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet" />
        {theme !== "" && <style dangerouslySetInnerHTML={{ __html: theme }} />}
      </head>
      <body>
        {children}
        <Suivi />
      </body>
    </html>
  );
}
