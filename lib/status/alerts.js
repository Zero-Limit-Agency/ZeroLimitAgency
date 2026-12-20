import "server-only";
import { sendZeroLimitEmail } from "@/lib/emails/zero-limit";
import { STATES } from "@/lib/status/checks";

// Alerte e-mail au fondateur quand un incident s'ouvre, s'aggrave ou se termine.
// Destinataire : STATUS_ALERT_EMAIL (défaut contact@zerolimit.agency). Expéditeur : ZERO_LIMIT_EMAIL_FROM.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export function alertMessage(a) {
  const label = STATES[a.state]?.label || a.state;
  const subject = a.kind === "resolved"
    ? `✅ Rétabli : ${a.name}`
    : a.kind === "escalated" ? `🔴 Panne : ${a.name}` : `${a.state === "outage" ? "🔴 Panne" : "🟠 Dégradé"} : ${a.name}`;
  const line = a.kind === "resolved" ? `${a.name} fonctionne de nouveau (${label}).` : `${a.name} est actuellement : ${label}.`;
  return { subject: `[Statut Zero Limit] ${subject}`, text: `${line}\nDétails : https://status.zerolimit.agency`, html: `<p>${esc(line)}</p><p><a href="https://status.zerolimit.agency">Voir la page de statut</a></p>` };
}
export async function sendAlerts(alerts) {
  const to = process.env.STATUS_ALERT_EMAIL || "contact@zerolimit.agency";
  const from = process.env.ZERO_LIMIT_EMAIL_FROM;
  const results = [];
  for (const a of alerts) results.push(await sendZeroLimitEmail({ to, from, ...alertMessage(a) }).catch(() => ({ ok: false })));
  return results.filter((r) => r?.ok).length;
}
