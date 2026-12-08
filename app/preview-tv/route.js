import { isTvPreviewEnabled } from "@/lib/tv-host";
import { tvNotFound } from "@/lib/tv-not-found";
import { renderTvRelease } from "@/lib/tv-release";

export const dynamic = "force-dynamic";

export function GET(request) {
  if (!isTvPreviewEnabled()) return new Response(null, { status: 404 });
  const { searchParams } = new URL(request.url);
  if (searchParams.get("not-found") === "1") return tvNotFound({ home: "/preview-tv" });
  return renderTvRelease({ preview: true, maintenancePreview: searchParams.get("maintenance") === "1" });
}
