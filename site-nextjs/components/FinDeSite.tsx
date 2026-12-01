/* Pied de page et comportements communs à toutes les pages publiques (y compris la page 404). */
import Footer from "@/components/Footer";
import SiteBehaviors from "@/components/SiteBehaviors";

export default function FinDeSite() {
  return (
    <>
      <Footer />
      <SiteBehaviors />
    </>
  );
}
