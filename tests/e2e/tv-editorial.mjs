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
const adminUser = { id: "00000000-0000-4000-8000-000000000001", email: "agency-admin@example.test" };
const clientUser = { id: "00000000-0000-4000-8000-000000000002", email: "agency-client@example.test" };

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
        !data?.p_key?.startsWith("zla:rate-limit:production:")) {
      return send({}, 403);
    }
    return limiterAvailable ? send([1, data.p_window_ms]) : send({}, 503);
  }
  if (path === "/auth/v1/token") {
    authCalls += 1;
    return send({ user: adminUser, access_token: "tv-fixture-admin", refresh_token: "tv-fixture-refresh" });
  }
  if (path === "/auth/v1/user") {
    if (req.headers.authorization === "Bearer tv-fixture-admin") return send(adminUser);
    if (req.headers.authorization === "Bearer tv-fixture-client") return send(clientUser);
    return send({}, 401);
  }
  if (path === "/rest/v1/user_roles") {
    return send([{ role: url.searchParams.get("user_id") === `eq.${adminUser.id}` ? "admin" : "client" }]);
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
    ...process.env, VERCEL_ENV: "production", NEXT_PUBLIC_APP_URL: "", RATE_LIMIT_KEY_PREFIX: "zla:rate-limit",
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${database.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "tv-local-anon", SUPABASE_SERVICE_ROLE_KEY: "tv-local-service",
    RATE_LIMIT_PROVIDER: "supabase",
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
    await page.goto(agency + "/admin");
    await page.getByRole("textbox", { name: "Lien de la publication X" }).waitFor();
    assert.ok(await page.getByRole("button", { name: "Activer la maintenance TV" }).isVisible());
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#zero-limit-tv").scrollIntoViewIfNeeded();
    assert.ok(await page.getByRole("button", { name: "Ajouter au fil" }).isVisible());
    await page.goto(tv + "/");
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
  const unavailable = await call(agency, "/api/id/login", { method: "POST", payload: loginPayload });
  assert.equal(unavailable.status, 503);
  assert.equal(authCalls, 0, "Auth must remain protected if the shared limiter is unavailable");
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

  for (const url of [tweetUrl, tweetUrl + "/photo/1?s=20"]) {
    const response = await call(agency, "/api/admin/tv", { method: "POST", cookie, payload: { url } });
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
  assert.match(await adminPage.text(), /Maintenance Zero Limit Agency/);
  if (process.env.CHROMIUM_PATH) await verifyInChromium(cookie);
  for (const [agencyMaintenance, tvMaintenance] of [[false, false], [true, false], [false, true], [true, true]]) {
    assert.equal((await call(agency, "/api/admin/maintenance", { method: "PATCH", cookie, payload: { enabled: agencyMaintenance } })).status, 200);
    assert.equal((await call(agency, "/api/admin/tv", { method: "PATCH", cookie, payload: { enabled: tvMaintenance } })).status, 200);
    console.log(`\nMaintenance Agency=${agencyMaintenance} TV=${tvMaintenance}`);
    assert.ok(await verifySites({ agency, tv, local, agencyMaintenance, tvMaintenance, tweetId }));
    assert.equal((await call(agency, "/admin", { cookie })).status, 200);
  }

  assert.equal((await call(agency, "/api/admin/tv", { method: "PATCH", cookie, payload: { enabled: false } })).status, 200);
  posts.get(tweetId).verified_at = "2000-01-01T00:00:00.000Z";
  const expired = await (await call(tv, "/api/public/tv")).json();
  assert.equal(expired.posts[0].text, "");
  assert.equal((await call(agency, "/api/admin/tv", { method: "DELETE", cookie, payload: { id: tweetId } })).status, 200);
  assert.equal(posts.size, 0);
  assert.ok(audit.includes("admin.tv.publish") && audit.includes("admin.tv.maintenance") && audit.includes("admin.tv.remove"));
  console.log("\nConnexion, publication, déduplication, retrait et isolation des maintenances vérifiés.");
} finally {
  if (server.exitCode === null && server.signalCode === null) {
    const closed = once(server, "close");
    server.kill("SIGTERM");
    await closed;
  }
  database.close();
}
