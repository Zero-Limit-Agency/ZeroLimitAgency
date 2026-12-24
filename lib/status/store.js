import "server-only";
import { HEARTBEAT_STOPPED_AT } from "@/lib/status/checks";
import { supabaseServerRequest } from "@/lib/supabase/server";

// Persistance de l'historique de statut. Rôle service uniquement (tables sans accès anon/authenticated).
const server = { useServiceRole: true };
const must = (r, what) => { if (!r.ok) throw new Error(`status store: ${what} (${r.status})`); return r.data; };

export async function lastStates() {
  const rows = must(await supabaseServerRequest(
    "/rest/v1/status_checks?select=component,state,checked_at&checked_at=gte." + encodeURIComponent(new Date(Date.now() - 60 * 60_000).toISOString()) + "&order=checked_at.desc&limit=200", server), "last states");
  const prev = {};
  for (const r of rows || []) if (!(r.component in prev)) prev[r.component] = r.state;
  return prev;
}
export async function openIncidents() {
  return must(await supabaseServerRequest("/rest/v1/status_incidents?select=id,component,state&resolved_at=is.null", server), "open incidents") || [];
}
export async function recentIncidents(limit = 20) {
  return must(await supabaseServerRequest(
    `/rest/v1/status_incidents?select=id,component,state,started_at,resolved_at&started_at=gte.${encodeURIComponent(new Date(Date.now() - 90 * 86400_000).toISOString())}&order=started_at.desc&limit=${limit}`, server), "incidents") || [];
}
export async function recentBadChecks(limit = 1000) {
  return must(await supabaseServerRequest(
    `/rest/v1/status_checks?select=component,state,ms,checked_at&state=in.(degraded,outage)&checked_at=gte.${encodeURIComponent(new Date(Date.now() - 90 * 86400_000).toISOString())}&order=checked_at.desc&limit=${limit}`, server), "bad checks") || [];
}
export async function daily(days = 90) {
  return must(await supabaseServerRequest("/rest/v1/rpc/status_daily", { ...server, method: "POST", body: { p_days: days } }), "daily") || [];
}
export async function applyPlan(plan) {
  if (plan.checks.length) must(await supabaseServerRequest("/rest/v1/status_checks", { ...server, method: "POST", body: plan.checks, headers: { Prefer: "return=minimal" } }), "insert checks");
  if (plan.openIncidents.length) must(await supabaseServerRequest("/rest/v1/status_incidents", { ...server, method: "POST", body: plan.openIncidents, headers: { Prefer: "return=minimal" } }), "open incidents");
  for (const e of plan.escalate) must(await supabaseServerRequest(`/rest/v1/status_incidents?id=eq.${Number(e.id)}`, { ...server, method: "PATCH", body: { state: e.state }, headers: { Prefer: "return=minimal" } }), "escalate");
  for (const r of plan.resolve) must(await supabaseServerRequest(`/rest/v1/status_incidents?id=eq.${Number(r.id)}`, { ...server, method: "PATCH", body: { resolved_at: new Date().toISOString() }, headers: { Prefer: "return=minimal" } }), "resolve");
}
export async function prune(days = 95) {
  must(await supabaseServerRequest(`/rest/v1/status_checks?checked_at=lt.${encodeURIComponent(new Date(Date.now() - days * 86400_000).toISOString())}`, { ...server, method: "DELETE", headers: { Prefer: "return=minimal" } }), "prune");
}
export async function discordLastSeen() {
  const rows = must(await supabaseServerRequest("/rest/v1/status_heartbeats?select=last_seen&component=eq.discord&limit=1", server), "heartbeat");
  return rows?.[0]?.last_seen || null;
}
export async function beat(component, { stopped = false } = {}) {
  must(await supabaseServerRequest("/rest/v1/status_heartbeats?on_conflict=component", {
    ...server, method: "POST", body: { component, last_seen: stopped ? HEARTBEAT_STOPPED_AT : new Date().toISOString() },
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" }
  }), "beat");
}
