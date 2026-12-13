import test from "node:test";
import assert from "node:assert/strict";
import { enrichTvRelease, tvPostPage, tvRobots, tvRss, tvSitemap, validId } from "../../lib/tv-seo.js";

const posts = [
  { id: "2000000000000000011", text: "Annonce <b>FNCS</b> & résultats", publishedAt: "2026-12-10T12:00:00Z" },
  { id: "pas-un-id", text: "ignoré" },
  { id: "2000000000000000012", text: "Seconde publication", publishedAt: "not-a-date" }
];
test("sitemap et RSS : seulement des identifiants valides, dates réelles, échappement XML", () => {
  const s = tvSitemap(posts), r = tvRss(posts);
  assert.match(s, /https:\/\/tv\.zerolimit\.agency\/p\/2000000000000000011/);
  assert.doesNotMatch(s + r, /pas-un-id/);
  assert.match(s, /<lastmod>2026-12-10T12:00:00\.000Z<\/lastmod>/);
  assert.doesNotMatch(r, /<pubDate>[^<]*Invalid/);
  assert.match(r, /&lt;b&gt;FNCS&lt;\/b&gt; &amp; résultats/);
  assert.doesNotMatch(r, /<b>/);
});
test("page de publication : texte, date, source X, canonical, JSON-LD, sans widget X ni script externe", () => {
  const h = tvPostPage(posts[0]);
  assert.match(h, /<link rel="canonical" href="https:\/\/tv\.zerolimit\.agency\/p\/2000000000000000011">/);
  assert.match(h, /https:\/\/x\.com\/Z0LimitTV\/status\/2000000000000000011/);
  assert.match(h, /"@type":"SocialMediaPosting"/);
  assert.doesNotMatch(h, /platform\.twitter\.com|widgets\.js/);
  assert.doesNotMatch(h, /<b>FNCS/);
  assert.match(tvPostPage(posts[0], undefined, { indexable: false }), /noindex, nofollow/);
});
test("injection dans le fil : même contenu pour tous (noscript + JSON-LD), structure existante intacte", () => {
  const base = "<html><head><title>x</title></head><body><main>fil</main></body></html>";
  const out = enrichTvRelease(base, posts);
  assert.match(out, /<noscript>[\s\S]*\/p\/2000000000000000011[\s\S]*<\/noscript>/);
  assert.match(out, /"@type":"CollectionPage"/);
  assert.ok(out.includes("<main>fil</main>"));
  assert.equal(enrichTvRelease(base, []).includes("<noscript>"), false, "sans publication, aucune liste vide");
});
test("robots TV : option A (recherche autorisée, entraînement refusé), chemins privés exclus, tout fermé hors production", () => {
  const r = tvRobots();
  for (const b of ["Googlebot", "OAI-SearchBot", "PerplexityBot"]) assert.match(r, new RegExp(`User-agent: ${b}\\nAllow: /\\nDisallow: /api/`));
  for (const b of ["GPTBot", "Google-Extended", "CCBot"]) assert.match(r, new RegExp(`User-agent: ${b}\\nDisallow: /\\n`));
  assert.match(r, /Sitemap: https:\/\/tv\.zerolimit\.agency\/sitemap\.xml/);
  assert.equal(tvRobots(undefined, { indexable: false }), "User-agent: *\nDisallow: /\n");
  assert.equal(validId("123"), false);
});
