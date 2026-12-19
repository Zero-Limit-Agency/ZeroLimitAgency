import Link from "next/link";
import { SitePage } from "@/components/site/chrome";
import { ProductCard } from "@/components/site/product-card";
import { HOME, PRODUCTS, SITE } from "@/lib/site/content";
import { publicArticles } from "@/lib/content/store";
import { ld, organizationLd, websiteLd, pageMeta, resourcePath } from "@/lib/seo/meta";

// L'état de maintenance est géré par le middleware (503 + Retry-After) : cette page ne connaît ni session ni rôle.
export const revalidate = 3600; // régénérée toutes les heures : articles programmés et nouveautés
export const metadata = pageMeta({ title: "Zero Limit — Beyond Every Limit | Esport et IA Fortnite", description: "Zero Limit (ZeroLimit) construit des produits pour l’esport professionnel : Zero Limit AI et Zero Limit TV. Nous commençons par Fortnite et l’Europe.", path: "/", absoluteTitle: true });

export default function HomePage() {
  const latest = publicArticles("fr").slice(0, 3);
  return (
    <SitePage current="/">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld([websiteLd(), organizationLd()]) }} />
      <section className="zl-hero">
        <p className="zl-eyebrow">{HOME.eyebrow}</p>
        <h1>{HOME.title}</h1>
        <p className="zl-lead">{HOME.lead}</p>
        <p><Link className="zl-btn zl-btn--primary" href="/produits">Découvrir nos produits</Link>{" "}<Link className="zl-btn" href="/ressources">Lire les ressources</Link></p>
        <p className="zl-sign" aria-label={SITE.tagline}>{SITE.tagline}</p>
      </section>
      <section className="zl-section" aria-labelledby="produits">
        <h2 id="produits">Nos produits</h2>
        <div className="zl-grid">{PRODUCTS.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        <p className="zl-meta">Zero Limit AI n’est pas encore disponible commercialement.</p>
      </section>
      <section className="zl-section" aria-labelledby="mission">
        <div className="zl-grid">
          <div><h2 id="mission">Notre mission</h2><p>{HOME.mission}</p></div>
          <div><h2>Notre vision</h2><p>{HOME.vision}</p></div>
        </div>
      </section>
      <section className="zl-section" aria-labelledby="principes">
        <h2 id="principes">Nos principes</h2>
        <div className="zl-grid">{HOME.principles.map(([t, c]) => <article className="zl-card" key={t}><h3>{t}</h3><p>{c}</p></article>)}</div>
      </section>
      <section className="zl-section" aria-labelledby="ressources">
        <h2 id="ressources">Ressources</h2>
        {latest.length ? (
          <div className="zl-grid">{latest.map((a) => <article className="zl-card" key={a.slug}><h3><Link href={resourcePath(a.lang, a.slug)}>{a.title}</Link></h3><p>{a.description}</p></article>)}</div>
        ) : (
          <p className="zl-empty">Les premiers guides et analyses arrivent bientôt. <Link href="/ressources">Voir les ressources</Link></p>
        )}
      </section>
      <section className="zl-section" aria-labelledby="contact">
        <h2 id="contact">Nous contacter</h2>
        <p>Partenariats, presse ou questions sur nos produits : <Link href="/contact">écrivez-nous</Link>.</p>
      </section>
    </SitePage>
  );
}
