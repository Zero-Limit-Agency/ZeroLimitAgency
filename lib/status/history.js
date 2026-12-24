import "server-only";
import { COMPONENTS, briefEvents, createStatusCache, dailyBars } from "@/lib/status/checks";
import { explainIncident } from "@/lib/status/reasons";
import { daily, recentBadChecks, recentIncidents } from "@/lib/status/store";

// Historique public : barres sur 90 jours, disponibilité, incidents récents et mesures lentes isolées. Mis en cache 60 s.
// Si les tables ne sont pas encore créées, renvoie available:false (la page l'indique honnêtement).
export const statusHistory = createStatusCache(async () => {
  try {
    const [rows, incidents, badChecks] = await Promise.all([daily(90), recentIncidents(200), recentBadChecks()]);
    const names = Object.fromEntries(COMPONENTS.map((c) => [c.id, c.name]));
    return {
      available: true,
      components: Object.fromEntries(COMPONENTS.filter((c) => c.id !== "ai").map((c) => [c.id, dailyBars(rows, c.id)])),
      brief: briefEvents(badChecks, incidents),
      incidents: incidents.slice(0, 20).map((i) => ({ id: i.id, component: i.component, name: names[i.component] || i.component, state: i.state, startedAt: i.started_at, resolvedAt: i.resolved_at, ...explainIncident(i, badChecks) }))
    };
  } catch {
    return { available: false, components: {}, incidents: [], brief: [] };
  }
}, { ttlMs: 60_000 });
