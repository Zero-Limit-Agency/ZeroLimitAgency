// Lisibilité machine de Zero Limit TV (13/12/2026) — fonctions PURES, sans accès réseau ni base. Les mêmes publications
// que celles du fil (compte @Z0LimitTV uniquement, validées par l'administration) sont rendues côté serveur pour les
// robots et sans JavaScript : aucun contenu réservé aux robots (pas de cloaking), aucun widget X nécessaire.
export const TV_ORIGIN = "https://tv.zerolimit.agency";
const HANDLE = "Z0LimitTV";
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const validId = (id) => /^\d{5,25}$/.test(String(id));
export const postUrl = (id, origin = TV_ORIGIN) => `${origin}/p/${id}`;
export const xUrl = (id) => `https://x.com/${HANDLE}/status/${id}`;
const iso = (d) => { const t = Date.parse(d); return Number.isFinite(t) ? new Date(t).toISOString() : null; };
const title = (text) => { const t = String(text || "").replace(/\s+/g, " ").trim(); return t.length > 70 ? t.slice(0, 67).trimEnd() + "…" : t || "Publication Zero Limit TV"; };
export const jsonLd = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

export function tvRobots(origin = TV_ORIGIN, { indexable = true } = {}) {
  if (!indexable) return "User-agent: *\nDisallow: /\n";
  const search = ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "DuckDuckBot"];
  const training = ["GPTBot", "Google-Extended", "CCBot"];
  const priv = "Disallow: /api/\nDisallow: /preview-tv\nDisallow: /tv-release\n";
  return [...search.map((b) => `User-agent: ${b}\nAllow: /\n${priv}`), ...training.map((b) => `User-agent: ${b}\nDisallow: /\n`), `User-agent: *\nAllow: /\n${priv}`, `Sitemap: ${origin}/sitemap.xml\n`].join("\n");
}
export function tvSitemap(posts, origin = TV_ORIGIN) {
  const items = posts.filter((p) => validId(p.id)).map((p) => `<url><loc>${esc(postUrl(p.id, origin))}</loc>${iso(p.publishedAt) ? `<lastmod>${iso(p.publishedAt)}</lastmod>` : ""}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url>${items.join("")}</urlset>\n`;
}
export function tvRss(posts, origin = TV_ORIGIN) {
  const items = posts.filter((p) => validId(p.id)).map((p) => `<item><title>${esc(title(p.text))}</title><link>${esc(postUrl(p.id, origin))}</link><guid isPermaLink="true">${esc(postUrl(p.id, origin))}</guid>${iso(p.publishedAt) ? `<pubDate>${new Date(iso(p.publishedAt)).toUTCString()}</pubDate>` : ""}<description>${esc(p.text)}</description></item>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Zero Limit TV</title><link>${origin}/</link><description>Le fil Fortnite de Zero Limit TV.</description><language>fr</language>${items.join("")}</channel></rss>\n`;
}
const postLd = (p, origin) => ({
  "@context": "https://schema.org", "@type": "SocialMediaPosting", headline: title(p.text), articleBody: p.text, url: postUrl(p.id, origin),
  sameAs: xUrl(p.id), ...(iso(p.publishedAt) ? { datePublished: iso(p.publishedAt) } : {}),
  author: { "@type": "Organization", name: "Zero Limit TV", url: origin + "/" }, publisher: { "@type": "Organization", name: "Zero Limit TV", url: origin + "/" }
});
export function tvPostPage(p, origin = TV_ORIGIN, { indexable = true } = {}) {
  const d = iso(p.publishedAt);
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#050508">
<title>${esc(title(p.text))} · Zero Limit TV</title><meta name="description" content="${esc(String(p.text).replace(/\s+/g, " ").slice(0, 155))}">
<link rel="canonical" href="${esc(postUrl(p.id, origin))}"><meta name="robots" content="${indexable ? "index, follow" : "noindex, nofollow"}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Zero Limit TV"><meta property="og:title" content="${esc(title(p.text))}"><meta property="og:url" content="${esc(postUrl(p.id, origin))}">
<link rel="icon" href="/tv-site/brand/favicon.png?v=5"><link rel="stylesheet" href="/tv-site/maintenance.css">
<script type="application/ld+json">${jsonLd(postLd(p, origin))}</script></head>
<body><main><header><img src="/tv-site/brand/logo.webp?v=5" alt="" width="42" height="42"><a href="/" style="color:inherit;text-decoration:none"><span>Zero Limit TV</span></a></header>
<article aria-labelledby="t"><h1 id="t">${esc(title(p.text))}</h1><p>${esc(p.text)}</p>
<p>${d ? `<time datetime="${d}">${esc(new Date(d).toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "UTC" }))}</time> · ` : ""}Source : <a href="${esc(xUrl(p.id))}" rel="noopener">publication originale de @${HANDLE} sur X</a></p>
<p><a href="/">Retour au fil</a></p></article></main></body></html>`;
}
// Injection non destructive dans la page du fil : liens RSS/plan du site, données structurées et liste textuelle pour
// les clients sans JavaScript. Le design et le comportement du fil existant ne changent pas.
export function enrichTvRelease(html, posts, origin = TV_ORIGIN) {
  const list = posts.filter((p) => validId(p.id)).slice(0, 30);
  const head = `<link rel="alternate" type="application/rss+xml" title="Zero Limit TV" href="/rss.xml"><script type="application/ld+json">${jsonLd({
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Zero Limit TV — le fil", url: origin + "/",
    isPartOf: { "@type": "WebSite", name: "Zero Limit TV", url: origin + "/" },
    mainEntity: { "@type": "ItemList", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: postUrl(p.id, origin), name: title(p.text) })) }
  })}</script>`;
  const body = list.length ? `<noscript><section aria-label="Dernières publications"><h2>Dernières publications</h2><ul>${list.map((p) => `<li><a href="/p/${p.id}">${esc(title(p.text))}</a>${iso(p.publishedAt) ? ` — <time datetime="${iso(p.publishedAt)}">${esc(iso(p.publishedAt).slice(0, 10))}</time>` : ""}</li>`).join("")}</ul></section></noscript>` : "";
  return html.replace("</head>", head + "</head>").replace("</body>", body + "</body>");
}
