import { NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/auth/api-guards";
import { PREVIEW_COOKIE, tokenUserId, verifyPreviewToken } from "@/lib/preview-cookie";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getMaintenanceModeState } from "@/lib/maintenance";

export const runtime = "nodejs";

// Appelée par le middleware (même origine, mêmes cookies) pour confirmer qu'une prévisualisation signée est toujours
// portée par une session valide d'un administrateur actuel. Déconnexion ou retrait des droits => 403.
export async function GET(request) {
  const noStore = { "Cache-Control": "private, no-store" };
  const guard = await requireAdminApiSession();
  if (!guard.ok) return new NextResponse(null, { status: 403, headers: noStore });
  const token = request.cookies.get(PREVIEW_COOKIE)?.value;
  let epoch = 0;
  try { epoch = (await getMaintenanceModeState(createSupabaseAdminClient())).previewEpoch; } catch { return new NextResponse(null, { status: 503, headers: noStore }); }
  const ok = (await verifyPreviewToken(token, process.env.PREVIEW_COOKIE_SECRET, epoch)) && tokenUserId(token) === guard.session.user.id;
  return new NextResponse(null, { status: ok ? 204 : 403, headers: noStore });
}
