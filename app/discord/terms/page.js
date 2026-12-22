import { robots } from "@/lib/seo/meta";
import { BotLegalPage, Mail, PrivacyMail } from "@/components/bot/legal";
import { botMeta } from "@/lib/discord-bot-config";

export const metadata = { ...botMeta({ title: "Conditions d’utilisation | Bot Discord Zero Limit", description: "Règles d’installation et d’utilisation du bot Discord Zero Limit.", path: "/terms" }), robots: robots() };

export default function DiscordTermsPage() {
  return (
    <BotLegalPage title="Conditions d’utilisation du bot Discord" lead="Elles s’appliquent aux propriétaires de serveurs qui font installer le bot et aux membres qui utilisent ses boutons.">
      <article className="legal-page-card">
        <h2>1. Le service</h2>
        <p>Le bot Discord Zero Limit crée et règle des serveurs Discord : salons, catégories, rôles, permissions et messages. En option, il fait aussi fonctionner des tickets, des vocaux temporaires, des messages d’accueil, des annonces et un journal d’activité.</p>
        <p>Le bot n’est pas en libre-service. Zero Limit l’installe et exécute les commandes de gestion. Les membres du serveur utilisent les boutons et les salons mis à leur disposition.</p>
      </article>
      <article className="legal-page-card">
        <h2>2. Qui peut l’utiliser</h2>
        <ul>
          <li>Le propriétaire du serveur, ou une personne qu’il a autorisée, doit donner son accord avant l’installation.</li>
          <li>Chaque utilisateur doit avoir l’âge minimum exigé par Discord dans son pays et respecter les <a href="https://discord.com/terms">conditions</a> et les <a href="https://discord.com/guidelines">règles de la communauté</a> de Discord.</li>
        </ul>
      </article>
      <article className="legal-page-card">
        <h2>3. Accès au serveur</h2>
        <p>Le bot a besoin de permissions étendues pour créer des salons et des rôles et régler leurs accès. Elles servent uniquement au travail convenu avec le propriétaire du serveur, qui peut les retirer ou expulser le bot à tout moment.</p>
        <p>Une suppression importante, comme l’effacement d’un ancien salon, est faite avec l’accord du propriétaire. Les éléments supprimés sur Discord ne peuvent pas toujours être récupérés.</p>
      </article>
      <article className="legal-page-card">
        <h2>4. Prix et abonnement</h2>
        <p>Les tarifs affichés sur la <a href="/discord#tarifs">page de présentation</a> sont indicatifs. Le prix exact, le contenu, la durée, le mode de paiement et les conditions d’arrêt sont confirmés par écrit avant de commencer. Rien n’est dû avant cet accord.</p>
        <p>Les droits que la loi accorde aux consommateurs, dont le droit de rétractation quand il s’applique, sont conservés.</p>
      </article>
      <article className="legal-page-card">
        <h2>5. Utilisations interdites</h2>
        <p>Il est interdit d’utiliser le bot pour une activité illégale, du harcèlement, du spam, un raid, une fraude, le contournement de permissions ou la diffusion de contenus interdits par Discord. Il est aussi interdit de chercher à perturber le service ou à en contourner la sécurité.</p>
      </article>
      <article className="legal-page-card">
        <h2>6. Responsabilités de chacun</h2>
        <p>Le propriétaire reste responsable de son serveur, de sa modération et de ce que ses membres y publient. Il vérifie la structure livrée et signale ce qui ne convient pas.</p>
        <p>Zero Limit est responsable des changements qu’il effectue. Il ne répond pas des pannes de Discord ou d’autres services tiers, ni des modifications faites par d’autres personnes. Cette clause ne limite pas les responsabilités que la loi interdit d’exclure.</p>
      </article>
      <article className="legal-page-card">
        <h2>7. Propositions automatiques</h2>
        <p>Une intelligence artificielle peut aider à préparer la structure d’un serveur. Zero Limit relit la proposition avant de l’appliquer.</p>
      </article>
      <article className="legal-page-card">
        <h2>8. Disponibilité</h2>
        <p>Le bot peut être interrompu pour une maintenance, une panne ou une mise à jour. Une disponibilité permanente n’est pas garantie. Les fonctions en direct s’arrêtent pendant l’interruption, mais les salons, les rôles et les permissions restent en place.</p>
      </article>
      <article className="legal-page-card">
        <h2>9. Fin du service</h2>
        <p>Le propriétaire peut retirer le bot à tout moment depuis les paramètres de son serveur. Zero Limit peut le retirer en cas d’abus, de risque de sécurité ou de non-respect de ces conditions. Le retrait n’efface pas automatiquement les réglages enregistrés : la <a href="/discord/privacy#section-6">politique de confidentialité</a> explique comment demander leur suppression.</p>
      </article>
      <article className="legal-page-card">
        <h2>10. Droit applicable et litiges</h2>
        <p>Ces conditions sont soumises au droit français. En cas de problème, écrivez-nous d’abord pour chercher une solution. Un consommateur garde la protection des règles impératives de son pays et l’accès aux tribunaux compétents.</p>
      </article>
      <article className="legal-page-card">
        <h2>11. Modifications et contact</h2>
        <p>La version en vigueur est celle publiée ici, avec sa date de mise à jour. Les clients sont prévenus d’un changement important.</p>
        <p>Questions : <Mail />. Données personnelles : <PrivacyMail />.</p>
      </article>
    </BotLegalPage>
  );
}
