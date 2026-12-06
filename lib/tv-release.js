import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTvMaintenance } from "@/lib/tv-store";

const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" };

function unavailable(maintenance) {
  const title = maintenance ? "Zero Limit TV en maintenance" : "Zero Limit TV temporairement indisponible";
  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="/tv-site/brand/favicon.png?v=2"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2"><link rel="manifest" href="/tv-site/manifest.webmanifest?v=2"><style>body{margin:0;background:#090d16;color:#eef5ff;font:18px system-ui}main{max-width:38rem;margin:15vh auto;padding:24px}a{color:#bddaff}</style><main><h1>${title}</h1><p><a href="https://x.com/Z0LimitTV">Retrouver @Z0LimitTV sur X</a></p></main></html>`;
  return new Response(html, {
    status: 503,
    headers: { ...headers, "Retry-After": "300", "X-Zero-Limit-TV-Maintenance": maintenance ? "on" : "unknown" }
  });
}

export async function renderTvRelease({ preview = false } = {}) {
  try {
    if (await getTvMaintenance()) return unavailable(true);
    let page = await readFile(join(process.cwd(), "tv-runtime", "index.html"), "utf8");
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
