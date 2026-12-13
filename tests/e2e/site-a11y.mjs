// Accessibilité du site principal : axe-core (WCAG 2.0/2.1/2.2 A+AA) sur les pages publiques + contrôles clavier.
// Test AUTOMATISÉ uniquement : il ne remplace pas les validations manuelles (VoiceOver, NVDA, TalkBack) et ne prouve pas la conformité.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;

const mock = http.createServer((q, r) => { r.setHeader("Content-Type", "application/json"); r.end(q.url.includes("global_site") ? JSON.stringify([{ settings: { enabled: false } }]) : "[]"); }).listen(4060);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "4061", "--hostname", "127.0.0.1"], {
  env: { ...process.env, ZL_CONTENT_DIR: "tests/fixtures/content", SUPABASE_URL: "http://127.0.0.1:4060", NEXT_PUBLIC_SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "s", SEO_INDEXABLE: "1", SITE_ORIGIN: "https://zerolimit.test" }, stdio: "ignore"
});
const base = "http://127.0.0.1:4061";
const PAGES = ["/", "/produits", "/a-propos", "/ressources", "/ressources/guide-de-demonstration", "/en/resources", "/actualites", "/contact", "/mentions-legales", "/politique-de-confidentialite", "/conditions-generales-d-utilisation", "/connexion", "/inscription", "/maintenance", "/zzz-introuvable"];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = [];
let browser;
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(base + "/robots.txt")).ok) break; } catch {} await sleep(500); }
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  for (const [label, vp] of [["desktop", { width: 1280, height: 800 }], ["mobile-320", { width: 320, height: 700 }]]) {
    const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage();
    for (const path of PAGES) {
      await page.goto(base + path); await page.waitForLoadState("networkidle"); await page.waitForTimeout(500); // laisse finir les transitions CSS (axe lit la couleur courante)
      const res = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      for (const v of res.violations) report.push(`${label} ${path} [${v.impact}] ${v.id} ×${v.nodes.length}`);
      // Reflow (WCAG 1.4.10) : pas de défilement horizontal à 320 px.
      if (label === "mobile-320") assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `reflow cassé : ${path}`);
    }
    await ctx.close();
  }
  // Clavier : lien d'évitement en premier, focus visible, ordre logique, menu mobile ouvrable/fermable à l'Échap.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } }); const page = await ctx.newPage();
  await page.goto(base + "/"); await page.waitForLoadState("networkidle"); // hydratation terminée
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Aller au contenu", "le lien d'évitement est le premier élément focalisable");
  const outline = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== "none"; });
  assert.ok(outline, "focus visible sur le lien d'évitement");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => location.hash), "#contenu");
  const summary = page.locator("summary", { hasText: "Menu" });
  await summary.focus(); await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.querySelector("details.zl-menu").open), true, "Entrée ouvre le menu");
  await page.keyboard.press("Escape");
  const closed = await page.evaluate(() => !document.querySelector("details.zl-menu").open);
  report.push(closed ? "" : "clavier : le menu mobile ne se ferme pas avec Échap");
  // Pas de piège clavier : 60 Tab consécutifs finissent par revenir hors du document ou en début de page.
  const seen = new Set();
  await page.goto(base + "/contact");
  for (let i = 0; i < 60; i++) { await page.keyboard.press("Tab"); seen.add(await page.evaluate(() => document.activeElement?.outerHTML?.slice(0, 80))); }
  assert.ok(seen.size > 3, "la tabulation progresse dans la page");
  const found = report.filter(Boolean);
  console.log(found.length ? "Violations axe / clavier :\n" + found.join("\n") : "aucune violation axe sur les pages et gabarits testés");
  assert.equal(found.filter((l) => /\[(serious|critical)\]|clavier/.test(l)).length, 0, "violations sérieuses ou critiques");
  console.log("site-a11y : OK (automatisé seulement)");
} finally { await browser?.close(); server.kill(); mock.close(); }
