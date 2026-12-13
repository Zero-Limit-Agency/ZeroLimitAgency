import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { isPublic, parseArticle, validateArticle, toc } from "../../lib/content/parse.js";

const listDir = (root) => ["fr", "en"].flatMap((l) => {
  const walk = (d) => { try { return readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith(".md") && e.name !== "README.md" ? [`${d}/${e.name}`] : []); } catch { return []; } };
  return walk(`${root}/${l}`);
});
// Corpus RÉEL du dépôt public : uniquement des articles publiés et relus (les brouillons vivent dans le dépôt privé).
const realFiles = listDir("content/articles");
const real = realFiles.map((f) => ({ f, a: parseArticle(readFileSync(f, "utf8")) }));
// Fixtures synthétiques : cas de test.
const fixtures = listDir("tests/fixtures/content").map((f) => ({ f, a: parseArticle(readFileSync(f, "utf8")) }));
const articles = fixtures;

test("le dépôt public ne contient AUCUN brouillon ; tout article présent est valide, publié et relu", () => {
  for (const { f, a } of real) {
    assert.deepEqual(validateArticle(a), [], f);
    assert.equal(a.status, "published", `${f} : un brouillon ne doit jamais être stocké dans le dépôt public`);
    assert.ok(a.reviewer && a.verified && a.published, f);
  }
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
