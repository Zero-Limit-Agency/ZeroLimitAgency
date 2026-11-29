import assert from "node:assert/strict";
import { request } from "node:http";
import { pathToFileURL } from "node:url";

export function requestLocal(local, path, { headers = {}, method = "GET", body } = {}) {
  const target = new URL(path, local);
  if (target.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(target.hostname)) {
    throw new Error("Le mode local exige une adresse HTTP de boucle locale.");
  }
  return new Promise((resolve, reject) => {
    const req = request(target, { headers, method, signal: AbortSignal.timeout(8000) }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("error", reject);
      res.on("end", () => {
        const resultHeaders = new Headers();
        for (let index = 0; index < res.rawHeaders.length; index += 2) {
          resultHeaders.append(res.rawHeaders[index], res.rawHeaders[index + 1]);
        }
        const data = Buffer.concat(chunks);
        resolve(new Response(data.length ? data : null, { status: res.statusCode, headers: resultHeaders }));
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

export async function verifySites({ agency, tv, local, agencyMaintenance, tvMaintenance, tweetId }) {
  const failures = [];
  async function verify(title, check) {
    try {
      await check();
      console.log(`OK  ${title}`);
    } catch (error) {
      failures.push(title);
      console.error(`KO  ${title} — ${error.message}`);
    }
  }
  function get(site, path) {
    const domain = new URL(site);
    if (local) return requestLocal(local, path, { headers: { Host: domain.host } });
    return fetch(new URL(path, domain), {
      redirect: "manual",
      signal: AbortSignal.timeout(8000)
    });
  }
  await Promise.all([
    verify("Accueil Agency et état de maintenance attendu", async () => {
      const response = await get(agency, "/");
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.doesNotMatch(html, /id="tv-feed"/);
      assert.equal(html.includes('class="maintenance-shell"'), agencyMaintenance);
    }),
    verify("Accueil TV et état de maintenance attendu", async () => {
      const response = await get(tv, "/");
      assert.equal(response.status, tvMaintenance ? 503 : 200);
      assert.equal(response.headers.get("x-zero-limit-tv-maintenance"), tvMaintenance ? "on" : "off");
      const html = await response.text();
      if (tvMaintenance) {
        assert.match(html, /Zero Limit TV en maintenance/);
        assert.ok(response.headers.get("retry-after"));
      } else {
        assert.match(html, /id="tv-feed"/);
        assert.match(html, /\/tv-site\/brand\/favicon\.png/);
      }
    }),
    verify("Fil TV public et absence de données internes", async () => {
      const response = await get(tv, "/api/public/tv");
      assert.equal(response.status, tvMaintenance ? 503 : 200);
      const payload = await response.json();
      assert.equal(payload.maintenance, tvMaintenance);
      if (tvMaintenance) assert.equal(payload.posts, undefined);
      else {
        assert.ok(Array.isArray(payload.posts));
        for (const post of payload.posts) {
          assert.deepEqual(Object.keys(post).sort(), ["author", "id", "publishedAt", "text"]);
          assert.match(post.id, /^[1-9][0-9]{0,19}$/);
        }
        if (tweetId) assert.ok(payload.posts.some((post) => post.id === tweetId), "publication attendue absente");
      }
    }),
    verify("Administration isolée du domaine TV", async () => {
      for (const path of ["/admin", "/api/admin/tv", "/tv-release"]) assert.equal((await get(tv, path)).status, 404, path);
      assert.equal((await get(agency, "/api/public/tv")).status, 404);
      assert.equal((await get(agency, "/tv-release")).status, 404);
      assert.equal((await get(agency, "/api/admin/tv")).status, 403);
      assert.equal((await get(agency, "/connexion")).status, 200);
    }),
    verify("Logo et favicon TV", async () => {
      for (const [name, mime] of [["logo.webp", "image/webp"], ["favicon.png", "image/png"]]) {
        const response = await get(tv, `/tv-site/brand/${name}`);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get("content-type"), mime);
      }
    })
  ]);
  return failures.length === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const value = (flag) => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined;
  const success = await verifySites({
    agency: "https://zerolimit.agency", tv: "https://tv.zerolimit.agency", local: value("--local"),
    agencyMaintenance: args.includes("--agency-maintenance"), tvMaintenance: args.includes("--tv-maintenance"),
    tweetId: value("--tweet")
  });
  if (!success) process.exitCode = 1;
}
