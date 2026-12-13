// Rendu des articles publiés (fixtures synthétiques via ZL_CONTENT_DIR) : métadonnées, JSON-LD, sitemap, RSS, brouillons masqués.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";

const mock = http.createServer((req, res) => { res.setHeader("Content-Type", "application/json"); res.end(req.url.includes("global_site_settings") ? JSON.stringify([{ settings: { enabled: false } }]) : "[]"); }).listen(4030);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "4031", "--hostname", "127.0.0.1"], {
  env: { ...process.env, ZL_CONTENT_DIR: "tests/fixtures/content", SUPABASE_URL: "http://127.0.0.1:4030", NEXT_PUBLIC_SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "s", SEO_INDEXABLE: "1", SITE_ORIGIN: "https://zerolimit.test" }, stdio: "ignore"
});
const base = "http://127.0.0.1:4031";
const get = (p) => fetch(base + p, { redirect: "manual" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  for (let i = 0; i < 60; i++) { try { if ((await get("/robots.txt")).ok) break; } catch {} await sleep(500); }
  let r = await get("/ressources/guide-de-demonstration");
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, "un seul H1");
  assert.match(html, /<link rel="canonical" href="https:\/\/zerolimit\.test\/ressources\/guide-de-demonstration"\/>/);
  assert.match(html, /hrefLang="en" href="https:\/\/zerolimit\.test\/en\/resources\/demo-guide"/);
  assert.match(html, /<meta name="robots" content="index, follow"\/>/);
  assert.match(html, /property="og:type" content="article"/);
  assert.match(html, /Relecteur de démonstration/);
  assert.match(html, /id="premiere-section"/, "ancres du sommaire");
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1].replace(/\\u003c/g, "<")));
  const types = ld.flat().map((o) => o["@type"]);
  assert.ok(["Article", "BreadcrumbList"].every((t) => types.includes(t)));
  assert.doesNotMatch(JSON.stringify(ld), /aggregateRating|reviewRating/);
  assert.equal((await get("/ressources/brouillon-secret")).status, 404, "brouillon jamais public");
  const list = await (await get("/ressources")).text();
  assert.match(list, /Guide de démonstration/);
  assert.doesNotMatch(list, /Brouillon secret/);
  const filtered = await (await get("/ressources?q=zzzz")).text();
  assert.doesNotMatch(filtered, /Guide de démonstration/);
  assert.equal((await get("/en/resources/demo-guide")).status, 200);
  const sm = await (await get("/sitemap.xml")).text();
  assert.match(sm, /zerolimit\.test\/ressources\/guide-de-demonstration/);
  assert.match(sm, /hreflang="en"|xhtml:link/);
  assert.doesNotMatch(sm, /brouillon-secret/);
  const rss = await get("/ressources/rss.xml");
  assert.match(rss.headers.get("content-type"), /rss\+xml/);
  const x = await rss.text();
  assert.ok(x.startsWith("<?xml") && x.includes("<item>") && !x.includes("Brouillon secret"));
  console.log("site-articles : OK");
} finally { server.kill("SIGTERM"); mock.close(); }
