import assert from "node:assert/strict";
import test from "node:test";

import { decideGate, isAlwaysOpen, isStaticAsset, PARTIAL_PUBLIC } from "../../lib/site-gate.js";
import { createPreviewToken, verifyPreviewToken } from "../../lib/preview-cookie.js";
import { normalizeMaintenanceSettings } from "../../lib/maintenance.js";

const on = normalizeMaintenanceSettings({ enabled: true });
const partial = normalizeMaintenanceSettings({ enabled: true, scope: "partial" });
const off = normalizeMaintenanceSettings({ enabled: false });
const SECRET = "s".repeat(40);
const USER = "123e4567-e89b-42d3-a456-426614174000";

test("maintenance off lets everything through; on blocks every public page for everyone", () => {
  for (const p of ["/", "/produits", "/ressources/x", "/contact"]) {
    assert.equal(decideGate({ pathname: p, maintenance: off }), "pass");
    assert.equal(decideGate({ pathname: p, maintenance: on }), "maintenance");
  }
});
test("no session-based bypass exists: the decision depends only on path, settings and a valid preview", () => {
  assert.equal(decideGate.length, 1, "un seul argument objet");
  assert.equal(decideGate({ pathname: "/", maintenance: on, previewValid: false }), "maintenance");
  assert.equal(decideGate({ pathname: "/", maintenance: on, previewValid: true }), "pass");
});
test("identity, admin, APIs and third-party pages stay reachable during maintenance", () => {
  for (const p of ["/connexion", "/inscription", "/mot-de-passe-oublie", "/nouveau-mot-de-passe", "/confirmation", "/invitation/team/abc", "/identite/onboarding", "/espace/x", "/admin", "/admin/tv", "/owner", "/api/status", "/discord/terms", "/maintenance", "/robots.txt", "/sitemap.xml"])
    assert.equal(decideGate({ pathname: p, maintenance: on }), "pass", p);
  assert.ok(isAlwaysOpen("/admin/produits"));
  assert.ok(!isAlwaysOpen("/administration-fake"), "préfixe strict : pas de faux positif");
  assert.ok(!isAlwaysOpen("/adminx"));
});
test("partial maintenance serves only listed editorial sections", () => {
  for (const p of PARTIAL_PUBLIC) assert.equal(decideGate({ pathname: p + "/x", maintenance: partial }), "pass", p);
  for (const p of ["/", "/contact", "/learn-youtube", "/ressourcesx", "/produits-secrets"]) assert.equal(decideGate({ pathname: p, maintenance: partial }), "maintenance", p);
  assert.equal(normalizeMaintenanceSettings({ enabled: true, scope: "weird" }).scope, "all");
});
test("static files are never gated", () => {
  assert.ok(isStaticAsset("/assets/logo.png") && isStaticAsset("/tv-site/site.css"));
  assert.ok(!isStaticAsset("/sitemap.xml") && !isStaticAsset("/robots.txt"));
  assert.ok(!isStaticAsset("/ressources/mon-guide"));
});
test("preview token: signed, expiring, bound to a secret, tamper-proof", async () => {
  const t = await createPreviewToken(USER, SECRET, 0, 1_800_000_000_000);
  assert.equal(await verifyPreviewToken(t, SECRET, 0, 1_800_000_000_000 + 1000), true);
  assert.equal(await verifyPreviewToken(t, SECRET, 0, 1_800_000_000_000 + 1801 * 1000), false, "expiré");
  assert.equal(await verifyPreviewToken(t, "x".repeat(40), 0, 1_800_000_000_000), false, "autre secret");
  assert.equal(await verifyPreviewToken(t.replace(USER, "00000000-0000-4000-8000-000000000000"), SECRET, 0, 1_800_000_000_000), false, "altéré");
  assert.equal(await verifyPreviewToken(t.slice(0, -1) + (t.endsWith("0") ? "1" : "0"), SECRET, 0, 1_800_000_000_000), false);
  assert.equal(await verifyPreviewToken("", SECRET), false);
  assert.equal(await verifyPreviewToken(t, "", 0, 1_800_000_000_000), false, "sans secret la prévisualisation est impossible");
  assert.equal(await verifyPreviewToken("v1." + "a".repeat(500), SECRET), false);
  // révocation : incrémenter l'époque invalide immédiatement tout cookie déjà émis
  assert.equal(await verifyPreviewToken(t, SECRET, 1, 1_800_000_000_000 + 1000), false, "révoqué");
  const t1 = await createPreviewToken(USER, SECRET, 1, 1_800_000_000_000);
  assert.equal(await verifyPreviewToken(t1, SECRET, 1, 1_800_000_000_000 + 1000), true);
  assert.equal(await verifyPreviewToken(t1, SECRET, 0, 1_800_000_000_000 + 1000), false, "époque antérieure");
  assert.equal(await verifyPreviewToken(t1.replace(".1.", ".0."), SECRET, 0, 1_800_000_000_000 + 1000), false, "époque falsifiée");
  await assert.rejects(createPreviewToken(USER, "court"));
  await assert.rejects(createPreviewToken("pas-un-uuid", SECRET));
});
