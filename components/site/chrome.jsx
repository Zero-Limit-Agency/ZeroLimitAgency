import Link from "next/link";
import "@/components/zero-limit-brand.css";
import "@/components/site/site.css";
import { MenuEscape } from "@/components/site/menu-escape";
import { LEGAL_LINKS, NAV, SITE } from "@/lib/site/content";

// En-tête, pied de page et gabarit commun du site public. Présentation uniquement.
export function SiteHeader({ current = "" }) {
  const links = NAV.map(([label, href]) => (
    <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}</Link>
  ));
  return (
    <header className="zl-header">
      <div className="zl-wrap">
        <Link className="zl-brand" href="/" aria-label="Zero Limit — accueil">
          <img src="/assets/logo.jpg" alt="" width="40" height="40" /> Zero Limit
        </Link>
        <nav className="zl-nav" aria-label="Navigation principale">
          {links}
          <Link className="zl-btn" href="/connexion">Se connecter</Link>
        </nav>
        <details className="zl-menu">
          <summary>Menu</summary>
          <nav className="zl-menu-panel" aria-label="Navigation mobile">{links}<Link href="/connexion">Se connecter</Link></nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="zl-footer">
      <div className="zl-wrap">
        <div className="zl-grid">
          <div><strong>Zero Limit</strong><span>{SITE.tagline}</span></div>
          <div><strong>Produits</strong><Link href="/produits">Zero Limit AI</Link><a href="https://tv.zerolimit.agency">Zero Limit TV</a></div>
          <div><strong>Suivre</strong><a href={SITE.social.x.href} rel="me noopener">{SITE.social.x.handle}</a><a href={SITE.social.tvX.href} rel="noopener">{SITE.social.tvX.handle}</a></div>
          <div><strong>Lire</strong><Link href="/ressources">Ressources</Link><Link href="/actualites">Actualités</Link><Link href="/a-propos">À propos</Link></div>
          <div><strong>Informations</strong>{LEGAL_LINKS.map(([l, h]) => <Link key={h} href={h}>{l}</Link>)}<Link href="/contact">Contact</Link><a href="https://status.zerolimit.agency">Statut des services</a></div>
        </div>
        <p className="zl-meta">© Zero Limit. Textes juridiques en cours de validation.</p>
      </div>
    </footer>
  );
}

export function SitePage({ current, lang, children }) {
  return (
    <div className="zl-site" lang={lang}>
      <a className="zl-skip" href="#contenu">Aller au contenu</a>
      <SiteHeader current={current} />
      <MenuEscape />
      <main id="contenu" className="zl-wrap">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="zl-crumbs" aria-label="Fil d’Ariane">
      <ol>{items.map((i) => <li key={i.label}>{i.href ? <Link href={i.href}>{i.label}</Link> : <span aria-current="page">{i.label}</span>}</li>)}</ol>
    </nav>
  );
}
