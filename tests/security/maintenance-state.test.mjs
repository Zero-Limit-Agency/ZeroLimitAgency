import test from "node:test";
import assert from "node:assert/strict";
import { createMaintenanceReader, fallbackSettings, STALE_MAX_MS, FRESH_MS } from "../../lib/maintenance-state.js";

const base = { SUPABASE_URL: "https://x.test", SUPABASE_SERVICE_ROLE_KEY: "k" };
const ok = (settings) => async () => ({ ok: true, json: async () => [{ settings }] });
const down = async () => { throw new Error("network"); };

test("lecture réussie : l'état distant est appliqué", async () => {
  const read = createMaintenanceReader({ env: base, fetchImpl: ok({ enabled: true, title: "T" }) });
  assert.equal((await read()).enabled, true);
});

test("panne après une lecture réussie : la dernière valeur connue est conservée (pas d'ouverture)", async () => {
  let t = 1_000_000, f = ok({ enabled: true, title: "T" });
  const read = createMaintenanceReader({ env: base, fetchImpl: (...a) => f(...a), now: () => t });
  assert.equal((await read()).enabled, true);
  f = down; t += FRESH_MS + 1;
  assert.equal((await read()).enabled, true);
  t += 10 * 60_000; // bien plus que l'ancienne tolérance de 5 minutes
  assert.equal((await read()).enabled, true);
});

test("panne prolongée au-delà de la borne : repli configuré (production = maintenance)", async () => {
  let t = 1_000_000, f = ok({ enabled: false });
  const env = { ...base, VERCEL_ENV: "production" };
  const read = createMaintenanceReader({ env, fetchImpl: (...a) => f(...a), now: () => t });
  assert.equal((await read()).enabled, false);
  f = down; t += STALE_MAX_MS + 1;
  assert.equal((await read()).enabled, true);
});

test("jamais lu + panne : production = fermé, hors production = ouvert, surchargeable", async () => {
  assert.equal((await createMaintenanceReader({ env: { ...base, VERCEL_ENV: "production" }, fetchImpl: down })()).enabled, true);
  assert.equal((await createMaintenanceReader({ env: base, fetchImpl: down })()).enabled, false);
  assert.equal((await createMaintenanceReader({ env: { ...base, VERCEL_ENV: "production", SITE_MAINTENANCE_FALLBACK: "off" }, fetchImpl: down })()).enabled, false);
});

test("configuration absente en production : fermé (pas d'ouverture silencieuse)", async () => {
  const read = createMaintenanceReader({ env: { VERCEL_ENV: "production" }, fetchImpl: ok({ enabled: false }) });
  assert.equal((await read()).enabled, true);
});

test("réponse HTTP en erreur traitée comme une panne", async () => {
  const read = createMaintenanceReader({ env: { ...base, VERCEL_ENV: "production" }, fetchImpl: async () => ({ ok: false }) });
  assert.equal((await read()).enabled, true);
  assert.equal(fallbackSettings({}).enabled, false);
});
