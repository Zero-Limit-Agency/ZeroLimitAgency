import { robots } from "@/lib/seo/meta";
import { BotPage } from "@/components/bot/chrome";
import { Mail, PrivacyMail } from "@/components/bot/legal";
import { DISCORD_BOT_CONFIG, botMeta } from "@/lib/discord-bot-config";

export const metadata = { ...botMeta({ title: "Support | Bot Discord Zero Limit", description: "Contacter Zero Limit pour une question, un problème ou une demande de suppression de données.", path: "/support" }), robots: robots() };

export default function DiscordSupportPage() {
  return (
    <BotPage>
      <section className="zl-hero">
        <h1>Support du bot Discord</h1>
        <p className="zl-lead">Dites-nous sur quel serveur le problème arrive, ce que vous avez fait et ce qui s’affiche. Une capture aide souvent.</p>
      </section>
      <div className="zl-grid">
        <article className="zl-card"><h2>Question ou problème</h2><p>Un bouton ne répond pas, un rôle est faux, un réglage est à changer.</p><p><Mail /></p></article>
        <article className="zl-card"><h2>Données personnelles</h2><p>Accès, correction ou suppression. Indiquez votre identifiant Discord et le serveur concerné.</p><p><PrivacyMail /></p></article>
        <article className="zl-card"><h2>Sécurité</h2><p>Décrivez la faille par e-mail, sans la publier et sans accéder aux données d’autres personnes.</p><p><Mail /></p></article>
      </div>
      <section className="zl-section">
        <h2>Avant d’écrire</h2>
        <p className="zl-lead">Si plusieurs boutons ne répondent plus, regardez d’abord <a href={DISCORD_BOT_CONFIG.statusUrl}>l’état du service</a>. Pour une question propre à une communauté, contactez l’équipe de ce serveur.</p>
        <p className="zl-lead">Zero Limit ne vous demandera jamais votre mot de passe ni votre code de connexion Discord.</p>
      </section>
    </BotPage>
  );
}
