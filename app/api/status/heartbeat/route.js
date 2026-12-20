import { beat } from "@/lib/status/store";
import { bearerMatches } from "@/lib/status/secret";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Battement du bot Discord : POST avec « Authorization: Bearer STATUS_HEARTBEAT_SECRET » toutes les 2 min.
// Corps optionnel { "state": "stopping" } à l'arrêt propre du bot : la ligne passe « En pause » au lieu de « Panne ».
export async function POST(request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.STATUS_HEARTBEAT_SECRET)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  let stopped = false;
  try {
    const text = await request.text();
    if (text.length > 200) return Response.json({ ok: false }, { status: 413 });
    stopped = text ? JSON.parse(text)?.state === "stopping" : false;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  try {
    await beat("discord", { stopped });
    return Response.json({ ok: true, state: stopped ? "paused" : "operational" });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
