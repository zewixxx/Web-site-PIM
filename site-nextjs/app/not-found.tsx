import type { Metadata } from "next";
import Link from "next/link";
import FinDeSite from "@/components/FinDeSite";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: {
    absolute: "Page introuvable | PIM Industrie",
  },
  robots: "noindex, follow",
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Link href="/">Accueil</Link><span>/</span>Page introuvable</p>
            <h1 style={{ maxWidth: "820px" }}>Cette page n’existe pas ou a été déplacée.</h1>
          </div>
        </section>
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <p>Le site a été refait : l’adresse que vous avez suivie n’est peut-être plus à jour. Voici les pages les plus consultées :</p>
            <p><Link className="link" href="/pages/industrie/claviers/clavier-membrane">Claviers à membrane</Link>{" "}·{" "}<Link className="link" href="/pages/industrie/face-avant-plastique">Faces avant plastique</Link>{" "}·{" "}<Link className="link" href="/pages/industrie/facade-metal">Plaques constructeur et façades métal</Link>{" "}·{" "}<Link className="link" href="/pages/luxe/luxe">Luxe et PLV</Link>{" "}·{" "}<Link className="link" href="/pages/entreprise/references">Réalisations</Link>{" "}·{" "}<Link className="link" href="/pages/legal/plan-du-site">Plan du site</Link>{" "}·{" "}<Link className="link" href="/pages/contact/contact">Nous contacter</Link></p>
          </div>
        </section>
      </main>
      <FinDeSite />
    </>
  );
}
