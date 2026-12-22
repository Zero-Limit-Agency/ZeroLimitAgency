// Pages du bot sur bot.zerolimit.agency : routage par hôte, liens, affichage à 320 px et axe-core.
// Un petit relais local impose l'en-tête Host ; la base simulée déclare le site principal en maintenance.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;

const HOST = "bot.zerolimit.agency";
const mock = http.createServer((q, r) => { r.setHeader("Content-Type", "application/json"); r.end(JSON.stringify([{ settings: { enabled: true } }])); }).listen(4070);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "4071", "--hostname", "127.0.0.1"], {
  env: { ...process.env, SUPABASE_URL: "http://127.0.0.1:4070", NEXT_PUBLIC_SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "s", SEO_INDEXABLE: "1" }, stdio: "ignore"
});
const relay = http.createServer((q, r) => {
  const up = http.request({ host: "127.0.0.1", port: 4071, path: q.url, method: q.method, headers: { ...q.headers, host: HOST } }, (res) => {
    const headers = { ...res.headers };
    if (headers.location) headers.location = headers.location.replace(/^https?:\/\/[^/]+/, "");
    r.writeHead(res.statusCode, headers); res.pipe(r);
  });
  up.on("error", () => { r.writeHead(502); r.end(); });
  q.pipe(up);
}).listen(4072);
const base = "http://127.0.0.1:4072";
const PAGES = ["/", "/terms", "/privacy", "/support", "/mentions-legales"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;
try {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { try { up = (await fetch(base + "/robots.txt")).ok; } catch {} if (!up) await sleep(500); }
  const get = (p, o) => fetch(base + p, { redirect: "manual", ...o });
  for (const p of ["/admin", "/api/status", "/connexion", "/produits", "/status-page", "/discord/nope"]) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get("/", { method: "POST" })).status, 405);
  const redirect = await get("/discord/terms");
  assert.deepEqual([redirect.status, redirect.headers.get("location")], [308, "/terms"]);
  assert.match(await (await get("/sitemap.xml")).text(), /https:\/\/bot\.zerolimit\.agency\/privacy/);
  assert.equal((await fetch("http://127.0.0.1:4071/discord/privacy")).status, 200, "l'ancienne adresse reste valide");

  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
  for (const [label, viewport] of [["desktop", { width: 1280, height: 800 }], ["mobile", { width: 320, height: 700 }]]) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const failures = [];
    page.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("/_vercel/")) failures.push(`${r.status()} ${r.url()}`); });
    for (const path of PAGES) {
      await page.goto(base + path); await page.waitForLoadState("networkidle");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `défilement horizontal : ${label} ${path}`);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      assert.deepEqual(violations.map((v) => `${v.id} : ${v.nodes[0].html}`), [], `axe ${label} ${path}`);
      const links = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")).filter((h) => h.startsWith("/")));
      for (const link of new Set(links)) assert.equal((await fetch(base + link)).status, 200, `lien cassé : ${path} → ${link}`);
      for (const id of await page.$$eval("a[href*='#']", (as) => as.filter((a) => a.pathname === location.pathname).map((a) => a.hash.slice(1)))) {
        assert.ok(await page.evaluate((x) => Boolean(document.getElementById(x)), id), `ancre absente : ${path}#${id}`);
      }
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${label}-${path.slice(1) || "accueil"}.png`, fullPage: true });
    }
    await page.goto(base + "/terms");
    await page.locator(".zl-footer a", { hasText: "Confidentialité" }).click();
    await page.waitForURL(base + "/privacy");
    assert.deepEqual(failures, [], "ressources en erreur");
    await context.close();
  }
  console.log("bot-host : OK");
} finally { await browser?.close(); server.kill(); mock.close(); relay.close(); }
