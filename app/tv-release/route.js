import { renderTvRelease } from "@/lib/tv-release";

export const dynamic = "force-dynamic";

export function GET() {
  return renderTvRelease();
}
