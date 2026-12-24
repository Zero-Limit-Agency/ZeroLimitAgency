// Explications publiques prêtes à l'emploi : à chaque type de problème correspond un texte, affiché automatiquement.
// Logique PURE. La cause est déduite des services touchés pendant la même vérification, selon ce que lit chaque sonde :
// site, TV, données et signal du bot passent par la base ; la connexion passe par le service d'authentification.
const slow = (text) => ({ label: "ralentissement", text });
const down = (text) => ({ label: "indisponibilité", text });

const EXPLANATIONS = {
  hosting: {
    degraded: slow("La base de données et le service de connexion ont ralenti en même temps, ce qui indique un ralentissement général chez notre hébergeur de données."),
    outage: down("La base de données et le service de connexion ont eu un problème en même temps, ce qui indique une panne générale chez notre hébergeur de données.")
  },
  database: {
    degraded: slow("La base de données a répondu plus lentement que d’habitude. Les services qui l’utilisent ont pu être ralentis."),
    outage: down("La base de données n’a pas répondu correctement. Les services qui l’utilisent ont pu être indisponibles.")
  },
  site: {
    degraded: slow("Le site principal a répondu plus lentement que d’habitude."),
    outage: down("Le site principal n’a pas répondu correctement.")
  },
  tv: {
    degraded: slow("Le fil d’actualités a mis plus de temps que d’habitude à se charger."),
    outage: down("Le fil d’actualités n’a pas pu être chargé.")
  },
  id: {
    degraded: slow("Le service de connexion a répondu plus lentement que d’habitude. Se connecter ou s’inscrire a pu prendre plus de temps."),
    outage: down("Le service de connexion n’a pas répondu correctement. Se connecter ou s’inscrire a pu échouer.")
  },
  discord: {
    degraded: { label: "état non vérifié", text: "L’état du bot n’a pas pu être vérifié. Le bot lui-même fonctionnait peut-être normalement." },
    outage: down("Le bot n’avait plus donné signe de vie depuis plus de 10 minutes. Ses commandes ont pu ne plus répondre sur Discord.")
  },
  unknown: {
    degraded: slow("Le service a répondu plus lentement que d’habitude."),
    outage: down("Le service n’a pas répondu correctement.")
  }
};

// failing : identifiants des services défaillants pendant la même vérification.
export function causeOf(component, state, failing) {
  const readsDatabase = ["site", "tv", "data"].includes(component) || (component === "discord" && state === "degraded");
  if (failing.has("data") && failing.has("id") && (readsDatabase || component === "id")) return "hosting";
  if (component === "data" || (failing.has("data") && readsDatabase)) return "database";
  return component;
}

export function explain(cause, state) {
  const entry = Object.hasOwn(EXPLANATIONS, cause) ? EXPLANATIONS[cause] : EXPLANATIONS.unknown;
  return entry[state === "outage" ? "outage" : "degraded"];
}

// Incident : cause déduite de la vérification qui l'a ouvert (enregistrée juste avant l'incident).
export function explainIncident(incident, rows, { windowMs = 60_000 } = {}) {
  const at = Date.parse(incident.started_at);
  const failing = new Set(rows.filter((r) => Math.abs(Date.parse(r.checked_at) - at) <= windowMs).map((r) => r.component));
  return explain(causeOf(incident.component, incident.state, failing), incident.state);
}
