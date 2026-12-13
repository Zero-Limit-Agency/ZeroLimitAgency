import { LegalPageTemplate } from "@/components/legal/legal-page-template";
import { abs, robots } from "@/lib/seo/meta";

export const metadata = {
  title: "Conditions générales d’utilisation",
  description: "Conditions d’utilisation du site Zero Limit et du compte Zero Limit ID (brouillon en cours de validation).",
  robots: robots(),
  alternates: { canonical: abs("/conditions-generales-d-utilisation") }
};

// BROUILLON : structure adaptée aux activités actuelles (Zero Limit AI, Zero Limit TV, Zero Limit ID). Les champs entre
// crochets sont à compléter par le fondateur. Ancienne version (Agency) archivée dans docs/rebuild/legal-agency-archive/.
export default function Page() {
  return (
    <LegalPageTemplate eyebrow="Informations légales" title="Conditions générales d’utilisation" lead="Règles d’utilisation du site et du compte Zero Limit ID." lastUpdated="13 décembre 2026 (brouillon)">
      <article className="legal-page-card">
        <h2>1. Objet</h2>
        <p>Ces conditions encadrent l’utilisation du site Zero Limit et du compte Zero Limit ID. Les conditions propres à chaque produit (Zero Limit AI, Zero Limit TV) sont publiées avec ce produit.</p>
      </article>
      <article className="legal-page-card">
        <h2>2. Compte</h2>
        <p>Vous êtes responsable de la confidentialité de vos identifiants. Les accès à un espace sont accordés par invitation ou selon les règles de cet espace.</p>
      </article>
      <article className="legal-page-card">
        <h2>3. Utilisation acceptable</h2>
        <p>Il est interdit de tenter de contourner les protections, d’accéder aux données d’autrui ou de perturber le service.</p>
      </article>
      <article className="legal-page-card">
        <h2>4. Disponibilité</h2>
        <p>Le service peut être suspendu pour maintenance. Aucune disponibilité permanente n’est garantie pendant la phase de développement.</p>
      </article>
      <article className="legal-page-card">
        <h2>5. Offres et paiements</h2>
        <p>Aucune offre payante n’est ouverte à ce jour. Des conditions commerciales seront publiées avant toute vente.</p>
      </article>
      <article className="legal-page-card">
        <h2>6. Droit applicable</h2>
        <p>[Droit applicable et juridiction — à compléter après validation juridique.]</p>
      </article>
    </LegalPageTemplate>
  );
}
