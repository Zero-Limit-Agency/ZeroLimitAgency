// Validation serveur d'une prévisualisation : le cookie signé ne suffit pas, il faut que l'utilisateur soit encore
// connecté ET administrateur. Le middleware délègue à /api/admin/preview/check (garde serveur complète). Résultat
// mis en cache brièvement par jeton ; toute erreur => refus (jamais d'ouverture involontaire).
export const CHECK_TTL_MS = 15_000;
export function createPreviewValidator({ fetchImpl = fetch, now = Date.now, ttl = CHECK_TTL_MS } = {}) {
  const cache = new Map();
  return async function validate({ origin, cookieHeader, token }) {
    const key = token;
    const hit = cache.get(key);
    if (hit && now() - hit.at < ttl) return hit.ok;
    let ok = false;
    try {
      const res = await fetchImpl(`${origin}/api/admin/preview/check`, { headers: { cookie: cookieHeader || "" }, cache: "no-store", signal: AbortSignal.timeout(1500) });
      ok = res.status === 204;
    } catch { ok = false; }
    if (cache.size > 200) cache.clear();
    cache.set(key, { ok, at: now() });
    return ok;
  };
}
