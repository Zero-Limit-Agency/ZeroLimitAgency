import { LegalPageTemplate } from "@/components/legal/legal-page-template";
import { BotPage } from "@/components/bot/chrome";
import { DISCORD_BOT_CONFIG } from "@/lib/discord-bot-config";

export function BotLegalPage({ title, lead, children }) {
  return (
    <LegalPageTemplate shell={BotPage} home={{ label: "Bot Discord", href: "/discord" }} title={title} lead={lead} lastUpdated={DISCORD_BOT_CONFIG.legalLastUpdated}>
      {children}
    </LegalPageTemplate>
  );
}

export const Mail = ({ to = DISCORD_BOT_CONFIG.supportEmail }) => <a href={`mailto:${to}`}>{to}</a>;
export const PrivacyMail = () => <Mail to={DISCORD_BOT_CONFIG.privacyEmail} />;
