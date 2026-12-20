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
