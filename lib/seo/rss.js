import { publicArticles } from "@/lib/content/store";
import { abs, resourcePath } from "@/lib/seo/meta";
const xml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function rssFeed(lang) {
  const items = publicArticles(lang).slice(0, 50).map((a) => `<item><title>${xml(a.title)}</title><link>${abs(resourcePath(lang, a.slug))}</link><guid isPermaLink="true">${abs(resourcePath(lang, a.slug))}</guid><pubDate>${new Date(a.published + "T00:00:00Z").toUTCString()}</pubDate><description>${xml(a.description)}</description></item>`).join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Zero Limit — ${lang === "en" ? "Resources" : "Ressources"}</title><link>${abs(resourcePath(lang))}</link><description>${xml(lang === "en" ? "Guides and analysis on esports and AI." : "Guides et analyses sur l’esport et l’IA.")}</description><language>${lang}</language>${items}</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
}
