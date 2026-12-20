import { freshStatus } from "@/lib/status/probes";
import { planRecord } from "@/lib/status/checks";
import { applyPlan, lastStates, openIncidents, prune } from "@/lib/status/store";
import { sendAlerts } from "@/lib/status/alerts";
import { bearerMatches } from "@/lib/status/secret";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Enregistre une vérification (appelée toutes les 5 min par pg_cron, voir supabase/migrations/20261220150000_status_cron.sql).
// Authentifiée par STATUS_CRON_SECRET ; ne renvoie qu'un résumé sans donnée sensible.
export async function POST(request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.STATUS_CRON_SECRET)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  try {
    const [status, previous, open] = await Promise.all([freshStatus(), lastStates(), openIncidents()]);
    const plan = planRecord({ components: status.components, previous, open });
    await applyPlan(plan);
    const sent = plan.alerts.length ? await sendAlerts(plan.alerts) : 0;
    if (new Date().getUTCMinutes() < 5) await prune().catch(() => {});
    return Response.json({ ok: true, overall: status.overall.state, recorded: plan.checks.length, opened: plan.openIncidents.length, resolved: plan.resolve.length, alerts: sent });
  } catch (error) {
    console.error("[status/record] failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ ok: false }, { status: 500 });
  }
}
