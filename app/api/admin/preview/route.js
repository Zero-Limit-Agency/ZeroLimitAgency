import { NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/auth/api-guards";
import { recordAuditEvent } from "@/lib/security/audit-log";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getMaintenanceModeState, normalizeMaintenanceSettings } from "@/lib/maintenance";
import { createPreviewToken, PREVIEW_COOKIE, PREVIEW_TTL_SECONDS } from "@/lib/preview-cookie";

// Prévisualisation volontaire du site public pendant la maintenance. Réservée au propriétaire de la plateforme
// (même garde que le reste de l'administration) ; n'a aucun effet sur l'état de maintenance lui-même.
export async function POST(request) {
  const guard = await requireAdminApiSession();
  if (!guard.ok) return guard.response;
  const body = await request.json().catch(() => ({}));
  const options = { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/" };
  let response;
  let epoch = 0;
  if (body?.action === "start" || body?.action === "revoke") {
    try {
      const adminClient = createSupabaseAdminClient();
      const current = await getMaintenanceModeState(adminClient);
      epoch = current.previewEpoch;
      if (body.action === "revoke") {
        epoch += 1;
        const saved = await adminClient.globalMaintenanceSettings.upsert({ settings: normalizeMaintenanceSettings({ ...current, previewEpoch: epoch }), updated_by: guard.session.user.id });
        if (!saved.ok) return NextResponse.json({ success: false, error: "Révocation impossible." }, { status: 500 });
      }
    } catch {
      return NextResponse.json({ success: false, error: "État de maintenance indisponible." }, { status: 503 });
    }
  }
  if (body?.action === "revoke") {
    response = NextResponse.json({ success: true, revoked: true });
    response.cookies.set(PREVIEW_COOKIE, "", { ...options, maxAge: 0 });
  } else if (body?.action === "stop") {
    response = NextResponse.json({ success: true, active: false });
    response.cookies.set(PREVIEW_COOKIE, "", { ...options, maxAge: 0 });
  } else if (body?.action === "start") {
    try {
      const token = await createPreviewToken(guard.session.user.id, process.env.PREVIEW_COOKIE_SECRET, epoch);
      response = NextResponse.json({ success: true, active: true });
      response.cookies.set(PREVIEW_COOKIE, token, { ...options, maxAge: PREVIEW_TTL_SECONDS });
    } catch {
      return NextResponse.json({ success: false, error: "Prévisualisation non configurée (PREVIEW_COOKIE_SECRET)." }, { status: 503 });
    }
  } else {
    return NextResponse.json({ success: false, error: "Action inconnue." }, { status: 400 });
  }
  await recordAuditEvent({
    actorUserId: guard.session.user.id,
    actorRole: "admin",
    action: `admin.site_preview.${body.action}`,
    resourceType: "site_preview",
    resourceId: "global"
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
