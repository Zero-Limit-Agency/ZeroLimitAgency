import { currentStatus } from "@/lib/status/probes";
import { statusHistory } from "@/lib/status/history";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Résumé public du statut (status.zerolimit.agency). Aucune donnée privée.
export async function GET() {
  const [body, history] = await Promise.all([currentStatus(), statusHistory()]);
  return Response.json({ ...body, history }, { headers: { "Cache-Control": "no-store" } });
}
