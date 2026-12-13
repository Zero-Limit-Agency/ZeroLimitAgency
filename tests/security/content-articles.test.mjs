import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { isPublic, parseArticle, validateArticle, toc } from "../../lib/content/parse.js";

const files = ["fr", "en"].flatMap((l) => readdirSync(`content/articles/${l}`).map((f) => `content/articles/${l}/${f}`));
const articles = files.map((f) => ({ f, a: parseArticle(readFileSync(f, "utf8")) }));

test("the corpus parses, validates, and NOTHING is public before human validation", () => {
  assert.ok(articles.length >= 20);
  for (const { f, a } of articles) assert.deepEqual(validateArticle(a), [], f);
  assert.equal(articles.filter(({ a }) => isPublic(a)).length, 0, "aucun brouillon ne doit être public");
  assert.ok(articles.every(({ a }) => a.status === "draft" && a.aiAssisted));
});
test("slugs are unique per language and internal links resolve", () => {
  const keys = new Set(articles.map(({ a }) => a.lang + "/" + a.slug));
  assert.equal(keys.size, articles.length);
  for (const { f, a } of articles)
    for (const m of a.body.matchAll(/\]\((\/(?:ressources|en\/resources)\/([a-z0-9-]+))\)/g)) {
      const lang = m[1].startsWith("/en/") ? "en" : "fr";
      assert.ok(keys.has(lang + "/" + m[2]), `${f} : lien cassé ${m[1]}`);
    }
});
test("a published article must name its reviewer, a verification date and a publication date", () => {
  const base = { ...articles[0].a };
  const published = { ...base, status: "published", reviewer: "Relecteur Réel", verified: "2026-12-13", published: "2026-12-14" };
  assert.deepEqual(validateArticle(published), []);
  assert.equal(isPublic(published, "2026-12-14"), true);
  assert.equal(isPublic(published, "2026-12-13"), false, "pas avant sa date");
  assert.ok(validateArticle({ ...published, reviewer: "" }).some((e) => /relecteur/.test(e)));
  assert.ok(validateArticle({ ...published, verified: "" }).some((e) => /vérification/.test(e)));
  assert.equal(isPublic({ ...published, reviewer: "" }, "2030-01-01"), false);
  assert.equal(isPublic({ ...published, status: "review" }, "2030-01-01"), false);
});
test("toc ignores fenced code", () => {
  assert.deepEqual(toc("## A\n```\n## nope\n```\n## B é").map((t) => t.id), ["a", "b-e"]);
});
