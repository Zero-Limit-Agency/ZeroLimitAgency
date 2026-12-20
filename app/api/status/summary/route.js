import { currentStatus } from "@/lib/status/probes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Résumé public du statut (status.zerolimit.agency). Aucune donnée privée.
export async function GET() {
  const body = await currentStatus();
  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
