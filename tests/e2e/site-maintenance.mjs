// Parcours HTTP réel : serveur Next de production + faux Supabase local (aucun service distant).
// Vérifie : maintenance on/off/partielle, 503 + Retry-After, prévisualisation signée, routes toujours ouvertes,
// 410 sur les contenus retirés, TV indépendant, robots/sitemap, aucun contenu Agency.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import { createPreviewToken, PREVIEW_COOKIE } from "../../lib/preview-cookie.js";

const SECRET = "p".repeat(40);
let settings = { enabled: false };
const mock = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.url.startsWith("/rest/v1/global_site_settings")) return res.end(JSON.stringify([{ key: "maintenance_mode", settings }]));
  res.end("[]");
}).listen(4010);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "4011", "--hostname", "127.0.0.1"], {
  env: { ...process.env, SUPABASE_URL: "http://127.0.0.1:4010", NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:1", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "service", PREVIEW_COOKIE_SECRET: SECRET, SEO_INDEXABLE: "1", SITE_ORIGIN: "https://zerolimit.test", VERCEL_ENV: "" },
  stdio: "ignore"
});
const base = "http://127.0.0.1:4011";
const get = (path, headers = {}) => fetch(base + path, { redirect: "manual", headers });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function setMaintenance(next) { settings = next; await sleep(16_000); } // cache du middleware : 15 s
try {
  for (let i = 0; i < 60; i++) { try { if ((await get("/robots.txt")).ok) break; } catch {} await sleep(500); }

  // 1) Maintenance désactivée
  let r = await get("/");
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /Beyond Every Limit/);
  assert.doesNotMatch(html, /Zero Limit Agency|Formation YouTube|DropMap|CGV|prestations|devis/i, "aucune référence Agency sur l'accueil");
  for (const p of ["/produits", "/a-propos", "/ressources", "/en/resources", "/actualites", "/contact", "/mentions-legales"]) {
    r = await get(p);
    assert.equal(r.status, 200, p);
    assert.doesNotMatch(await r.text(), /Zero Limit Agency|Formation YouTube|DropMap/i, p);
  }
  assert.equal((await get("/learn-youtube")).status, 410);
  assert.equal((await get("/dropmap/x")).status, 410);
  assert.equal((await get("/ressources/inexistant")).status, 404);
  assert.equal((await get("/ressources/ia-et-esport-guide")).status, 404, "un brouillon n'est jamais public");
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /OAI-SearchBot/);
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /User-Agent: GPTBot\s+Disallow: \//i, "robots d'entraînement refusés par défaut");
  assert.match(robots, /User-Agent: OAI-SearchBot\s+Allow: \//i, "robot de recherche OpenAI autorisé");
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.doesNotMatch(sitemap, /learn-youtube|dropmap|conditions-generales-de-vente|politique-de-remboursement|ressources\/ia-et/);
  assert.match(sitemap, /zerolimit\.test\/produits/);

  // 2) Maintenance complète
  await setMaintenance({ enabled: true, scope: "all" });
  r = await get("/");
  assert.equal(r.status, 503);
  assert.ok(Number(r.headers.get("retry-after")) > 0);
  assert.match(await r.text(), /maintenance/i);
  assert.equal((await get("/produits")).status, 503);
  assert.equal((await get("/ressources")).status, 503);
  for (const p of ["/connexion", "/inscription", "/mot-de-passe-oublie", "/robots.txt", "/sitemap.xml"]) assert.ok([200, 307, 308].includes((await get(p)).status), p + " reste accessible");
  assert.notEqual((await get("/admin")).status, 503, "l'administration reste joignable (garde serveur propre)");
  assert.equal((await get("/api/status")).status !== 503, true);
  assert.equal((await get("/learn-youtube")).status, 410, "410 prioritaire et stable");
  // Un cookie de session quelconque, ou un faux cookie de prévisualisation, ne contourne rien.
  assert.equal((await get("/", { cookie: "sb-access-token=abc; admin=1" })).status, 503);
  assert.equal((await get("/", { cookie: `${PREVIEW_COOKIE}=v1.123e4567-e89b-42d3-a456-426614174000.9999999999.${"0".repeat(64)}` })).status, 503);
  // Un cookie correctement signé NE SUFFIT PLUS : sans session administrateur valide (déconnexion, droits retirés),
  // le contrôle serveur /api/admin/preview/check refuse. Le chemin « session admin valide » est couvert par les tests
  // unitaires du validateur ; il n'est pas simulable ici sans vraie session Supabase (non vérifié de bout en bout).
  const token = await createPreviewToken("123e4567-e89b-42d3-a456-426614174000", SECRET);
  assert.equal((await get("/", { cookie: `${PREVIEW_COOKIE}=${token}` })).status, 503, "signature valide mais sans session admin : refusé");
  assert.equal((await get("/")).status, 503, "la maintenance reste active pour tout le monde");
  // Zero Limit TV : sa maintenance est indépendante (hôte TV jamais bloqué par la maintenance du site principal).
  const tvStatus = await new Promise((resolve, reject) => {
    http.get({ host: "127.0.0.1", port: 4011, path: "/tv-site/site.css", headers: { host: "tv.zerolimit.agency" } }, (res) => { res.resume(); resolve(res.statusCode); }).on("error", reject);
  });
  assert.equal(tvStatus, 200, "la maintenance du site principal ne touche pas l’hôte TV");

  // 3) Maintenance partielle
  await setMaintenance({ enabled: true, scope: "partial" });
  assert.equal((await get("/")).status, 503);
  assert.equal((await get("/contact")).status, 503);
  for (const p of ["/produits", "/a-propos", "/ressources", "/actualites", "/mentions-legales"]) assert.equal((await get(p)).status, 200, p);

  // 4) Retour à la normale
  await setMaintenance({ enabled: false });
  assert.equal((await get("/")).status, 200);
  console.log("site-maintenance : OK");
} finally {
  server.kill("SIGTERM");
  mock.close();
}
