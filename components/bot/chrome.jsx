import "@/components/zero-limit-brand.css";
import "@/components/site/site.css";
import "@/components/bot/bot.css";
import { MenuEscape } from "@/components/site/menu-escape";
import { DISCORD_BOT_CONFIG } from "@/lib/discord-bot-config";

// Balises <a> et non <Link> : sur bot.zerolimit.agency, /discord/* est redirigé vers l'adresse courte par le middleware.
const NAV = [
  ["Fonctionnement", "/discord#fonctionnement"],
  ["Fonctionnalités", "/discord#fonctionnalites"],
  ["Tarifs", "/discord#tarifs"],
  ["Support", "/discord/support"]
];

export function BotPage({ children }) {
  const links = NAV.map(([label, href]) => <a key={href} href={href}>{label}</a>);
  return (
    <div className="zl-site zl-bot">
      <a className="zl-skip" href="#contenu">Aller au contenu</a>
      <header className="zl-header">
        <div className="zl-wrap">
          <a className="zl-brand" href="/discord">
            <img src="/assets/logo.jpg" alt="" width="40" height="40" /> Zero Limit <span className="bot-tag">Bot</span>
          </a>
          <nav className="zl-nav" aria-label="Navigation principale">
            {links}<a className="zl-btn" href={DISCORD_BOT_CONFIG.orderUrl}>Demander mon serveur</a>
          </nav>
          <details className="zl-menu">
            <summary>Menu</summary>
            <nav className="zl-menu-panel" aria-label="Navigation mobile">{links}<a href={DISCORD_BOT_CONFIG.orderUrl}>Demander mon serveur</a></nav>
          </details>
        </div>
      </header>
      <MenuEscape />
      <main id="contenu" className="zl-wrap">{children}</main>
      <footer className="zl-footer">
        <div className="zl-wrap">
          <div className="zl-grid">
            <div><strong>Le bot</strong><a href="/discord">Présentation</a><br /><a href="/discord/support">Support</a><br /><a href={DISCORD_BOT_CONFIG.statusUrl}>État du service</a></div>
            <div><strong>Informations légales</strong><a href="/discord/mentions-legales">Mentions légales</a><br /><a href="/discord/terms">Conditions d’utilisation</a><br /><a href="/discord/privacy">Confidentialité</a></div>
            <div><strong>Zero Limit</strong><a href="https://zerolimit.agency">Site principal</a><br /><a href="https://tv.zerolimit.agency">Zero Limit TV</a></div>
          </div>
          <p className="zl-meta">© Zero Limit. Service indépendant, non affilié à Discord Inc. « Discord » est une marque de Discord Inc.</p>
        </div>
      </footer>
    </div>
  );
}
