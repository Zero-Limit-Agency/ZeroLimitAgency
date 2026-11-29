const handle = "Z0LimitTV";
const xHosts = new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com"]);
const profilePath = new RegExp(`^/${handle}/status/([1-9][0-9]{0,19})(?:/(?:photo|video)/[1-9][0-9]*)?/?$`, "i");
const internalPath = /^\/i\/(?:web\/)?status\/([1-9][0-9]{0,19})\/?$/;

export function parseTvPostLink(value) {
  try {
    const url = new URL(typeof value === "string" ? value.trim() : "");
    if (url.protocol !== "https:" || url.username || url.password || url.port || !xHosts.has(url.hostname)) return null;
    const id = (profilePath.exec(url.pathname) || internalPath.exec(url.pathname))?.[1];
    return id ? { id, url: `https://x.com/${handle}/status/${id}` } : null;
  } catch {
    return null;
  }
}

const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };

export function normalizeTvEmbed(post, payload) {
  const profile = new URL(payload.author_url);
  if (profile.protocol !== "https:" || !xHosts.has(profile.hostname) ||
      profile.pathname.replace(/\/$/, "").toLowerCase() !== "/" + handle.toLowerCase()) {
    throw new Error("Seules les publications publiques de @Z0LimitTV sont acceptées.");
  }
  const authorName = String(payload.author_name || "").trim().slice(0, 100);
  if (!authorName || payload.type !== "rich" || typeof payload.html !== "string") {
    throw new Error("X n’a pas renvoyé de publication intégrable.");
  }
  if (payload.url && parseTvPostLink(payload.url)?.id !== post.id) {
    throw new Error("X n’a pas confirmé l’identifiant de cette publication.");
  }
  const quote = payload.html.match(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/i)?.[1] ?? payload.html;
  const paragraphs = Array.from(quote.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi), (match) => match[1]);
  const excerpt = paragraphs.join("\n\n")
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, (anchor, text) =>
      /(?:pic\.twitter\.com\/|https:\/\/(?:x|twitter)\.com\/[^/]+\/status\/\d+\/(?:photo|video)\/)/i.test(text) ? "" : anchor)
    .replace(/<br\b[^>]*>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (value, entity) => {
      if (!entity.startsWith("#")) return Object.hasOwn(entities, entity) ? entities[entity] : value;
      const code = entity[1]?.toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      return code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : value;
    }).trim().slice(0, 8000);
  return {
    tweet_id: post.id,
    author_name: authorName,
    excerpt,
    published_at: new Date(Number(BigInt(post.id) >> 22n) + 1288834974657).toISOString(),
    verified_at: new Date().toISOString(),
  };
}

export async function loadTvEmbed(post, fetchImpl = fetch) {
  const endpoint = new URL("https://publish.x.com/oembed");
  endpoint.search = new URLSearchParams({ url: post.url, omit_script: "true", dnt: "true" });
  const response = await fetchImpl(endpoint, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (response.status === 429) throw new Error("X limite temporairement les intégrations. Réessaie dans quelques minutes.");
  if (!response.ok) throw new Error("X n’a pas confirmé cette publication. Vérifie que le lien est public.");
  return normalizeTvEmbed(post, await response.json());
}

function mediaPreview(media) {
  if (!["photo", "video", "animated_gif"].includes(media?.type)) return null;
  const photo = media.type === "photo";
  let url;
  try {
    url = new URL(photo ? media.url : media.preview_image_url);
  } catch {
    return null;
  }
  if (url.origin !== "https://pbs.twimg.com" || url.username || url.password) return null;
  const dimension = (value) => Number.isInteger(value) && value > 0 && value <= 10000 ? value : null;
  return {
    kind: photo ? "photo" : "video",
    url: url.href,
    width: dimension(media.width),
    height: dimension(media.height),
    alt: typeof media.alt_text === "string" ? media.alt_text.slice(0, 1000) : "",
  };
}

export async function loadTvPostMetadata(post, token = process.env.X_TV_API_TOKEN, fetchImpl = fetch) {
  if (!token) return {};
  const endpoint = new URL("https://api.x.com/2/tweets/" + post.id);
  endpoint.search = new URLSearchParams({
    expansions: "author_id,attachments.media_keys",
    "tweet.fields": "author_id,attachments,public_metrics",
    "user.fields": "username",
    "media.fields": "type,url,preview_image_url,width,height,alt_text",
  });
  try {
    const response = await fetchImpl(endpoint, {
      headers: { Authorization: "Bearer " + token },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return {};
    const { data, includes } = await response.json();
    const author = includes?.users?.find((user) => user.id === data?.author_id);
    if (data?.id !== post.id || author?.username?.toLowerCase() !== handle.toLowerCase()) return {};

    const mediaKeys = data.attachments?.media_keys || [];
    const preview = mediaKeys.map((key) => mediaPreview(includes?.media?.find((item) => item.media_key === key))).find(Boolean);
    const likes = data.public_metrics?.like_count;
    return {
      media_preview: preview ?? null,
      like_count: Number.isSafeInteger(likes) && likes >= 0 ? likes : null,
      metadata_verified_at: new Date().toISOString(),
    };
  } catch {
    return {};
  }
}
