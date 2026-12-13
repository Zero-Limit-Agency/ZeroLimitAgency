import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const PUBLIC_FILES = [
  "app/page.js", "app/produits/page.js", "app/a-propos/page.js", "app/actualites/page.js", "app/contact/page.js",
  "app/connexion/page.js", "app/inscription/page.js", "app/layout.js", "components/site/chrome.jsx",
  "components/identity/identity-shell.jsx", "components/maintenance-screen.jsx", "lib/site/content.js", "lib/maintenance-html.js",
  "app/mentions-legales/page.js", "app/politique-de-confidentialite/page.js", "app/conditions-generales-d-utilisation/page.js"
];
const read = (f) => readFileSync(f, "utf8");

test("Zero Limit ID n'est plus présenté comme produit ou marque dans l'expérience publique", () => {
  for (const f of PUBLIC_FILES) assert.doesNotMatch(read(f), /Zero Limit ID/i, `${f} mentionne encore Zero Limit ID`);
});

test("les liens officiels utilisent les identifiants exacts", async () => {
  const { SITE, PRODUCTS } = await import("../../lib/site/content.js");
  assert.equal(SITE.social.x.href, "https://x.com/ZeroLimitDev");
  assert.equal(SITE.social.tvX.href, "https://x.com/Z0LimitTV");
  assert.equal(SITE.social.tvSite.href, "https://tv.zerolimit.agency");
  assert.deepEqual(PRODUCTS.map((p) => p.slug), ["ai", "tv"]);
});

test("aucun projet non annoncé ni carte produit hors périmètre dans le site public", async () => {
  const { SITE, PRODUCTS, NAV } = await import("../../lib/site/content.js");
  const blob = JSON.stringify({ SITE, PRODUCTS, NAV });
  assert.doesNotMatch(blob, /talent/i);
  for (const f of PUBLIC_FILES) assert.doesNotMatch(read(f), /Talents?\b/i, `${f} évoque un projet non annoncé`);
});

test("NOW eSport n'est pas présenté comme une composante de Zero Limit", () => {
  for (const f of PUBLIC_FILES) assert.doesNotMatch(read(f), /NOW ?e?sport/i, `${f} cite NOW eSport`);
});

test("les pages Discord n'affichent plus l'ancienne marque Agency", () => {
  for (const d of ["", "terms/", "support/", "privacy/"]) assert.doesNotMatch(read(`app/discord/${d}page.js`), /Zero Limit Agency/);
});
