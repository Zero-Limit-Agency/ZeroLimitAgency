import "server-only";

import { supabaseServerRequest } from "@/lib/supabase/server";

const maintenanceKey = "tv_maintenance_mode";
const settingsQuery = `/rest/v1/global_site_settings?key=eq.${maintenanceKey}&select=settings&limit=1`;
const table = "/rest/v1/zero_limit_tv_posts";
const server = { useServiceRole: true };

function checked(result, reason) {
  if (!result.ok) throw new Error(reason);
  return result.data;
}

export async function getTvMaintenance() {
  const data = checked(await supabaseServerRequest(settingsQuery, server),
    "Impossible de lire le mode maintenance de Zero Limit TV.");
  return data?.[0]?.settings?.enabled === true;
}

export async function listTvPosts() {
  return checked(await supabaseServerRequest(
    `${table}?select=tweet_id,author_name,excerpt,published_at,verified_at,media_preview,like_count,metadata_verified_at&order=added_at.desc,tweet_id.desc&limit=60`, server
  ), "Impossible de lire les publications. Vérifie que la migration TV est appliquée.");
}

export async function editTv(actor, operation, payload) {
  return checked(await supabaseServerRequest("/rest/v1/rpc/edit_tv_as_admin", {
    ...server, method: "POST", body: { actor, operation, payload }
  }), "Écriture TV indisponible.");
}

export function publicTvPosts(posts, now = Date.now()) {
  const oneDay = 24 * 60 * 60 * 1000;
  return posts.map(({ tweet_id, author_name, excerpt, published_at, verified_at, media_preview, like_count, metadata_verified_at }) => ({
    id: tweet_id,
    author: author_name,
    text: now - Date.parse(verified_at) < oneDay ? excerpt : "",
    publishedAt: published_at,
    mediaPreview: now - Date.parse(metadata_verified_at) < oneDay ? media_preview ?? null : null,
    likeCount: now - Date.parse(metadata_verified_at) < oneDay ? like_count ?? null : null,
  }));
}
