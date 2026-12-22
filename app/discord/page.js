import { robots } from "@/lib/seo/meta";
import { BotPage } from "@/components/bot/chrome";
import { BOT_PRICING, DISCORD_BOT_CONFIG, botMeta } from "@/lib/discord-bot-config";

export const metadata = {
  ...botMeta({ title: "Création de serveur Discord | Bot Zero Limit", description: "Zero Limit crée et règle votre serveur Discord : salons, rôles, permissions, tickets, vocaux temporaires et annonces. À partir de 10 € par mois.", path: "/" }),
  robots: robots()
};

const DEMO = [
  ["BIENVENUE", ["👋 accueil", "📜 règlement", "📢 annonces"]],
  ["COMMUNAUTÉ", ["💬 discussion", "📸 médias", "🔊 Créer un vocal"]],
  ["SUPPORT", ["🎫 ouvrir-un-ticket"]]
];

const STEPS = [
  ["Vous expliquez", "Votre communauté, vos équipes, ce que chacun doit voir. Quelques lignes par e-mail suffisent pour commencer."],
  ["On valide le plan", "Vous voyez les salons, les rôles et les accès prévus avant la construction."],
  ["Zero Limit construit", "Le bot met en place la structure, les permissions et les messages. Vous n’avez aucune commande à apprendre."],
  ["On ajuste", "Un rôle à changer, un salon à ajouter ? Vous écrivez, Zero Limit s’en occupe."]
];

const STRUCTURE = [
  ["Salons et catégories", "Textuels, vocaux, annonces et forums, rangés et nommés dans votre style."],
  ["Rôles et permissions", "Chaque équipe voit ce qui la concerne, et rien d’autre."],
  ["Messages aux couleurs du serveur", "Règlement, présentation, liens et informations utiles."],
  ["Outils natifs de Discord", "Filtres AutoMod et questions d’arrivée, quand le serveur le permet."]
];

const LIVE = [
  ["Tickets", "Un bouton ouvre un salon privé avec votre équipe. Une copie de l’échange est remise à la fermeture."],
  ["Vocaux temporaires", "Un membre rejoint un salon, son vocal est créé, puis supprimé quand il est vide."],
  ["Accueil et règlement", "Message de bienvenue personnalisé et rôle donné après acceptation des règles."],
  ["Annonces YouTube", "Les nouvelles vidéos de vos chaînes sont publiées dans le salon choisi."],
  ["Suivi", "Compteurs de membres et journal d’activité pour votre équipe."]
];

const FAQ = [
  ["Puis-je ajouter le bot moi-même ?", "Non. Il n’est pas en libre-service : Zero Limit l’installe et le règle avec vous, après votre accord."],
  ["Mon équipe doit-elle apprendre des commandes ?", "Non. Les membres et votre équipe utilisent des boutons. Les commandes de gestion sont réservées à Zero Limit."],
  ["À qui appartient le serveur ?", "À vous. Zero Limit intervient avec les accès que vous donnez, et vous pouvez les retirer à tout moment."],
  ["Que se passe-t-il si je retire le bot ?", "Les salons, les rôles et les permissions restent en place. Les fonctions en direct, comme les tickets et les vocaux temporaires, s’arrêtent."],
  ["Pourquoi le bot demande-t-il des droits étendus ?", "Pour créer les salons et les rôles et régler leurs accès. Ces droits servent uniquement au travail convenu avec vous."]
];

const Features = ({ title, note, items }) => (
  <div className="zl-card">
    <h3>{title}</h3>
    <p>{note}</p>
    <dl>{items.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
  </div>
);

export default function DiscordBotPage() {
  return (
    <BotPage>
      <section className="bot-hero">
        <div>
          <h1>Votre serveur Discord, construit et réglé pour vous.</h1>
          <p className="zl-lead">Décrivez votre communauté. Zero Limit crée les salons, les rôles et les permissions avec son propre bot, puis s’occupe des changements.</p>
          <p className="bot-actions">
            <a className="zl-btn zl-btn--primary" href={DISCORD_BOT_CONFIG.orderUrl}>Demander mon serveur</a>
            <a className="zl-btn" href="#tarifs">Voir les tarifs</a>
          </p>
        </div>
        <figure className="bot-demo">
          <div className="bot-demo-frame">
            <p className="bot-demo-name">Club Horizon</p>
            <div className="bot-demo-body">
              {DEMO.map(([category, channels]) => (
                <div key={category}><p className="bot-demo-cat">{category}</p><ul>{channels.map((c) => <li key={c}>{c}</li>)}</ul></div>
              ))}
            </div>
          </div>
          <figcaption>Exemple fictif de structure.</figcaption>
        </figure>
      </section>

      <section className="zl-section" id="fonctionnement">
        <h2>De votre idée au serveur</h2>
        <ol className="bot-steps">{STEPS.map(([title, text]) => <li key={title}><strong>{title}</strong>{text}</li>)}</ol>
      </section>

      <section className="zl-section" id="fonctionnalites">
        <h2>Ce que le bot met en place</h2>
        <div className="bot-features">
          <Features title="La structure" note="Elle reste sur votre serveur, même sans le bot." items={STRUCTURE} />
          <Features title="Les fonctions en direct" note="En option. Elles marchent tant que le bot est en ligne." items={LIVE} />
        </div>
      </section>

      <section className="zl-section" id="tarifs">
        <h2>Tarifs</h2>
        <div className="bot-prices">
          {BOT_PRICING.map((p) => (
            <article className="zl-card" key={p.name}><h3>{p.name}</h3><p className="bot-price"><strong>{p.price}</strong> {p.period}</p><p>{p.text}</p></article>
          ))}
        </div>
        <p className="zl-meta">Le prix exact et le contenu sont confirmés par écrit avant de commencer. Aucun paiement n’est demandé sur ce site.</p>
      </section>

      <section className="zl-section">
        <h2>Ils travaillent avec nous</h2>
        <p className="zl-lead"><strong>NOW eSport</strong>, structure esport indépendante, a confié à Zero Limit la refonte de son serveur Discord.</p>
      </section>

      <section className="zl-section bot-faq">
        <h2>Questions fréquentes</h2>
        {FAQ.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>

      <section className="bot-cta">
        <h2>Parlez-nous de votre serveur</h2>
        <p className="zl-lead">Indiquez le type de communauté, le nombre de membres et ce que vous voulez y trouver.</p>
        <p className="bot-actions"><a className="zl-btn zl-btn--primary" href={DISCORD_BOT_CONFIG.orderUrl}>Demander mon serveur</a></p>
        <p className="zl-meta">Ou écrivez à {DISCORD_BOT_CONFIG.supportEmail}.</p>
      </section>
    </BotPage>
  );
}
