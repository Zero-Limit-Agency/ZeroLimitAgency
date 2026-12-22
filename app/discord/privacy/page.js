import { robots } from "@/lib/seo/meta";
import { BotLegalPage, Mail, PrivacyMail } from "@/components/bot/legal";
import { botMeta } from "@/lib/discord-bot-config";

export const metadata = { ...botMeta({ title: "Politique de confidentialité | Bot Discord Zero Limit", description: "Données utilisées par le bot Discord Zero Limit, durée de conservation et demande de suppression.", path: "/privacy" }), robots: robots() };

// Rédigé d'après le code du dépôt discord-bot (22/12/2026). À relire à chaque nouvelle fonction qui touche à des données.
export default function DiscordPrivacyPage() {
  return (
    <BotLegalPage title="Politique de confidentialité du bot Discord" lead="Ce que le bot lit, ce qu’il garde, pourquoi, et comment le faire supprimer.">
      <article className="legal-page-card">
        <h2>1. Responsable</h2>
        <p>Zero Limit, dont l’éditeur est indiqué dans les <a href="/discord/mentions-legales">mentions légales</a>, est responsable du fonctionnement du bot. Le propriétaire de chaque serveur décide des fonctions activées et des personnes qui accèdent aux salons privés.</p>
        <p>Contact pour vos données : <PrivacyMail />.</p>
      </article>
      <article className="legal-page-card">
        <h2>2. Données utilisées</h2>
        <h3>Sur tous les serveurs</h3>
        <ul>
          <li>Identifiants et noms du serveur, des salons et des rôles, avec leurs permissions.</li>
          <li>Identifiant, nom, avatar et rôles des membres, reçus de Discord pour gérer les arrivées, les rôles et les boutons.</li>
          <li>Réglages choisis : couleurs, langue, logo, messages, bannière, salons et rôles utilisés.</li>
          <li>Journaux techniques : date, action, erreurs, identifiants du serveur, du salon et de la personne concernés.</li>
        </ul>
        <h3>Selon les fonctions activées</h3>
        <ul>
          <li><strong>Tickets :</strong> messages du ticket, noms des participants et note donnée à la fermeture.</li>
          <li><strong>Journal d’activité :</strong> messages modifiés ou supprimés, entrées et sorties des vocaux, changements de profil et actions de l’équipe.</li>
          <li><strong>Protection contre le spam :</strong> derniers messages, comparés en mémoire pendant une trentaine de secondes, sans enregistrement dans un fichier.</li>
          <li><strong>Vocaux temporaires :</strong> identifiant du salon et de son créateur.</li>
          <li><strong>Annonces YouTube :</strong> chaînes suivies et identifiant de la personne qui les a ajoutées.</li>
          <li><strong>Maintenance ou refonte :</strong> copie des permissions. Une sauvegarde du serveur, qui peut contenir la liste des membres et les messages, peut aussi être faite avec l’accord du propriétaire.</li>
        </ul>
        <p>Le bot n’enregistre pas le son des vocaux et ne lit pas les messages privés entre membres.</p>
      </article>
      <article className="legal-page-card">
        <h2>3. Pourquoi et sur quelle base</h2>
        <ul>
          <li>Construire et faire fonctionner le serveur demandé : exécution de l’accord avec son propriétaire.</li>
          <li>Répondre aux tickets, prévenir les abus, garder un journal et corriger les erreurs : intérêt légitime du serveur et de Zero Limit à fournir un service sûr.</li>
          <li>Répondre à vos demandes sur vos données : obligation légale.</li>
        </ul>
        <p>Les données ne servent ni à la publicité, ni au profilage. Elles ne sont pas vendues.</p>
      </article>
      <article className="legal-page-card">
        <h2>4. Intelligence artificielle</h2>
        <p>Pour préparer ou modifier un serveur, la description du projet et sa structure (noms de salons, de rôles, textes prévus) peuvent être traitées par un modèle installé sur l’ordinateur de Zero Limit ou par le service d’Anthropic. Le bot n’envoie pas les tickets ni les conversations des membres à une intelligence artificielle, et Zero Limit ne s’en sert pas pour entraîner un modèle.</p>
      </article>
      <article className="legal-page-card">
        <h2>5. Qui reçoit les données</h2>
        <ul>
          <li><strong>Discord :</strong> toutes les fonctions passent par sa plateforme. Les copies de tickets et le journal d’activité y sont stockés, dans les salons du serveur.</li>
          <li><strong>L’équipe du serveur :</strong> selon les accès donnés par le propriétaire. La personne qui a ouvert un ticket en reçoit aussi une copie en message privé.</li>
          <li><strong>WispByte :</strong> hébergement du bot, de ses réglages et de ses journaux techniques.</li>
          <li><strong>Anthropic :</strong> uniquement dans le cas décrit à la section 4.</li>
          <li><strong>Vercel :</strong> hébergement de ces pages et mesure d’audience du site.</li>
        </ul>
        <p>Certains de ces prestataires sont aux États-Unis ou peuvent y traiter des données. Vous pouvez nous demander les garanties applicables à ces transferts.</p>
      </article>
      <article className="legal-page-card">
        <h2>6. Conservation et suppression</h2>
        <ul>
          <li><strong>Réglages du serveur :</strong> pendant la durée du service. Le retrait du bot ne les efface pas automatiquement : ils sont supprimés sur demande.</li>
          <li><strong>Copies de tickets et journal d’activité :</strong> dans les salons Discord, jusqu’à leur suppression par l’équipe du serveur.</li>
          <li><strong>Vocaux temporaires :</strong> jusqu’à la suppression du salon.</li>
          <li><strong>Copie des permissions :</strong> jusqu’à la fin de la maintenance.</li>
          <li><strong>Sauvegarde de refonte :</strong> le temps de vérifier le nouveau serveur, puis supprimée, ou plus tôt sur demande.</li>
          <li><strong>Journaux techniques :</strong> le temps utile pour diagnostiquer un problème.</li>
        </ul>
        <p>Pour demander une suppression, écrivez à <PrivacyMail /> avec votre identifiant Discord et le nom ou l’identifiant du serveur. Nous répondons sous un mois au plus tard. N’envoyez jamais votre mot de passe.</p>
      </article>
      <article className="legal-page-card">
        <h2>7. Vos droits</h2>
        <p>Vous pouvez demander l’accès à vos données, leur correction, leur suppression, leur portabilité ou la limitation de leur usage, et vous opposer à un traitement fondé sur l’intérêt légitime. Vous pouvez aussi déposer une réclamation auprès de la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.</p>
      </article>
      <article className="legal-page-card">
        <h2>8. Sécurité</h2>
        <p>Les commandes de gestion sont réservées à Zero Limit, les clés d’accès sont gardées hors du code et les réglages sont rangés serveur par serveur. En cas de fuite présentant un risque pour vous, nous prévenons les personnes et les autorités concernées comme la loi l’exige. Pour signaler une faille : <Mail />.</p>
      </article>
      <article className="legal-page-card">
        <h2>9. Mineurs</h2>
        <p>Le bot s’adresse aux personnes qui ont l’âge minimum exigé par Discord. Un parent peut demander la suppression des données de son enfant à la même adresse.</p>
      </article>
      <article className="legal-page-card">
        <h2>10. Modifications</h2>
        <p>Cette page est mise à jour quand le bot change sa façon d’utiliser les données. Les clients sont prévenus d’un changement important.</p>
      </article>
    </BotLegalPage>
  );
}
