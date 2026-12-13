import { MAINTENANCE_MODE_KEY, normalizeMaintenanceSettings } from "./maintenance.js";

// Lecture de l'état de maintenance avec politique de repli explicite (pas d'ouverture involontaire).
//  - succès : valeur mise en cache FRESH_MS ;
//  - échec : on garde la dernière valeur connue (stale-if-error) jusqu'à STALE_MAX_MS ;
//  - jamais lu, ou valeur trop ancienne : repli configuré par SITE_MAINTENANCE_FALLBACK ("on" | "off").
//    Par défaut : "on" en production (on préfère un 503 temporaire à l'exposition d'une fonctionnalité non
//    disponible), "off" ailleurs. Les routes toujours ouvertes (compte, administration, API, TV) ne sont jamais
//    concernées : voir lib/site-gate.js.
export const FRESH_MS = 15_000;
// Dernière valeur « maintenance active » : conservée longtemps (reste fermé). Dernière valeur « site ouvert » : conservée
// brièvement seulement, car une maintenance activée pendant la panne ne serait pas vue ; ensuite repli configuré.
export const STALE_MAX_MS = 6 * 3600_000;
export const STALE_OPEN_MAX_MS = 10 * 60_000;

export function fallbackSettings(env = process.env) {
  const mode = (env.SITE_MAINTENANCE_FALLBACK || (env.VERCEL_ENV === "production" ? "on" : "off")).toLowerCase();
  return normalizeMaintenanceSettings(mode === "on"
    ? { enabled: true, scope: "all", title: "Zero Limit revient très vite", message: "Le site est momentanément indisponible. Réessayez dans quelques instants.", source: "fallback" }
    : {});
}

export function createMaintenanceReader({ env = process.env, fetchImpl = fetch, now = Date.now } = {}) {
  let good = null; // { at, value }
  let lastAttempt = 0;
  let lastValue = null;
  return async function read() {
    const t = now();
    // Durée du cache : 15 s par défaut ; SITE_MAINTENANCE_CACHE_MS (0–60000) pour les tests ou un réglage fin.
    const fresh = Math.min(60_000, Math.max(0, Number(env.SITE_MAINTENANCE_CACHE_MS ?? FRESH_MS) || 0));
    if (lastValue && t - lastAttempt < fresh) return lastValue;
    lastAttempt = t;
    const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    try {
      if (!url || !key) throw new Error("config");
      const res = await fetchImpl(`${url}/rest/v1/global_site_settings?key=eq.${MAINTENANCE_MODE_KEY}&select=settings&limit=1`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store", signal: AbortSignal.timeout(1500)
      });
      if (!res.ok) throw new Error("status");
      const rows = await res.json();
      good = { at: t, value: normalizeMaintenanceSettings(rows?.[0]?.settings || {}) };
      lastValue = good.value;
    } catch {
      const bound = good?.value.enabled ? STALE_MAX_MS : STALE_OPEN_MAX_MS;
      lastValue = good && t - good.at <= bound ? good.value : fallbackSettings(env);
    }
    return lastValue;
  };
}
