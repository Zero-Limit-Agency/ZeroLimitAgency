import { maintenanceHtml } from "@/lib/maintenance-html";
import { getMaintenanceModeState } from "@/lib/maintenance";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { RETRY_AFTER_SECONDS } from "@/lib/site-gate";

export const dynamic = "force-dynamic";
// Même page que celle servie par le middleware ; toujours en 503 (jamais indexée comme page normale).
export async function GET() {
  let settings;
  try { settings = await getMaintenanceModeState(createSupabaseAdminClient()); } catch { settings = undefined; }
  return new Response(maintenanceHtml(settings), {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": String(RETRY_AFTER_SECONDS), "Cache-Control": "private, no-store" }
  });
}
