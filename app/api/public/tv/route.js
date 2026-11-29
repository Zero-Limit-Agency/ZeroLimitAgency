import { isTvHost } from "@/lib/tv-host";
import { getTvMaintenance, listTvPosts, publicTvPosts } from "@/lib/tv-store";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

export async function GET(request) {
  if (!isTvHost(request)) return new Response(null, { status: 404, headers });
  try {
    if (await getTvMaintenance()) return Response.json({ maintenance: true }, { status: 503, headers });
    return Response.json({ maintenance: false, posts: publicTvPosts(await listTvPosts()) }, { headers });
  } catch (error) {
    console.error("[public-tv] read failed", error.message);
    return Response.json({ unavailable: true }, { status: 503, headers });
  }
}
