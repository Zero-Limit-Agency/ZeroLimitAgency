import "server-only";
import { COMPONENTS, createStatusCache, dailyBars } from "@/lib/status/checks";
import { daily, recentIncidents } from "@/lib/status/store";

// Historique public : barres sur 90 jours, disponibilité et incidents récents. Mis en cache 60 s.
// Si les tables ne sont pas encore créées, renvoie available:false (la page l'indique honnêtement).
export const statusHistory = createStatusCache(async () => {
  try {
    const [rows, incidents] = await Promise.all([daily(90), recentIncidents(20)]);
    const names = Object.fromEntries(COMPONENTS.map((c) => [c.id, c.name]));
    return {
      available: true,
      components: Object.fromEntries(COMPONENTS.filter((c) => c.id !== "ai").map((c) => [c.id, dailyBars(rows, c.id)])),
      incidents: incidents.map((i) => ({ id: i.id, component: i.component, name: names[i.component] || i.component, state: i.state, startedAt: i.started_at, resolvedAt: i.resolved_at }))
    };
  } catch {
    return { available: false, components: {}, incidents: [] };
  }
}, { ttlMs: 60_000 });
