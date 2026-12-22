import { Children, cloneElement, isValidElement } from "react";
import { SitePage, Breadcrumbs } from "@/components/site/chrome";

// Gabarit des pages juridiques. `archive` : document de l'ancienne activité, conservé pour l'historique (noindex).
// `shell` et `home` : autre habillage que celui du site (pages du bot Discord).
// Les textes non validés restent signalés comme brouillons (`draft`, par défaut).
export function LegalPageTemplate({ eyebrow, title, lead, lastUpdated, children, draft = true, archive = false, shell: Shell = SitePage, home = { label: "Accueil", href: "/" } }) {
  const sections = Children.toArray(children).map((child, index) => {
    const heading = isValidElement(child) ? Children.toArray(child.props.children).find((item) => isValidElement(item) && item.type === "h2") : null;
    const label = heading ? Children.toArray(heading.props.children).join("").replace(/^\s*\d+\.\s*/, "") : `Section ${index + 1}`;
    return { id: `section-${index + 1}`, label, child };
  });
  return (
    <Shell>
      <Breadcrumbs items={[home, { label: title }]} />
      {eyebrow && <p className="zl-eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {archive && <p className="zl-notice" role="note">Document d’archive : il s’applique uniquement aux relations commerciales antérieures au 13 décembre 2026, avec l’ancienne activité d’agence qui n’est plus proposée.</p>}
      {draft && !archive && <p className="zl-notice" role="note">Texte en cours de validation : il peut être modifié et ne constitue pas une version définitive.</p>}
      {lead && <p className="zl-lead">{lead}</p>}
      {lastUpdated && <p className="zl-meta"><strong>Dernière mise à jour :</strong> {lastUpdated}</p>}
      <div className="legal-page-layout">
        <nav className="legal-toc" aria-label="Sommaire"><strong>Sommaire</strong><ol>{sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol></nav>
        <div className="legal-page-content">{sections.map(({ id, child }) => (isValidElement(child) ? cloneElement(child, { id, key: id }) : child))}</div>
      </div>
    </Shell>
  );
}
