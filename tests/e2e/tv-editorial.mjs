import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { setTimeout as wait } from "node:timers/promises";
import { requestLocal, verifySites } from "../../scripts/verify-tv.mjs";

const agency = "https://zerolimit.agency";
const tv = "https://tv.zerolimit.agency";
const port = 3198;
const local = `http://127.0.0.1:${port}`;
const tweetId = "2000000000000000010";
const tweetUrl = `https://x.com/Z0LimitTV/status/${tweetId}`;
const settings = new Map();
const posts = new Map();
const audit = [];
let authCalls = 0;
let limiterAvailable = false;
let tvMigrationAvailable = true;
const adminUser = { id: "00000000-0000-4000-8000-000000000001", email: "agency-admin@example.test" };
const clientUser = { id: "00000000-0000-4000-8000-000000000002", email: "agency-client@example.test" };

const managers = Object.fromEntries(["tv","ai","revoked"].map((key,i) => [key, {
  id: `00000000-0000-4000-8000-00000000000${i+3}`, email: key+"@example.test"
}]));
const users = { admin: adminUser, client: clientUser, ...managers };
const grants = new Map([
  [managers.tv.id, [{product:"tv",permissions:["read","publish","remove"]}]],
  [managers.ai.id, [{product:"ai",permissions:["support"]}]],
  [managers.revoked.id, [{product:"tv",permissions:["read"]}]]
]);
const fixtureCookie = key => "zla_client_access_token=tv-fixture-"+key;

const database = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const send = (payload, status = 200) =>
    res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(payload));
  let body = "";
  for await (const chunk of req) body += chunk;
  const data = body ? JSON.parse(body) : null;
  const path = url.pathname;
  if (path === "/rest/v1/rpc/agency_take_rate_limit") {
    if (req.headers.authorization !== "Bearer tv-local-service" ||
        !data?.p_key?.startsWith("zla:rate-limit:preview:")) {
      return send({}, 403);
    }
    return limiterAvailable ? send([1, data.p_window_ms]) : send({}, 503);
  }
  if (path === "/auth/v1/token") {
    authCalls += 1;
    const entry = Object.entries(users).find(([,user])=>user.email===data.email);
    return entry ? send({ user: entry[1], access_token: "tv-fixture-"+entry[0], refresh_token: "tv-fixture-refresh" }) : send({},401);
  }
  if (path === "/auth/v1/user") {
    const user = users[req.headers.authorization?.replace("Bearer tv-fixture-","")];
    if (user) return send(user);
    if (req.headers.authorization === "Bearer tv-fixture-client") return send(clientUser);
    return send({}, 401);
  }
  if (path === "/rest/v1/profiles") return send(url.searchParams.get("auth_user_id") === "eq."+adminUser.id ? [{id:"owner-profile",auth_user_id:adminUser.id}] : []);
  if (path === "/rest/v1/platform_roles") return send(url.searchParams.get("profile_id")==="eq.owner-profile" ? [{profile_id:"owner-profile",role:"owner"}] : []);
  if (path === "/rest/v1/product_admin_access") return send(grants.get(url.searchParams.get("user_id")?.slice(3)) || []);
  if (path === "/rest/v1/rpc/edit_tv_as_admin") {
    if (!tvMigrationAvailable) return send({code:"PGRST202"}, 404);
    assert.ok([adminUser.id, managers.tv.id].includes(data.actor));
    const {operation,payload} = data;
    let event = operation;
    if (operation==="publish") {
      if (posts.has(payload.tweet_id)) event="refresh";
      posts.set(payload.tweet_id,payload);
    } else if (operation==="remove") posts.delete(payload.tweet_id);
    else settings.set("tv_maintenance_mode",{enabled:payload.enabled});
    audit.push("admin.tv."+event);
    return send(event);
  }
  if (path === "/rest/v1/user_roles") {
    return send([{ role: url.searchParams.get("user_id") === `eq.${managers.tv.id}` ? "admin" : "client" }]);
  }
  if (path === "/rest/v1/global_site_settings") {
    if (req.method === "POST") {
      settings.set(data.key, data.settings);
      return send([data], 201);
    }
    const key = url.searchParams.get("key")?.slice(3);
    return send(settings.has(key) ? [{ settings: settings.get(key) }] : []);
  }
  if (path === "/rest/v1/zero_limit_tv_posts") {
    if (req.method === "POST") {
      posts.set(data.tweet_id, data);
      return send([], 201);
    }
    if (req.method === "DELETE") {
      posts.delete(url.searchParams.get("tweet_id").slice(3));
      return send([]);
    }
    return send([...posts.values()]);
  }
  if (path === "/rest/v1/audit_logs") {
    audit.push(data?.action);
    return send([], 201);
  }
  return send([]);
});
database.listen(0, "127.0.0.1");
await once(database, "listening");

// Intercept only X oEmbed in the local Next process. The Supabase fixture uses local HTTP.
const preload = `
const originalFetch = globalThis.fetch.bind(globalThis);
globalThis.fetch = (input, options) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin === "https://publish.x.com" && url.pathname === "/oembed") {
    if (url.searchParams.get("url") !== ${JSON.stringify(tweetUrl)}) return Promise.resolve(new Response(null, { status: 429 }));
    return Promise.resolve(Response.json({
      type: "rich", author_name: "Zero Limit TV", author_url: "https://twitter.com/Z0LimitTV",
      html: "<blockquote><p>Une publication de test &amp; de vérification</p></blockquote>"
    }));
  }
  return originalFetch(input, options);
};
`;
const server = spawn(process.execPath, [
  "--import", `data:text/javascript;base64,${Buffer.from(preload).toString("base64")}`,
  "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)
], {
  env: {
    ...process.env, VERCEL_ENV: "preview", NEXT_PUBLIC_APP_URL: "", RATE_LIMIT_KEY_PREFIX: "zla:rate-limit",
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${database.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "tv-local-anon", SUPABASE_SERVICE_ROLE_KEY: "tv-local-service",
    RATE_LIMIT_PROVIDER: "supabase", SITE_MAINTENANCE_CACHE_MS: "0",
  },
  stdio: ["ignore", "inherit", "inherit"]
});

function call(site, route, { method = "GET", payload, cookie, origin = site } = {}) {
  return requestLocal(local, route, {
    method,
    headers: {
      Host: new URL(site).host, Origin: origin,
      ...(payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(JSON.stringify(payload)) } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
}

async function verifyInChromium(cookie) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (![agency, tv].includes(url.origin)) return route.abort();
      const response = await requestLocal(local, url.pathname + url.search, {
        headers: { Host: url.host, ...(url.origin === agency ? { Cookie: cookie } : {}) }
      });
      const headers = Object.fromEntries(response.headers);
      delete headers["transfer-encoding"];
      delete headers["content-encoding"];
      delete headers["content-length"];
      await route.fulfill({ status: response.status, headers, body: Buffer.from(await response.arrayBuffer()) });
    });
    const ownerCookie = cookie;
    cookie = "";
    settings.set("maintenance_mode", {enabled:true,title:"Intervention de recette",message:"Message dynamique.",note:"Note de recette."});
    for (const width of [390,1366]) {
      await page.setViewportSize({width,height:900});
      await page.goto(agency + "/");
      await page.getByRole("heading",{name:"Intervention de recette"}).waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), true);
      await page.getByRole("link",{name:/Se connecter/}).click();
      await page.getByRole("button",{name:"Se connecter",exact:true}).waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), true);
    }
    settings.delete("maintenance_mode");
    cookie = fixtureCookie("tv");
    await page.goto(agency + "/admin/tv");
    await page.getByRole("button",{name:"Vérifier le lien"}).waitFor();
    assert.equal(await page.getByRole("button",{name:/Activer la maintenance/}).count(),0);
    cookie = ownerCookie;
    await page.goto(agency + "/admin/tv");
    await page.getByRole("textbox", { name: "Lien de la publication X" }).waitFor();
    assert.ok(await page.getByRole("button", { name: "Activer la maintenance TV" }).isVisible());
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#zero-limit-tv").scrollIntoViewIfNeeded();
    assert.ok(await page.getByRole("button", { name: "Ajouter au fil" }).isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    assert.ok(await page.getByRole("navigation", {name:"Navigation administration"}).isVisible());
    assert.equal(await page.getByRole("link", {name:"Accès administratifs"}).count(),0);
    for (const width of [390, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [site, link] of [[agency, "Retour à l’accueil"], [tv, "Retour au fil TV"]]) {
        const response = await page.goto(site + "/page-introuvable");
        assert.equal(response.status(), 404);
        await page.getByRole("heading", { name: "Page introuvable." }).waitFor();
        assert.equal(await page.getByRole("link", { name: link }).getAttribute("href"), "/");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      }
    }
    await page.goto(agency + "/preview-tv");
    await page.getByText("Une publication de test & de vérification").waitFor();
    await page.goto(tv + "/");
    await page.getByRole("img", { name: "Rejoignez le canal Zero Limit TV sur X" }).waitFor();
    assert.equal(await page.locator(".banner-track img").count(), 1);
    assert.equal(await page.locator(".slide-controls").isVisible(), false);

    assert.match(await page.locator("link[rel=manifest]").getAttribute("href"), /^\/tv-site\/manifest\.webmanifest\?v=\d+$/);
    await page.getByText("Une publication de test & de vérification").waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.setViewportSize({ width: 1366, height: 900 });
    assert.ok(await page.getByRole("link", { name: "Voir la publication sur X" }).isVisible());
    console.log("Interfaces admin et TV vérifiées dans Chromium à 390 et 1366 px.");
  } finally {
    await browser.close();
  }
}

try {
  for (let attempt = 0; ; attempt++) {
    try { await call(agency, "/connexion"); break; }
    catch (error) {
      if (attempt === 50 || server.exitCode !== null) throw error;
      await wait(100);
    }
  }
  const loginPayload = { email: adminUser.email, password: "local-test-only" };
  const remoteOrigin = await call(agency, "/api/id/login", {
    method: "POST", payload: loginPayload, origin: "https://example.test",
  });
  assert.equal(remoteOrigin.status, 403);
  assert.match(await remoteOrigin.text(), /Origine de requête non autorisée/);
  const unavailable = await call(agency, "/api/id/login", { method: "POST", payload: {} });
  assert.equal(unavailable.status, 400, "Preview can use its local limiter when the shared limiter is unavailable");
  limiterAvailable = true;
  const emptyLogin = await call(agency, "/api/id/login", { method: "POST", payload: {} });
  assert.equal(emptyLogin.status, 400, await emptyLogin.text());
  assert.equal(authCalls, 0, "CSRF and empty credentials must be rejected before Supabase Auth");
  const login = await call(agency, "/api/id/login", { method: "POST", payload: loginPayload });
  const loggedIn = await login.json();
  assert.equal(login.status, 200, JSON.stringify(loggedIn));
  assert.equal(loggedIn.redirectTo, "/admin");
  const cookie = login.headers.getSetCookie().map((setCookie) => setCookie.split(";")[0]).join("; ");
  assert.match(cookie, /zla_client_access_token=tv-fixture-admin/);
  const reconnect = await call(agency, "/connexion", { cookie });
  assert.equal(reconnect.status, 307);
  assert.equal(new URL(reconnect.headers.get("location"), agency).pathname, "/admin");
  assert.equal((await call(agency, "/api/admin/tv", { cookie: "zla_client_access_token=tv-fixture-client" })).status, 403);
  assert.equal((await call(agency, "/api/admin/tv", { method: "POST", payload: { url: tweetUrl } })).status, 403);
  assert.equal((await call(agency, "/api/admin/tv", { method: "POST", cookie, payload: { url: tweetUrl }, origin: tv })).status, 403);
  assert.equal(posts.size, 0);

  for (const [key, home] of [["tv","/admin/tv"],["revoked","/admin/tv"],["ai","/admin/produits"]]) {
    const response = await call(agency,"/api/id/login",{method:"POST",payload:{...loginPayload,email:users[key].email}});
    assert.equal((await response.json()).redirectTo,home);
  }
  const manager = fixtureCookie("tv");
  for (const [route, method] of [["/api/admin/maintenance","PATCH"],["/api/admin/tv","PATCH"]]) {
    assert.equal((await call(agency,route,{method,cookie:manager,payload:method==="GET"?undefined:{enabled:true}})).status,403);
  }
  for (const key of ["client","ai"]) assert.equal((await call(agency,"/api/admin/tv",{cookie:fixtureCookie(key)})).status,403);
  assert.equal((await call(agency,"/api/admin/tv",{cookie:fixtureCookie("revoked")})).status,200);
  for (const actor of [manager,cookie]) {
    assert.equal((await call(agency,"/api/admin/acces",{method:"POST",cookie:actor,payload:{permissions:["maintenance"]}})).status,404);
  }
  grants.delete(managers.revoked.id);
  assert.equal((await call(agency,"/api/admin/tv",{cookie:fixtureCookie("revoked")})).status,403);
  const managerPage = await call(agency,"/admin/tv",{cookie:manager});
  assert.equal(managerPage.status,200);
  assert.doesNotMatch(await managerPage.text(),/Dossiers validés|Gérer les experts|Accès administratifs/);
  const privatePage = await call(agency,"/admin/acces",{cookie});
  assert.equal(privatePage.status,404);
  assert.doesNotMatch(await privatePage.text(),/Adresse du collaborateur/);
  assert.equal((await call(agency,"/api/admin/tv",{method:"POST",cookie:manager,payload:{url:"https://x.com/Other/status/"+tweetId}})).status,400);
  const verified = await call(agency,"/api/admin/tv",{method:"POST",cookie:manager,payload:{url:tweetUrl,verifyOnly:true}});
  assert.equal(verified.status,200);
  assert.equal(posts.size,0);
  for (const url of [tweetUrl, tweetUrl + "/photo/1?s=20"]) {
    const response = await call(agency, "/api/admin/tv", { method: "POST", cookie:manager, payload: { url } });
    assert.equal(response.status, 200, await response.text());
  }
  assert.equal(posts.size, 1);
  assert.match(posts.get(tweetId).excerpt, /publication de test & de vérification/);
  const limited = await call(agency, "/api/admin/tv", {
    method: "POST", cookie, payload: { url: "https://x.com/Z0LimitTV/status/2000000000000000011" }
  });
  assert.equal(limited.status, 422);
  assert.match(await limited.text(), /X limite temporairement/);
  assert.equal(posts.size, 1);

  const adminPage = await call(agency, "/admin", { cookie });
  assert.equal(adminPage.status, 200);
  assert.match(await adminPage.text(), /Statut des produits/);
  if (process.env.CHROMIUM_PATH) await verifyInChromium(cookie);
  tvMigrationAvailable = false;
  const missingMigration = await call(agency, "/api/admin/tv", { method:"PATCH", cookie, payload:{enabled:true} });
  assert.equal(missingMigration.status, 503);
  assert.match((await missingMigration.json()).error, /migration des autorisations TV/);
  assert.equal(settings.get("tv_maintenance_mode"), undefined);
  tvMigrationAvailable = true;
  for (const [agencyMaintenance, tvMaintenance] of [[false, false], [true, false], [false, true], [true, true]]) {
    assert.equal((await call(agency, "/api/admin/maintenance", { method: "PATCH", cookie, payload: { enabled: agencyMaintenance } })).status, 200);
    assert.equal((await call(agency, "/api/admin/tv", { method: "PATCH", cookie, payload: { enabled: tvMaintenance } })).status, 200);
    console.log(`\nMaintenance Agency=${agencyMaintenance} TV=${tvMaintenance}`);
    assert.ok(await verifySites({ agency, tv, local, agencyMaintenance, tvMaintenance, tweetId }));
    const preview = await call(agency,"/preview-tv");
    const previewFeed = await call(agency,"/api/public/tv-preview");
    assert.equal(preview.status,tvMaintenance ? 503 : 200);
    assert.equal(previewFeed.status,preview.status);
    assert.equal((await previewFeed.json()).maintenance,tvMaintenance);
    assert.match(await preview.text(),tvMaintenance ? /Zero Limit TV en maintenance/ : /data-feed-url="\/api\/public\/tv-preview"/);
    const designPreview = await call(agency,"/preview-tv?maintenance=1");
    assert.equal(designPreview.status,503);
    assert.match(await designPreview.text(),/\/tv-site\/maintenance\.css/);
    assert.equal(settings.get("tv_maintenance_mode").enabled,tvMaintenance);
    assert.equal((await call(tv,"/preview-tv")).status,404);
    assert.equal((await call(agency, "/admin", { cookie })).status, 200);
  }

  assert.equal((await call(agency, "/api/admin/tv", { method: "PATCH", cookie, payload: { enabled: false } })).status, 200);
  posts.get(tweetId).verified_at = "2000-01-01T00:00:00.000Z";
  posts.get(tweetId).media_preview = {kind:"photo",url:"https://pbs.twimg.com/media/test.jpg"};
  posts.get(tweetId).metadata_verified_at = "2000-01-01T00:00:00.000Z";
  // Lisibilité machine TV (hôte TV uniquement ; ici VERCEL_ENV=preview donc non indexable).
  const seoRobots = await call(tv, "/robots.txt");
  assert.equal(seoRobots.status, 200);
  assert.match(await seoRobots.text(), /Disallow: \//, "preview : tout interdit");
  assert.equal((await call(tv, "/sitemap.xml")).status, 404, "pas de sitemap hors production");
  const seoPost = await call(tv, `/p/${tweetId}`);
  assert.equal(seoPost.status, 200);
  const seoHtml = await seoPost.text();
  assert.match(seoHtml, /publication de test/);
  assert.match(seoHtml, /noindex, nofollow/);
  assert.match(seoHtml, new RegExp(`https://x\\.com/Z0LimitTV/status/${tweetId}`));
  assert.equal((await call(tv, "/p/abc")).status, 404);
  assert.equal((await call(agency, "/tv-seo/robots.txt")).status, 404);
  const tvHome = await (await call(tv, "/")).text();
  assert.match(tvHome, /application\/ld\+json/);
  assert.match(tvHome, new RegExp(`<noscript>[\\s\\S]*/p/${tweetId}`));
  const defaultTvIcon = await call(tv,"/favicon.ico");
  const explicitTvIcon = await call(tv,"/tv-site/brand/favicon.ico");
  const agencyIcon = await call(agency,"/favicon.ico");
  assert.equal(defaultTvIcon.status,200);
  assert.equal(explicitTvIcon.status,200);
  const tvIconBytes = await defaultTvIcon.arrayBuffer();
  assert.deepEqual(tvIconBytes,await explicitTvIcon.arrayBuffer());
  assert.notDeepEqual(tvIconBytes,await agencyIcon.arrayBuffer());
  const expired = await (await call(tv, "/api/public/tv")).json();
  assert.match(expired.posts[0].text, /publication de test/);
  assert.equal(expired.posts[0].mediaPreview.url, "https://pbs.twimg.com/media/test.jpg");
  for (const [site, path, mime] of [[tv,"/tv-site/brand/apple-touch-icon.png","image/png"],[tv,"/tv-site/brand/icon-maskable-512.png","image/png"],[agency,"/favicon.ico","image/x-icon"]]) {
    const icon = await call(site,path);
    assert.equal(icon.status,200);
    assert.match(icon.headers.get("content-type"),new RegExp(mime.replace("x-icon","(?:x-icon|vnd.microsoft.icon)")));
  }
  assert.equal((await call(agency, "/api/admin/tv", { method: "DELETE", cookie:manager, payload: { id: tweetId } })).status, 200);
  assert.equal(posts.size, 0);
  assert.ok(audit.includes("admin.tv.publish") && audit.includes("admin.tv.refresh") && audit.includes("admin.tv.maintenance") && audit.includes("admin.tv.remove"));
  console.log("\nConnexion, publication, déduplication, retrait et isolation des maintenances vérifiés.");
} finally {
  if (server.exitCode === null && server.signalCode === null) {
    const closed = once(server, "close");
    server.kill("SIGTERM");
    await closed;
  }
  database.close();
}
