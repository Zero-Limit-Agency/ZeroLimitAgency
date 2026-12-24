// Statut public de l'écosystème Zero Limit (status.zerolimit.agency).
// Logique PURE : chaque sonde est injectée, ce qui permet de la tester sans réseau. Aucune donnée privée n'est exposée :
// uniquement un état, un libellé et une latence arrondie. Aucun historique inventé : seules des mesures réelles.

import { causeOf, explain } from "./reasons.js";

export const STATUS_HOST = "status.zerolimit.agency";
export const SLOW_MS = 2500;
export const TIMEOUT_MS = 4000;

export const STATES = {
  operational: { label: "Opérationnel", rank: 0 },
  maintenance: { label: "Maintenance", rank: 1 },
  degraded: { label: "Dégradé", rank: 2 },
  outage: { label: "Panne", rank: 3 },
  paused: { label: "En pause", rank: -1 },
  upcoming: { label: "Bientôt disponible", rank: -1 }
};

export const COMPONENTS = [
  { id: "site", name: "Site Zero Limit", host: "zerolimit.agency", description: "Site principal, articles et pages publiques." },
  { id: "tv", name: "Zero Limit TV", host: "tv.zerolimit.agency", description: "Fil d'actualités Fortnite et publications." },
  { id: "id", name: "Connexion (Zero Limit ID)", host: null, description: "Inscription, connexion et sessions." },
  { id: "data", name: "Données et API", host: null, description: "Base de données et services internes." },
  { id: "discord", name: "Bot Discord", host: null, description: "Bot Discord Zero Limit pour les serveurs communautaires." },
  { id: "ai", name: "Zero Limit AI", host: "ai.zerolimit.agency", description: "Assistant IA pour l'esport. Bêta privée, pas encore en ligne." }
];

export function isStatusHost(request) {
  return request.headers.get("host")?.toLowerCase().split(":")[0] === STATUS_HOST;
}

// Exécute une sonde avec délai maximal ; renvoie { ok, value, ms } sans jamais lever d'exception.
export async function timed(probe, { now = Date.now, timeoutMs = TIMEOUT_MS } = {}) {
  const start = now();
  let timer;
  try {
    const value = await Promise.race([
      probe(),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), timeoutMs); })
    ]);
    return { ok: true, value, ms: Math.max(0, Math.round(now() - start)) };
  } catch (error) {
    return { ok: false, error: error?.message === "timeout" ? "timeout" : "error", ms: Math.max(0, Math.round(now() - start)) };
  } finally {
    clearTimeout(timer);
  }
}

const bySpeed = (ms) => (ms > SLOW_MS ? "degraded" : "operational");

export const HEARTBEAT_STALE_MS = 10 * 60_000;

// Bot Discord : il signale sa présence (battement) ; sans aucun battement reçu, il est considéré en pause.
// Arrêt propre du bot : il envoie « stopping » et on enregistre cette date sentinelle (= en pause, pas une panne).
export const HEARTBEAT_STOPPED_AT = "1970-01-01T00:00:00.000Z";

export function discordState(lastSeenIso, nowMs) {
  if (!lastSeenIso) return "paused";
  const seen = new Date(lastSeenIso).getTime();
  if (seen <= 0) return "paused";
  const age = nowMs - seen;
  return Number.isFinite(age) && age <= HEARTBEAT_STALE_MS ? "operational" : "outage";
}

// probes : { siteMaintenance(), tvMaintenance(), tvPosts(), authHealth(), discordLastSeen?() }
export async function collectStatus(probes, { now = Date.now, timeoutMs = TIMEOUT_MS } = {}) {
  const opts = { now, timeoutMs };
  const [site, tvMaint, tvPosts, auth, discord] = await Promise.all([
    timed(probes.siteMaintenance, opts),
    timed(probes.tvMaintenance, opts),
    timed(probes.tvPosts, opts),
    timed(probes.authHealth, opts),
    timed(probes.discordLastSeen || (async () => null), opts)
  ]);

  const results = {
    site: !site.ok ? { state: "degraded", ms: null } : { state: site.value ? "maintenance" : bySpeed(site.ms), ms: site.ms },
    tv: !tvMaint.ok || !tvPosts.ok
      ? { state: "outage", ms: null }
      : { state: tvMaint.value ? "maintenance" : bySpeed(Math.max(tvMaint.ms, tvPosts.ms)), ms: Math.max(tvMaint.ms, tvPosts.ms) },
    id: !auth.ok || auth.value !== true ? { state: "outage", ms: null } : { state: bySpeed(auth.ms), ms: auth.ms },
    data: !site.ok ? { state: "outage", ms: null } : { state: bySpeed(site.ms), ms: site.ms },
    discord: { state: discord.ok ? discordState(discord.value, now()) : "degraded", ms: null },
    ai: { state: "upcoming", ms: null }
  };

  const components = COMPONENTS.map((c) => ({ ...c, ...results[c.id], label: STATES[results[c.id].state].label }));
  return { checkedAt: new Date(now()).toISOString(), overall: overall(components), components };
}

export function overall(components) {
  const live = components.filter((c) => STATES[c.state].rank >= 0);
  const worst = live.reduce((w, c) => (STATES[c.state].rank > STATES[w].rank ? c.state : w), "operational");
  const messages = {
    operational: "Tous les services sont opérationnels.",
    maintenance: "Une maintenance est en cours sur certains services.",
    degraded: "Certains services sont ralentis.",
    outage: "Un ou plusieurs services sont indisponibles."
  };
  return { state: worst, message: messages[worst] };
}

// Petit cache mémoire : la page interroge toutes les 30 s, les sondes ne tournent qu'une fois par fenêtre.
export function createStatusCache(compute, { ttlMs = 15_000, now = Date.now } = {}) {
  let entry = null;
  let pending = null;
  return async function get() {
    if (entry && now() - entry.at < ttlMs) return entry.value;
    if (!pending) {
      pending = compute().then((value) => { entry = { at: now(), value }; return value; }).finally(() => { pending = null; });
    }
    return pending;
  };
}

// Planification d'un enregistrement (pure) : lignes à insérer, incidents à ouvrir, aggraver ou clore, alertes.
// Un incident ne s'ouvre qu'après deux vérifications défaillantes consécutives (évite les fausses alertes).
export const BAD = new Set(["degraded", "outage"]);
export function planRecord({ components, previous = {}, open = [] }) {
  const openBy = Object.fromEntries(open.map((i) => [i.component, i]));
  const plan = { checks: [], openIncidents: [], escalate: [], resolve: [], alerts: [] };
  for (const c of components) {
    if (c.state === "upcoming" || c.state === "paused") continue; // ni mesure ni barre pour un service non actif
    plan.checks.push({ component: c.id, state: c.state, ms: typeof c.ms === "number" ? c.ms : null });
    const current = openBy[c.id];
    if (BAD.has(c.state)) {
      if (!current && BAD.has(previous[c.id])) {
        const state = c.state === "outage" || previous[c.id] === "outage" ? "outage" : "degraded";
        plan.openIncidents.push({ component: c.id, state });
        plan.alerts.push({ kind: "opened", component: c.id, name: c.name, state });
      } else if (current && current.state === "degraded" && c.state === "outage") {
        plan.escalate.push({ id: current.id, state: "outage" });
        plan.alerts.push({ kind: "escalated", component: c.id, name: c.name, state: "outage" });
      }
    } else if (current) {
      plan.resolve.push({ id: current.id });
      plan.alerts.push({ kind: "resolved", component: c.id, name: c.name, state: c.state });
    }
  }
  return plan;
}

// Barres sur `days` jours (UTC, du plus ancien au plus récent) à partir de l'agrégat quotidien.
export function dailyBars(rows, componentId, { days = 90, now = Date.now } = {}) {
  const byDay = new Map(rows.filter((r) => r.component === componentId).map((r) => [String(r.day).slice(0, 10), r]));
  const today = new Date(now());
  const bars = [];
  let total = 0, down = 0;
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i)).toISOString().slice(0, 10);
    const r = byDay.get(d);
    if (!r || !Number(r.total)) { bars.push({ day: d, state: "nodata" }); continue; }
    const t = Number(r.total), o = Number(r.outage), g = Number(r.degraded), m = Number(r.maintenance);
    total += t; down += o;
    bars.push({ day: d, state: o ? "outage" : g ? "degraded" : m ? "maintenance" : "operational" });
  }
  return { bars, uptime: total ? Math.round(((total - down) / total) * 10000) / 100 : null };
}

// Mesures défaillantes isolées, sans incident ouvert : elles colorent la barre du jour, la page doit donc les expliquer.
// Un incident s'ouvre à la deuxième mauvaise mesure ; la première, une vérification plus tôt, en fait partie.
export const CHECK_INTERVAL_MS = 5 * 60_000;
export function briefEvents(rows, incidents, { limit = 20 } = {}) {
  const covered = (r) => {
    const at = Date.parse(r.checked_at);
    return incidents.some((i) => i.component === r.component
      && at >= Date.parse(i.started_at) - CHECK_INTERVAL_MS * 1.5
      && (!i.resolved_at || at <= Date.parse(i.resolved_at)));
  };
  const failing = new Map();
  for (const r of rows) failing.set(r.checked_at, (failing.get(r.checked_at) || new Set()).add(r.component));
  const events = new Map();
  for (const r of rows) {
    if (covered(r)) continue;
    const cause = causeOf(r.component, r.state, failing.get(r.checked_at));
    const id = `${r.checked_at}-${cause}`;
    const event = events.get(id) || { id, at: r.checked_at, cause, state: r.state, ms: null, components: [] };
    event.components.push(r.component);
    if (r.state === "outage") event.state = "outage";
    if (typeof r.ms === "number") event.ms = Math.max(event.ms ?? 0, r.ms);
    events.set(id, event);
  }
  return [...events.values()]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, limit)
    .map(({ components, ...event }) => ({
      ...event,
      ...explain(event.cause, event.state),
      names: COMPONENTS.filter((c) => components.includes(c.id)).map((c) => c.name)
    }));
}
