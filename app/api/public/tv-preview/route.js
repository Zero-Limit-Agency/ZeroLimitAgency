import { isTvPreviewEnabled } from "@/lib/tv-host";
import { renderTvFeed } from "@/lib/tv-feed";

export const dynamic = "force-dynamic";

export function GET() {
  if (!isTvPreviewEnabled()) return new Response(null, { status: 404 });
  return renderTvFeed();
}
