import { robots } from "@/lib/seo/meta";
import { BotLegalPage, Mail } from "@/components/bot/legal";
import { BOT_PUBLISHER, botMeta } from "@/lib/discord-bot-config";

export const metadata = { ...botMeta({ title: "Mentions légales | Bot Discord Zero Limit", description: "Éditeur, hébergement et contact du bot Discord Zero Limit.", path: "/mentions-legales" }), robots: robots() };

const Field = ({ value }) => value || <strong className="bot-missing">[à compléter]</strong>;

export default function BotLegalNoticePage() {
  return (
    <BotLegalPage title="Mentions légales du bot Discord" lead="Qui édite le bot et ces pages, et comment nous joindre.">
      <article className="legal-page-card">
        <h2>1. Éditeur</h2>
        <p>Zero Limit est le nom d’un projet édité par un particulier. Ce n’est pas une société à ce jour.</p>
        <ul>
          <li>Nom : <Field value={BOT_PUBLISHER.name} /></li>
          <li>Adresse : <Field value={BOT_PUBLISHER.address} /></li>
          <li>Téléphone : <Field value={BOT_PUBLISHER.phone} /></li>
          <li>E-mail : <Mail /></li>
          <li>Immatriculation (SIRET) : <Field value={BOT_PUBLISHER.registration} /></li>
        </ul>
      </article>
      <article className="legal-page-card">
        <h2>2. Responsable de la publication</h2>
        <p><Field value={BOT_PUBLISHER.name} /></p>
      </article>
      <article className="legal-page-card">
        <h2>3. Hébergement</h2>
        <p>Ces pages sont hébergées par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (<a href="https://vercel.com/legal">informations légales</a>).</p>
        <p>Le bot est hébergé séparément par WispByte (<a href="https://wispbyte.com">wispbyte.com</a>).</p>
      </article>
      <article className="legal-page-card">
        <h2>4. Marques et contenus</h2>
        <p>Le code du bot, son identité visuelle et ces textes appartiennent à Zero Limit. « Discord » est une marque de Discord Inc. Zero Limit n’est ni affilié à Discord Inc., ni approuvé par cette société.</p>
      </article>
      <article className="legal-page-card">
        <h2>5. Documents liés</h2>
        <p><a href="/discord/terms">Conditions d’utilisation</a> et <a href="/discord/privacy">politique de confidentialité</a> du bot.</p>
      </article>
    </BotLegalPage>
  );
}
