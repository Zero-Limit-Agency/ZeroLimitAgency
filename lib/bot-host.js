// bot.zerolimit.agency : pages publiques du bot Discord. Les fichiers vivent dans app/discord ; le middleware les sert à la
// racine du sous-domaine. Les adresses zerolimit.agency/discord/* restent valides (déjà déclarables chez Discord).
export const BOT_HOST = "bot.zerolimit.agency";
export const BOT_ORIGIN = `https://${BOT_HOST}`;
export const BOT_PATHS = ["/", "/terms", "/privacy", "/support", "/mentions-legales"];

export function isBotHost(request) {
  return request.headers.get("host")?.toLowerCase().split(":")[0] === BOT_HOST;
}

// Décision PURE pour l'hôte bot : { type: "rewrite" | "redirect", path } | { type: "next" | "robots" | "sitemap" | "notFound" }.
export function routeBotPath(path) {
  if (path === "/robots.txt") return { type: "robots" };
  if (path === "/sitemap.xml") return { type: "sitemap" };
  if (BOT_PATHS.includes(path)) return { type: "rewrite", path: path === "/" ? "/discord" : `/discord${path}` };
  // Les liens internes des pages utilisent /discord/* : adresse courte sur le sous-domaine.
  const short = path === "/discord" ? "/" : path.startsWith("/discord/") ? path.slice("/discord".length) : null;
  if (short && BOT_PATHS.includes(short)) return { type: "redirect", path: short };
  if (path.startsWith("/_next/") || path.startsWith("/_vercel/") || path.startsWith("/tv-site/brand/") || path === "/assets/logo.jpg" || path === "/manifest.webmanifest"
    || /^\/(favicon|apple-touch-icon|safari-pinned-tab|icon-)[\w-]*\.(ico|svg|png)$/.test(path)) return { type: "next" };
  return { type: "notFound" };
}

export const botRobots = (indexable) => (indexable
  ? `User-agent: GPTBot\nUser-agent: Google-Extended\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: ${BOT_ORIGIN}/sitemap.xml\n`
  : "User-agent: *\nDisallow: /\n");

export const botSitemap = (indexable) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
  (indexable ? BOT_PATHS : []).map((p) => `<url><loc>${BOT_ORIGIN}${p}</loc></url>`).join("")}</urlset>\n`;
