import { beat } from "@/lib/status/store";
import { bearerMatches } from "@/lib/status/secret";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Battement du bot Discord : POST avec « Authorization: Bearer STATUS_HEARTBEAT_SECRET » toutes les 1 à 5 min.
export async function POST(request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.STATUS_HEARTBEAT_SECRET)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  try {
    await beat("discord");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
