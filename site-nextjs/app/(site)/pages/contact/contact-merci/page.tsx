import type { Metadata } from "next";
import Header from "@/components/Header";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/contact/contact-merci";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Message envoyé | PIM Industrie",
  },
  robots: "noindex, nofollow",
};

export async function generateMetadata(): Promise<Metadata> {
  return seo(ROUTE, metadata);
}

export default function Page() {
  return (
    <>
      <Header />
      <main id="main">
        <Blocs>
        <Bloc id="b1" fixe>
        <section className="hero">
          <div className="wrap">
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Message envoyé</T></p>
            <h1 style={{ maxWidth: "820px" }}><T k="t4">Merci, votre message a bien été envoyé.</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <p><T k="t5">Le service commercial vous répond sous 48 h ouvrées, à l’adresse e-mail que vous avez indiquée.</T></p>
            <p><T k="t6">Pour une demande urgente, appelez-nous au</T>{" "}<a className="link" href="tel:+33388586200">03 88 58 62 00</a><T k="t7">, du lundi au vendredi, de 8 h à 12 h et de 13 h à 16 h.</T></p>
            <p><Lien k="l2" className="btn" href="/"><T k="t8">Retour à l’accueil</T></Lien></p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
    </>
  );
}
