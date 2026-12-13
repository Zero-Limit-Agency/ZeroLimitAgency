import test from "node:test";
import assert from "node:assert/strict";
import { createPreviewValidator } from "../../lib/preview-validator.js";
import { createMaintenanceReader, STALE_OPEN_MAX_MS, STALE_MAX_MS, FRESH_MS } from "../../lib/maintenance-state.js";
import { createPreviewToken, tokenUserId } from "../../lib/preview-cookie.js";

const SECRET = "s".repeat(40);
const USER = "123e4567-e89b-42d3-a456-426614174000";
const args = (token) => ({ origin: "https://x.test", cookieHeader: "sb=1", token });

test("session admin valide : prévisualisation acceptée, puis refusée dès que la session ou les droits disparaissent", async () => {
  let t = 0, status = 204, calls = 0;
  const v = createPreviewValidator({ now: () => t, fetchImpl: async () => { calls++; return { status }; } });
  assert.equal(await v(args("tok")), true);
  assert.equal(await v(args("tok")), true);
  assert.equal(calls, 1, "résultat mis en cache brièvement");
  status = 403; t += 16_000; // déconnexion ou retrait des droits
  assert.equal(await v(args("tok")), false);
});

test("erreur réseau ou 5xx du contrôle : refus (fail-closed)", async () => {
  assert.equal(await createPreviewValidator({ fetchImpl: async () => { throw new Error("x"); } })(args("a")), false);
  assert.equal(await createPreviewValidator({ fetchImpl: async () => ({ status: 503 }) })(args("b")), false);
  assert.equal(await createPreviewValidator({ fetchImpl: async () => ({ status: 200 }) })(args("c")), false, "seul 204 est un accord");
});

test("le jeton porte l'identifiant de l'utilisateur (comparé à la session par la route de contrôle)", async () => {
  assert.equal(tokenUserId(await createPreviewToken(USER, SECRET)), USER);
  assert.equal(tokenUserId("forgé"), "");
});

test("ancienne valeur « site ouvert » : conservée 10 min seulement pendant une panne ; « maintenance » : 6 h", async () => {
  const env = { SUPABASE_URL: "https://x.test", SUPABASE_SERVICE_ROLE_KEY: "k", VERCEL_ENV: "production" };
  for (const [enabled, bound, expectAfter] of [[false, STALE_OPEN_MAX_MS, true], [true, STALE_MAX_MS, true]]) {
    let t = 1_000_000, f = async () => ({ ok: true, json: async () => [{ settings: { enabled } }] });
    const read = createMaintenanceReader({ env, fetchImpl: (...a) => f(...a), now: () => t });
    assert.equal((await read()).enabled, enabled);
    f = async () => { throw new Error("down"); };
    t += FRESH_MS + 1;
    assert.equal((await read()).enabled, enabled, "dans la borne : dernière valeur");
    t += bound;
    assert.equal((await read()).enabled, expectAfter, "au-delà : repli fermé en production");
  }
});
