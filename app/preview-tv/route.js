import { isTvPreviewEnabled } from "@/lib/tv-host";
import { renderTvRelease } from "@/lib/tv-release";

export const dynamic = "force-dynamic";

export function GET(request) {
  if (!isTvPreviewEnabled()) return new Response(null, { status: 404 });
  return renderTvRelease({ preview: true, maintenancePreview: new URL(request.url).searchParams.get("maintenance") === "1" });
}
