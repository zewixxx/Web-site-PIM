import type { Metadata } from "next";
import Header from "@/components/Header";
import { champs } from "@/lib/contenu/champs";
import { seo } from "@/lib/contenu/seo";

const ROUTE = "/pages/contact/contact-erreur";
const { T, Lien, Bloc, Blocs } = champs(ROUTE);

const metadata: Metadata = {
  title: {
    absolute: "Message non envoyé | PIM Industrie",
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
            <p className="crumbs"><Lien k="l1" href="/"><T k="t1">Accueil</T></Lien><span>/</span><T k="t3">Message non envoyé</T></p>
            <h1 style={{ maxWidth: "820px" }}><T k="t4">Votre message n’a pas pu être envoyé.</T></h1>
          </div>
        </section>
        </Bloc>
        <Bloc id="b2">
        <section className="plain" style={{ paddingTop: "48px" }}>
          <div className="wrap prose">
            <p><T k="t5">La page a peut-être expiré, un champ n’était pas valide, ou JavaScript est désactivé dans votre navigateur (il est nécessaire pour la protection anti-robot du formulaire).</T></p>
            <p><Lien k="l2" className="btn" href="/pages/contact/contact#formulaire"><T k="t6">Revenir au formulaire</T></Lien></p>
            <p><T k="t7">Vous pouvez aussi nous écrire directement à</T>{" "}<a className="link" href="mailto:info@pim-industrie.fr">info@pim-industrie.fr</a>{" "}<T k="t8">ou nous appeler au</T>{" "}<a className="link" href="tel:+33388586200">03 88 58 62 00</a>.</p>
          </div>
        </section>
        </Bloc>
      </Blocs>
      </main>
    </>
  );
}
