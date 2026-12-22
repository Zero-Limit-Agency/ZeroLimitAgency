import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { BOT_HOST, BOT_PATHS, botRobots, botSitemap, isBotHost, routeBotPath } from "../../lib/bot-host.js";

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const PAGES = ["page.js", "terms/page.js", "privacy/page.js", "support/page.js", "mentions-legales/page.js"];

test("bot host detection is exact", () => {
  const req = (host) => ({ headers: new Headers({ host }) });
  assert.equal(isBotHost(req(BOT_HOST)), true);
  assert.equal(isBotHost(req("BOT.zerolimit.agency:443")), true);
  for (const h of ["zerolimit.agency", "tv.zerolimit.agency", "bot.zerolimit.agency.evil.com", "evilbot.zerolimit.agency"]) assert.equal(isBotHost(req(h)), false, h);
});

test("bot host serves only its public pages", () => {
  assert.deepEqual(routeBotPath("/"), { type: "rewrite", path: "/discord" });
  assert.deepEqual(routeBotPath("/privacy"), { type: "rewrite", path: "/discord/privacy" });
  assert.deepEqual(routeBotPath("/discord"), { type: "redirect", path: "/" });
  assert.deepEqual(routeBotPath("/discord/terms"), { type: "redirect", path: "/terms" });
  for (const p of ["/_next/static/x.js", "/assets/logo.jpg", "/favicon.svg", "/tv-site/brand/onest-latin.woff2"]) assert.equal(routeBotPath(p).type, "next", p);
  for (const p of ["/admin", "/owner", "/api/admin/x", "/connexion", "/espace", "/discord/evil", "/discord//evil.com", "/tv-seo/p/1", "/status-page", "/produits"]) assert.equal(routeBotPath(p).type, "notFound", p);
});

test("bot robots and sitemap follow indexability", () => {
  for (const p of BOT_PATHS) assert.ok(botSitemap(true).includes(`<loc>https://${BOT_HOST}${p}</loc>`), p);
  assert.doesNotMatch(botSitemap(false), /<loc>/);
  assert.match(botRobots(false), /Disallow: \//);
});

test("middleware: bot host is read-only and handled before the maintenance gate", () => {
  const src = read("middleware.js");
  const at = src.indexOf("if (isBotHost(request))");
  assert.ok(at > 0 && at < src.indexOf("decideGate({"));
  assert.match(src.slice(at, at + 300), /status: 405/);
});

test("bot pages: legal documents linked, no invite button, no audit leftovers", () => {
  const chrome = read("components/bot/chrome.jsx");
  for (const p of ["terms", "privacy", "support", "mentions-legales"]) assert.ok(chrome.includes(`/discord/${p}`), p);
  for (const p of PAGES) {
    const src = read(`app/discord/${p}`);
    assert.doesNotMatch(src, /Zero Limit Agency|Inviter le bot|discord\.com\/(api\/)?oauth2|audit/i, p);
  }
});
