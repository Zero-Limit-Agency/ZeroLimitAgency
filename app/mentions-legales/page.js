import { LegalPageTemplate } from "@/components/legal/legal-page-template";
import { abs, robots } from "@/lib/seo/meta";

export const metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site Zero Limit : éditeur, hébergement, produits et contact (brouillon en cours de validation).",
  robots: robots(),
  alternates: { canonical: abs("/mentions-legales") }
};

// BROUILLON : structure adaptée aux activités actuelles (Zero Limit AI, Zero Limit TV, Zero Limit ID). Les champs entre
// crochets sont à compléter par le fondateur. Ancienne version (Agency) archivée dans docs/rebuild/legal-agency-archive/.
export default function Page() {
  return (
    <LegalPageTemplate eyebrow="Informations légales" title="Mentions légales" lead="Informations relatives à l’éditeur et à l’hébergement du site Zero Limit." lastUpdated="13 décembre 2026 (brouillon)">
      <article className="legal-page-card">
        <h2>1. Éditeur du site</h2>
        <p>Le site accessible à l’adresse https://zerolimit.agency est édité par [dénomination ou nom de l’éditeur — à compléter], [forme juridique, adresse, immatriculation — à compléter].</p>
        <p>Contact : contact@zerolimit.agency.</p>
      </article>
      <article className="legal-page-card">
        <h2>2. Directeur de la publication</h2>
        <p>[Nom du directeur de la publication — à compléter].</p>
      </article>
      <article className="legal-page-card">
        <h2>3. Hébergement</h2>
        <p>Le site est hébergé par Vercel Inc. (https://vercel.com, informations légales : https://vercel.com/legal).</p>
      </article>
      <article className="legal-page-card">
        <h2>4. Objet du site</h2>
        <p>Le site présente Zero Limit, ses produits (Zero Limit AI, Zero Limit TV, Zero Limit ID), des ressources éditoriales et des informations de contact. Il ne propose aucune vente en ligne.</p>
      </article>
      <article className="legal-page-card">
        <h2>5. Propriété intellectuelle</h2>
        <p>Les contenus, marques, logos et éléments graphiques du site sont protégés. Toute reproduction non autorisée est interdite. Les articles citent leurs sources.</p>
      </article>
      <article className="legal-page-card">
        <h2>6. Données personnelles</h2>
        <p>Voir la politique de confidentialité.</p>
      </article>
    </LegalPageTemplate>
  );
}
