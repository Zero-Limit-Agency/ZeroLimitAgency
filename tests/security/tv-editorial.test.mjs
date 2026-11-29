import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadTvEmbed, parseTvPostLink } from "../../lib/tv-post.js";
import { isTvHost } from "../../lib/tv-host.js";

const postId = "2000000000000000010";
const postUrl = `https://x.com/Z0LimitTV/status/${postId}`;
const validEmbed = {
  type: "rich",
  author_name: "Zero Limit TV",
  author_url: "https://twitter.com/Z0LimitTV",
  html: `<blockquote><p>Une vraie forme &amp; deux lignes<br>Deuxième &lt;b&gt;</p><a href="${postUrl}">Source</a></blockquote>`,
};

test("l’ajout TV accepte les liens X du compte et normalise l’identifiant", () => {
  for (const url of [
    postUrl, `https://twitter.com/z0limittv/status/${postId}?s=20`, `https://x.com/i/web/status/${postId}`,
    postUrl + "/photo/1", postUrl + "/video/1"
  ]) assert.deepEqual(parseTvPostLink(url), { id: postId, url: postUrl });
  for (const url of [
    `https://evil.example/Z0LimitTV/status/${postId}`, `https://x.com/other/status/${postId}`,
    `http://x.com/Z0LimitTV/status/${postId}`, `https://x.com@evil.example/Z0LimitTV/status/${postId}`,
    `https://x.com:1234/Z0LimitTV/status/${postId}`, "https://x.com/Z0LimitTV"
  ]) assert.equal(parseTvPostLink(url), null);
});

test("l’ajout utilise oEmbed à l’adresse officielle et garde le texte brut", async () => {
  const result = await loadTvEmbed(parseTvPostLink(postUrl), async (url, options) => {
    assert.equal(url.origin, "https://publish.x.com");
    assert.equal(url.pathname, "/oembed");
    assert.equal(url.searchParams.get("url"), postUrl);
    assert.equal(options.redirect, "error");
    return Response.json(validEmbed);
  });
  assert.equal(result.tweet_id, postId);
  assert.equal(result.excerpt, "Une vraie forme & deux lignes\nDeuxième <b>");
  assert.equal(result.author_name, "Zero Limit TV");
  assert.ok(Date.parse(result.published_at));
});

test("une publication X vérifiée sans texte reste intégrable", async () => {
  const result = await loadTvEmbed(parseTvPostLink(postUrl), () => Response.json({
    ...validEmbed,
    author_url: "https://x.com/Z0LimitTV",
    url: postUrl,
    html: `<blockquote class="twitter-tweet"><a href="${postUrl}">Voir sur X</a></blockquote>`,
  }));
  assert.equal(result.tweet_id, postId);
  assert.equal(result.excerpt, "");
});

test("un post d’un autre compte ou une limitation X ne devient pas une publication TV", async () => {
  await assert.rejects(() => loadTvEmbed(parseTvPostLink(postUrl), () =>
    Response.json({ ...validEmbed, author_url: "https://x.com/un-autre-compte" })), /Seules les publications/);
  await assert.rejects(() => loadTvEmbed(parseTvPostLink(postUrl), () =>
    Response.json({ ...validEmbed, url: "https://x.com/Z0LimitTV/status/123" })), /identifiant/);
  await assert.rejects(() => loadTvEmbed(parseTvPostLink(postUrl), () =>
    new Response(null, { status: 429 })), /X limite temporairement/);
});

test("les écritures TV restent réservées au serveur et la maintenance a sa propre clé", async () => {
  const sql = await readFile("supabase/migrations/20261129143850_zero_limit_tv_editorial.sql", "utf8");
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all .* from public, anon, authenticated/);
  const store = await readFile("lib/tv-store.js", "utf8");
  assert.match(store, /"tv_maintenance_mode"/);
  const route = await readFile("app/api/admin/tv/route.js", "utf8");
  for (const verb of ["GET", "POST", "PATCH", "DELETE"]) {
    assert.match(route, new RegExp(`function ${verb}\\([^)]*\\) \\{\\s*const guard = await requireAdminApiSession\\(\\)`));
  }
});

test("seul l’hôte TV exact a les routes TV", () => {
  const request = (host) => ({ headers: new Headers({ host }) });
  assert.equal(isTvHost(request("tv.zerolimit.agency")), true);
  assert.equal(isTvHost(request("tv.zerolimit.agency:443")), true);
  assert.equal(isTvHost(request("zerolimit.agency")), false);
  assert.equal(isTvHost(request("tv.zerolimit.agency.example")), false);
});
