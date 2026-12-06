import "server-only";
import { getTvMaintenance, listTvPosts, publicTvPosts } from "@/lib/tv-store";

const headers = { "Cache-Control": "no-store" };

export async function renderTvFeed() {
  try {
    if (await getTvMaintenance()) return Response.json({ maintenance: true }, { status: 503, headers });
    return Response.json({ maintenance: false, posts: publicTvPosts(await listTvPosts()) }, { headers });
  } catch (error) {
    console.error("[public-tv] read failed", error.message);
    return Response.json({ unavailable: true }, { status: 503, headers });
  }
}
