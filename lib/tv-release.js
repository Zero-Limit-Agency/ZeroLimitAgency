import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTvMaintenance, listTvPosts, publicTvPosts } from "@/lib/tv-store";
import { enrichTvRelease } from "@/lib/tv-seo";

const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" };

function unavailable(maintenance) {
  const title = maintenance ? "Zero Limit TV en maintenance" : "Zero Limit TV temporairement indisponible";
  const message = maintenance
    ? "Le fil Fortnite revient bientôt. En attendant, retrouve les dernières publications de Zero Limit TV sur X."
    : "Le fil rencontre un problème temporaire. Retrouve les dernières publications sur X pendant que nous le rétablissons.";
  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#050508">
  <meta name="robots" content="noindex">
  <title>${title}</title>
  <link rel="icon" href="/tv-site/brand/favicon.png?v=5">
  <link rel="apple-touch-icon" href="/tv-site/brand/apple-touch-icon.png?v=5">
  <link rel="manifest" href="/tv-site/manifest.webmanifest?v=5">
  <link rel="stylesheet" href="/tv-site/maintenance.css">
</head>
<body>
  <main>
    <header><img src="/tv-site/brand/logo.webp?v=5" alt="" width="42" height="42"><span>Zero Limit TV</span></header>
    <section aria-labelledby="maintenance-title">
      <span class="status">${maintenance ? "Intervention en cours" : "Fil temporairement inaccessible"}</span>
      <h1 id="maintenance-title">${title}</h1>
      <p>${message}</p>
      <a href="https://x.com/Z0LimitTV">Suivre @Z0LimitTV sur X <span aria-hidden="true"></span></a>
    </section>
    <footer>Beyond Every Limit</footer>
  </main>
</body>
</html>`;  return new Response(html, {
    status: 503,
    headers: { ...headers, "Retry-After": "300", "X-Zero-Limit-TV-Maintenance": maintenance ? "on" : "unknown" }
  });
}

export async function renderTvRelease({ preview = false, maintenancePreview = false } = {}) {
  try {
    if (maintenancePreview || await getTvMaintenance()) return unavailable(true);
    let page = await readFile(join(process.cwd(), "tv-runtime", "index.html"), "utf8");
    // Enrichissement machine (liste sans JavaScript, JSON-LD, RSS) ; en cas d'échec de lecture, la page reste celle d'origine.
    if (!preview) {
      try { page = enrichTvRelease(page, publicTvPosts(await listTvPosts())); } catch { /* le fil client fonctionne sans */ }
    }
    if (preview) {
      page = page.replace("<body>", '<body data-feed-url="/api/public/tv-preview">')
        .replaceAll('href="/"', 'href="/preview-tv"');
    }
    return new Response(page, { headers: { ...headers, "X-Zero-Limit-TV-Maintenance": "off",
      ...(preview ? { "X-Robots-Tag": "noindex, nofollow" } : {})
    } });
  } catch (error) {
    console.error("[tv-release] read failed", error.message);
    return unavailable(false);
  }
}
