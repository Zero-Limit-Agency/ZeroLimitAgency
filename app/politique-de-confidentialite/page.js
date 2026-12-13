import { LegalPageTemplate } from "@/components/legal/legal-page-template";
import { abs, robots } from "@/lib/seo/meta";

export const metadata = {
  title: "Politique de confidentialité",
  description: "Politique de confidentialité de Zero Limit : données traitées par le site, Zero Limit ID, Zero Limit TV et Zero Limit AI (brouillon en cours de validation).",
  robots: robots(),
  alternates: { canonical: abs("/politique-de-confidentialite") }
};

// BROUILLON : structure adaptée aux activités actuelles (Zero Limit AI, Zero Limit TV, Zero Limit ID). Les champs entre
// crochets sont à compléter par le fondateur. Ancienne version (Agency) archivée dans docs/rebuild/legal-agency-archive/.
export default function Page() {
  return (
    <LegalPageTemplate eyebrow="Informations légales" title="Politique de confidentialité" lead="Quelles données sont traitées, pourquoi, et comment exercer vos droits." lastUpdated="13 décembre 2026 (brouillon)">
      <article className="legal-page-card">
        <h2>1. Responsable du traitement</h2>
        <p>[Identité du responsable du traitement — à compléter]. Contact : contact@zerolimit.agency.</p>
      </article>
      <article className="legal-page-card">
        <h2>2. Site public</h2>
        <p>La navigation sur le site peut donner lieu à une mesure d’audience technique (Vercel Analytics). [Durée de conservation et base légale — à compléter.]</p>
      </article>
      <article className="legal-page-card">
        <h2>3. Zero Limit ID (compte)</h2>
        <p>La création d’un compte traite notamment votre adresse e-mail, votre profil et vos appartenances à des espaces. Ces données servent à l’authentification et à la gestion des accès. [Sous-traitants, durées, droits — à compléter.]</p>
      </article>
      <article className="legal-page-card">
        <h2>4. Zero Limit AI</h2>
        <p>Zero Limit AI est en développement. Sa politique de confidentialité détaillée sera publiée avant l’ouverture de la bêta. Principes de conception : documents privés lus uniquement avec votre accord, mémoire modifiable et effaçable, aucune utilisation de vos données privées pour entraîner un modèle.</p>
      </article>
      <article className="legal-page-card">
        <h2>5. Zero Limit TV</h2>
        <p>Le site TV affiche des publications publiques ; il n’exige pas de compte pour la lecture.</p>
      </article>
      <article className="legal-page-card">
        <h2>6. Vos droits</h2>
        <p>Vous pouvez demander l’accès, la rectification ou la suppression de vos données à contact@zerolimit.agency. [Mentions relatives à l’autorité de contrôle — à compléter.]</p>
      </article>
      <article className="legal-page-card">
        <h2>7. Historique</h2>
        <p>Les données de l’ancienne activité d’agence sont conservées pour les obligations légales et contractuelles, sans nouvelle prestation.</p>
      </article>
    </LegalPageTemplate>
  );
}
