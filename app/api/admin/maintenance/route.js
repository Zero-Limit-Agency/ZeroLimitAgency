import { NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/auth/api-guards";
import { recordAuditEvent } from "@/lib/security/audit-log";
import { getMaintenanceModeState, normalizeMaintenanceSettings } from "@/lib/maintenance";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatSupabaseAdminError } from "@/lib/supabase/errors";

export async function PATCH(request) {
  const guard = await requireAdminApiSession();

  if (!guard.ok) {
    return guard.response;
  }

  try {
    const payload = await request.json();
    const adminClient = createSupabaseAdminClient();
    // L'époque de prévisualisation n'est jamais modifiable depuis ce formulaire (elle ne bouge que par révocation explicite).
    const current = await getMaintenanceModeState(adminClient);
    const settings = normalizeMaintenanceSettings({ ...payload, previewEpoch: current.previewEpoch });
    const result = await adminClient.globalMaintenanceSettings.upsert({
      settings,
      updated_by: guard.session.user.id
    });

    if (!result.ok) {
      const errorMessage = formatSupabaseAdminError(
        result.data,
        "Impossible d'enregistrer le mode maintenance."
      );

      return NextResponse.json(
        {
          success: false,
          error: errorMessage
        },
        { status: result.status || 500 }
      );
    }

    await recordAuditEvent({
      actorUserId: guard.session.user.id,
      actorRole: "admin",
      action: "admin.maintenance.update",
      resourceType: "global_maintenance_settings",
      resourceId: "global"
    });

    return NextResponse.json({
      success: true,
      message: settings.enabled
        ? "Le mode maintenance est active."
        : "Le mode maintenance est desactive.",
      settings
    });
  } catch (error) {
    console.error("[admin-maintenance] failed", error instanceof Error ? error.message : "unknown");

    return NextResponse.json(
      {
        success: false,
        error: "Impossible d'enregistrer le mode maintenance."
      },
      { status: 500 }
    );
  }
}
