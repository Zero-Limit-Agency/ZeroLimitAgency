import { NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/auth/api-guards";
import { recordAuditEvent } from "@/lib/security/audit-log";
import { createPreviewToken, PREVIEW_COOKIE, PREVIEW_TTL_SECONDS } from "@/lib/preview-cookie";

// Prévisualisation volontaire du site public pendant la maintenance. Réservée au propriétaire de la plateforme
// (même garde que le reste de l'administration) ; n'a aucun effet sur l'état de maintenance lui-même.
export async function POST(request) {
  const guard = await requireAdminApiSession();
  if (!guard.ok) return guard.response;
  const body = await request.json().catch(() => ({}));
  const options = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" };
  let response;
  if (body?.action === "stop") {
    response = NextResponse.json({ success: true, active: false });
    response.cookies.set(PREVIEW_COOKIE, "", { ...options, maxAge: 0 });
  } else if (body?.action === "start") {
    try {
      const token = await createPreviewToken(guard.session.user.id, process.env.PREVIEW_COOKIE_SECRET);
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
    action: body.action === "start" ? "admin.site_preview.start" : "admin.site_preview.stop",
    resourceType: "site_preview",
    resourceId: "global"
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
