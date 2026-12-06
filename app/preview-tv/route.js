import { isTvPreviewEnabled } from "@/lib/tv-host";
import { renderTvRelease } from "@/lib/tv-release";

export const dynamic = "force-dynamic";

export function GET(request) {
  if (!isTvPreviewEnabled()) return new Response(null, { status: 404 });
  const { searchParams } = new URL(request.url);
  return renderTvRelease({
    preview: true,
    maintenancePreview: searchParams.get("maintenance") === "1",
    videoPreview: searchParams.get("video") === "1",
  });
}
