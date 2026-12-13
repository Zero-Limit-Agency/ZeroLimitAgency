import { SitePage, Breadcrumbs } from "@/components/site/chrome";
import { CONTACT_TOPICS, SITE } from "@/lib/site/content";
import { pageMeta } from "@/lib/seo/meta";
export const metadata = pageMeta({ title: "Contact", description: "Contacter Zero Limit : demandes générales, partenariats, presse et assistance par produit.", path: "/contact" });
// Aucun formulaire ni envoi automatique : chaque sujet ouvre le client de messagerie de la personne.
export default function ContactPage() {
  return (
    <SitePage current="/contact">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Contact" }]} />
      <h1>Contact</h1>
      <p className="zl-lead">Choisissez le sujet : votre messagerie s’ouvre avec un objet prérempli. Nous n’utilisons plus de formulaire de demande commerciale.</p>
      <div className="zl-grid">
        {CONTACT_TOPICS.map((t) => (
          <article className="zl-card" key={t.key}>
            <h2>{t.label}</h2>
            <a className="zl-btn" href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent(t.subject)}`}>Écrire à l’équipe</a>
          </article>
        ))}
      </div>
    </SitePage>
  );
}
