import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

import { collectStatus, createStatusCache, isStatusHost, overall, timed, SLOW_MS, STATUS_HOST } from "../../lib/status/checks.js";

const ok = (v) => async () => v;
const fail = async () => { throw new Error("boom"); };
const healthy = { siteMaintenance: ok(false), tvMaintenance: ok(false), tvPosts: ok([]), authHealth: ok(true) };
const byId = (r) => Object.fromEntries(r.components.map((c) => [c.id, c]));

test("all probes healthy: every live service operational, AI shown as upcoming, overall operational", async () => {
  const r = await collectStatus(healthy);
  const c = byId(r);
  for (const id of ["site", "tv", "id", "data"]) assert.equal(c[id].state, "operational", id);
  assert.equal(c.ai.state, "upcoming");
  assert.equal(r.overall.state, "operational");
  assert.match(r.overall.message, /opérationnels/);
});

test("site and TV maintenance flags are reported as maintenance, not outage", async () => {
  const r = await collectStatus({ ...healthy, siteMaintenance: ok(true), tvMaintenance: ok(true) });
  const c = byId(r);
  assert.equal(c.site.state, "maintenance");
  assert.equal(c.tv.state, "maintenance");
  assert.equal(c.data.state, "operational", "la base répond même si le site est en maintenance");
  assert.equal(r.overall.state, "maintenance");
});

test("failing probes become outages and the worst state wins", async () => {
  const r = await collectStatus({ ...healthy, tvPosts: fail, authHealth: ok(false) });
  const c = byId(r);
  assert.equal(c.tv.state, "outage");
  assert.equal(c.id.state, "outage");
  assert.equal(r.overall.state, "outage");
  const down = await collectStatus({ ...healthy, siteMaintenance: fail });
  assert.equal(byId(down).data.state, "outage");
  assert.equal(byId(down).site.state, "degraded");
});

test("slow answers are degraded; timeouts never throw", async () => {
  let t = 0;
  const now = () => t;
  const slow = async () => { t += SLOW_MS + 1; return false; };
  const r = await collectStatus({ ...healthy, siteMaintenance: slow }, { now });
  assert.equal(byId(r).site.state, "degraded");
  const res = await timed(() => new Promise(() => {}), { timeoutMs: 20 });
  assert.deepEqual([res.ok, res.error], [false, "timeout"]);
});

test("output exposes only states, labels and latencies (no errors, keys or raw data)", async () => {
  const r = await collectStatus({ ...healthy, tvPosts: async () => [{ secret: "x" }] });
  const json = JSON.stringify(r);
  assert.doesNotMatch(json, /secret|boom|apikey|Bearer/);
  for (const c of r.components) assert.deepEqual(Object.keys(c).sort(), ["description", "host", "id", "label", "ms", "name", "state"]);
});

test("upcoming services never drive the overall state", () => {
  assert.equal(overall([{ state: "upcoming" }, { state: "operational" }]).state, "operational");
});

test("cache runs probes once per window and shares concurrent calls", async () => {
  let calls = 0, t = 0;
  const get = createStatusCache(async () => ++calls, { ttlMs: 1000, now: () => t });
  await Promise.all([get(), get(), get()]);
  assert.equal(calls, 1);
  t = 500; await get(); assert.equal(calls, 1);
  t = 1500; await get(); assert.equal(calls, 2);
});

test("status host detection is exact", () => {
  const req = (host) => ({ headers: new Headers({ host }) });
  assert.equal(isStatusHost(req(STATUS_HOST)), true);
  assert.equal(isStatusHost(req("STATUS.zerolimit.agency:443")), true);
  for (const h of ["zerolimit.agency", "tv.zerolimit.agency", "status.zerolimit.agency.evil.com", "evilstatus.zerolimit.agency"]) {
    assert.equal(isStatusHost(req(h)), false, h);
  }
});

test("middleware: status host is read-only, bypasses maintenance, and the internal route is hidden from other hosts", () => {
  const src = readFileSync(new URL("../../middleware.js", import.meta.url), "utf8");
  const statusAt = src.indexOf("if (isStatusHost(request))");
  assert.ok(statusAt > 0 && statusAt < src.indexOf("decideGate("), "la page de statut est traitée avant la porte de maintenance");
  assert.match(src, /path === "\/status-page" \|\| path\.startsWith\("\/status-page\/"\)\) return new NextResponse\(null, \{ status: 404 \}\)/);
  assert.match(src.slice(statusAt, statusAt + 400), /status: 405/);
});

import { planRecord, dailyBars, discordState, HEARTBEAT_STALE_MS, HEARTBEAT_STOPPED_AT } from "../../lib/status/checks.js";
import { bearerMatches } from "../../lib/status/secret.js";

const comp = (id, state, ms = 100) => ({ id, name: id.toUpperCase(), state, ms });

test("Discord bot: no heartbeat = paused (never counted in the overall state), fresh = operational, stale = outage", async () => {
  const t = Date.parse("2026-12-20T12:00:00Z");
  assert.equal(discordState(null, t), "paused");
  assert.equal(discordState(new Date(t - 60_000).toISOString(), t), "operational");
  assert.equal(discordState(new Date(t - HEARTBEAT_STALE_MS - 1).toISOString(), t), "outage");
  const r = await collectStatus(healthy);
  assert.equal(byId(r).discord.state, "paused");
  assert.equal(r.overall.state, "operational");
});

test("incidents open only after two consecutive bad checks, then escalate and resolve with alerts", () => {
  const first = planRecord({ components: [comp("tv", "outage")], previous: { tv: "operational" }, open: [] });
  assert.equal(first.openIncidents.length, 0, "une seule mauvaise mesure ne suffit pas");
  assert.equal(first.checks.length, 1);
  const second = planRecord({ components: [comp("tv", "degraded")], previous: { tv: "outage" }, open: [] });
  assert.deepEqual(second.openIncidents, [{ component: "tv", state: "outage" }]);
  assert.equal(second.alerts[0].kind, "opened");
  const esc = planRecord({ components: [comp("tv", "outage")], previous: { tv: "degraded" }, open: [{ id: 7, component: "tv", state: "degraded" }] });
  assert.deepEqual(esc.escalate, [{ id: 7, state: "outage" }]);
  const ok2 = planRecord({ components: [comp("tv", "operational")], previous: { tv: "outage" }, open: [{ id: 7, component: "tv", state: "outage" }] });
  assert.deepEqual(ok2.resolve, [{ id: 7 }]);
  assert.equal(ok2.alerts[0].kind, "resolved");
  const maint = planRecord({ components: [comp("site", "maintenance"), comp("ai", "upcoming", null)], previous: { site: "maintenance" }, open: [] });
  assert.deepEqual([maint.openIncidents.length, maint.checks.length], [0, 1], "maintenance n'est pas un incident ; AI n'est pas enregistré");
});

test("daily bars: 90 days, worst state per day, no-data days, uptime ignores maintenance", () => {
  const now = () => Date.parse("2026-12-20T10:00:00Z");
  const rows = [
    { component: "tv", day: "2026-12-20", total: 100, outage: 0, degraded: 0, maintenance: 0 },
    { component: "tv", day: "2026-12-19", total: 100, outage: 10, degraded: 5, maintenance: 0 },
    { component: "tv", day: "2026-12-18", total: 100, outage: 0, degraded: 0, maintenance: 50 },
    { component: "site", day: "2026-12-20", total: 1, outage: 1, degraded: 0, maintenance: 0 }
  ];
  const { bars, uptime } = dailyBars(rows, "tv", { now });
  assert.equal(bars.length, 90);
  assert.equal(bars.at(-1).day, "2026-12-20");
  assert.deepEqual(bars.slice(-3).map((b) => b.state), ["maintenance", "outage", "operational"]);
  assert.equal(bars[0].state, "nodata");
  assert.equal(uptime, 96.67);
  assert.equal(dailyBars([], "tv", { now }).uptime, null);
});

test("secret routes: bearer check is exact and refuses short or missing secrets", () => {
  const s = "x".repeat(40);
  assert.equal(bearerMatches(`Bearer ${s}`, s), true);
  assert.equal(bearerMatches(`Bearer ${s}y`, s), false);
  assert.equal(bearerMatches(s, s), false);
  assert.equal(bearerMatches("Bearer short", "short"), false);
  assert.equal(bearerMatches(undefined, s), false);
  assert.equal(bearerMatches("Bearer anything", undefined), false);
});

test("migration: status tables are service-role only with RLS", () => {
  const sql = readFileSync(new URL("../../supabase/migrations/20261220140000_status_history.sql", import.meta.url), "utf8");
  for (const t of ["status_checks", "status_incidents", "status_heartbeats"]) assert.match(sql, new RegExp(`alter table public\\.${t} enable row level security`));
  assert.match(sql, /revoke all on public\.status_checks, public\.status_incidents, public\.status_heartbeats from public, anon, authenticated/);
  assert.match(sql, /revoke all on function public\.status_daily\(integer\) from public, anon, authenticated/);
  assert.doesNotMatch(sql, /create policy/i);
});

test("paused services (Discord bot without heartbeat) are not recorded, so they never show fake 100 % uptime", () => {
  const p = planRecord({ components: [comp("discord", "paused", null), comp("tv", "operational")], previous: {}, open: [] });
  assert.deepEqual(p.checks.map((c) => c.component), ["tv"]);
});

test("a cleanly stopped Discord bot shows as paused, not as an outage; the heartbeat route accepts only a tiny JSON body", async () => {
  const t = Date.parse("2026-12-20T12:00:00Z");
  assert.equal(discordState(HEARTBEAT_STOPPED_AT, t), "paused");
  const { readFile } = await import("node:fs/promises");
  const route = await readFile(new URL("../../app/api/status/heartbeat/route.js", import.meta.url), "utf8");
  assert.match(route, /bearerMatches\(/);
  assert.match(route, /text\.length > 200/);
  assert.match(route, /state === "stopping"/);
});

test("the status page can be discovered: sitemap declared and served, followed links, footer link on the main site", async () => {
  const { readFile } = await import("node:fs/promises");
  const read = (f) => readFile(new URL("../../" + f, import.meta.url), "utf8");
  const mw = await read("middleware.js");
  assert.match(mw, /Sitemap: https:\/\/status\.zerolimit\.agency\/sitemap\.xml/);
  assert.match(mw, /<loc>https:\/\/status\.zerolimit\.agency\/<\/loc>/);
  assert.match(await read("app/status-page/page.js"), /index: true, follow: true/);
  assert.match(await read("components/site/chrome.jsx"), /href="https:\/\/status\.zerolimit\.agency"/);
});

import { briefEvents, COMPONENTS } from "../../lib/status/checks.js";
import { causeOf, explain, explainIncident } from "../../lib/status/reasons.js";

const bad = (component, checked_at, state = "degraded", ms = state === "degraded" ? 2548 : null) => ({ component, checked_at, state, ms });
const AT = "2026-12-24T00:25:03.947Z";

test("every live service has a ready explanation for each kind of problem (a new service without one fails here)", () => {
  const fallback = explain("unknown", "outage").text;
  for (const c of COMPONENTS.filter((x) => x.id !== "ai")) {
    for (const state of ["degraded", "outage"]) {
      const e = explain(causeOf(c.id, state, new Set([c.id])), state);
      assert.ok(e.label && e.text.length > 30, `${c.id}/${state}`);
      assert.notEqual(e.text, fallback, `${c.id}/${state}`);
    }
  }
  assert.ok(explain("toString", "degraded").text, "cause inconnue : réponse générique, jamais d'erreur");
});

test("the cause is deduced from the services failing in the same check", () => {
  const cause = (rows) => briefEvents(rows.map(([c, s]) => bad(c, AT, s)), []).map((e) => [e.cause, e.state, e.names.length]);
  assert.deepEqual(cause([["tv"], ["data"]]), [["database", "degraded", 2]]);
  assert.deepEqual(cause([["tv"], ["data"], ["id"]]), [["hosting", "degraded", 3]]);
  assert.deepEqual(cause([["site", "degraded"], ["data", "outage"], ["tv", "outage"]]), [["database", "outage", 3]]);
  assert.deepEqual(cause([["tv"]]), [["tv", "degraded", 1]]);
  assert.deepEqual(cause([["id", "outage"]]), [["id", "outage", 1]]);
  assert.deepEqual(cause([["discord", "outage"]]), [["discord", "outage", 1]]);
  assert.deepEqual(cause([["discord", "outage"], ["data"]]).map((e) => e[0]).sort(), ["database", "discord"], "bot muet et base lente : deux causes distinctes");
  assert.deepEqual(cause([["discord", "degraded"], ["data", "outage"]]), [["database", "outage", 2]], "état du bot illisible parce que la base ne répond pas");
});

test("an isolated slow check is explained even without an incident, services with the same cause grouped", () => {
  const [e, ...rest] = briefEvents([bad("data", AT), bad("tv", AT, "degraded", 2541)], []);
  assert.equal(rest.length, 0);
  assert.deepEqual([e.at, e.state, e.ms, e.names, e.label], [AT, "degraded", 2548, ["Zero Limit TV", "Données et API"], "ralentissement"]);
  assert.match(e.text, /base de données/);
  assert.deepEqual(briefEvents([], []), []);
});

test("checks already covered by an incident are not listed twice; other services and dates still are", () => {
  const incident = { component: "tv", started_at: "2026-12-22T10:05:02Z", resolved_at: "2026-12-22T10:15:02Z" };
  const rows = [
    bad("tv", "2026-12-23T08:00:01Z"),
    bad("tv", "2026-12-22T10:10:01Z", "outage"),
    bad("tv", "2026-12-22T10:05:01Z", "outage"),
    bad("data", "2026-12-22T10:05:01Z"),
    bad("tv", "2026-12-22T10:00:01Z", "outage")
  ];
  assert.deepEqual(briefEvents(rows, [incident]).map((e) => [e.at, e.names.join()]), [
    ["2026-12-23T08:00:01Z", "Zero Limit TV"],
    ["2026-12-22T10:05:01Z", "Données et API"]
  ]);
  const open = { component: "tv", started_at: "2026-12-22T10:05:02Z", resolved_at: null };
  assert.deepEqual(briefEvents(rows.filter((r) => r.component === "tv"), [open]), [], "incident en cours : tout est couvert");
});

test("brief events: most recent first and bounded", () => {
  const rows = Array.from({ length: 30 }, (_, i) => bad("tv", new Date(Date.UTC(2026, 11, 1 + (i % 20), i)).toISOString()));
  const events = briefEvents(rows, []);
  assert.equal(events.length, 20);
  assert.deepEqual(events.map((e) => e.at), events.map((e) => e.at).sort().reverse());
});

test("incidents carry the same ready explanations, from the check that opened them", () => {
  const incident = { component: "tv", state: "outage", started_at: "2026-12-22T10:05:02Z" };
  const shared = [bad("tv", "2026-12-22T10:05:01Z", "outage"), bad("data", "2026-12-22T10:05:01Z", "outage")];
  assert.equal(explainIncident(incident, shared).text, explain("database", "outage").text);
  assert.equal(explainIncident(incident, []).text, explain("tv", "outage").text, "mesures purgées : explication du service seul");
  assert.equal(explainIncident(incident, [bad("data", "2026-12-22T14:00:00Z")]).text, explain("tv", "outage").text);
});
