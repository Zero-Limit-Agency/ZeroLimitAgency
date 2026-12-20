// Statut public de l'écosystème Zero Limit (status.zerolimit.agency).
// Logique PURE : chaque sonde est injectée, ce qui permet de la tester sans réseau. Aucune donnée privée n'est exposée :
// uniquement un état, un libellé et une latence arrondie. Aucun historique inventé : seules des mesures réelles.

export const STATUS_HOST = "status.zerolimit.agency";
export const SLOW_MS = 2500;
export const TIMEOUT_MS = 4000;

export const STATES = {
  operational: { label: "Opérationnel", rank: 0 },
  maintenance: { label: "Maintenance", rank: 1 },
  degraded: { label: "Dégradé", rank: 2 },
  outage: { label: "Panne", rank: 3 },
  upcoming: { label: "Bientôt disponible", rank: -1 }
};

export const COMPONENTS = [
  { id: "site", name: "Site Zero Limit", host: "zerolimit.agency", description: "Site principal, articles et pages publiques." },
  { id: "tv", name: "Zero Limit TV", host: "tv.zerolimit.agency", description: "Fil d'actualités Fortnite et publications." },
  { id: "id", name: "Connexion (Zero Limit ID)", host: null, description: "Inscription, connexion et sessions." },
  { id: "data", name: "Données et API", host: null, description: "Base de données et services internes." },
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

// probes : { siteMaintenance(): Promise<boolean>, tvMaintenance(): Promise<boolean>, tvPosts(): Promise<unknown>, authHealth(): Promise<boolean> }
export async function collectStatus(probes, { now = Date.now, timeoutMs = TIMEOUT_MS } = {}) {
  const opts = { now, timeoutMs };
  const [site, tvMaint, tvPosts, auth] = await Promise.all([
    timed(probes.siteMaintenance, opts),
    timed(probes.tvMaintenance, opts),
    timed(probes.tvPosts, opts),
    timed(probes.authHealth, opts)
  ]);

  const results = {
    site: !site.ok ? { state: "degraded", ms: null } : { state: site.value ? "maintenance" : bySpeed(site.ms), ms: site.ms },
    tv: !tvMaint.ok || !tvPosts.ok
      ? { state: "outage", ms: null }
      : { state: tvMaint.value ? "maintenance" : bySpeed(Math.max(tvMaint.ms, tvPosts.ms)), ms: Math.max(tvMaint.ms, tvPosts.ms) },
    id: !auth.ok || auth.value !== true ? { state: "outage", ms: null } : { state: bySpeed(auth.ms), ms: auth.ms },
    data: !site.ok ? { state: "outage", ms: null } : { state: bySpeed(site.ms), ms: site.ms },
    ai: { state: "upcoming", ms: null }
  };

  const components = COMPONENTS.map((c) => ({ ...c, ...results[c.id], label: STATES[results[c.id].state].label }));
  return { checkedAt: new Date(now()).toISOString(), overall: overall(components), components };
}

export function overall(components) {
  const live = components.filter((c) => c.state !== "upcoming");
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
