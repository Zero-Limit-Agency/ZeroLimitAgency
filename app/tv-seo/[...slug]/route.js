import { getTvMaintenance, listTvPosts, publicTvPosts } from "@/lib/tv-store";
import { tvPostPage, tvRobots, tvRss, tvSitemap, validId } from "@/lib/tv-seo";

export const dynamic = "force-dynamic";
// Sortie « lisibilité machine » de Zero Limit TV : robots.txt, sitemap.xml, rss.xml et /p/<id>. Atteignable uniquement via
// l'hôte TV (le middleware réécrit ces chemins) ; toute autre origine reçoit 404. Les mêmes publications que le fil.
const indexable = () => process.env.VERCEL_ENV === "production" || process.env.SEO_INDEXABLE === "1";
const text = (body, type, extra = {}) => new Response(body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=300, s-maxage=300", ...extra } });
const unavailable = () => new Response("Service momentanément indisponible", { status: 503, headers: { "Retry-After": "300", "Cache-Control": "no-store" } });
const notFound = () => new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });

export async function GET(_request, { params }) {
  // Aucune vérification d'hôte ici : le middleware est la seule porte (il réécrit uniquement depuis l'hôte TV et répond 404 à tout accès direct à /tv-seo, sur tous les hôtes).
  const slug = (await params).slug || [];
  const origin = process.env.TV_ORIGIN || "https://tv.zerolimit.agency";
  if (slug.length === 1 && slug[0] === "robots.txt") return text(tvRobots(origin, { indexable: indexable() }), "text/plain; charset=utf-8");
  try {
    if (await getTvMaintenance()) return unavailable();
    const posts = publicTvPosts(await listTvPosts());
    // Hors production : pas de plan du site ni de flux (pages de publication en noindex).
    if (!indexable() && (slug[0] === "sitemap.xml" || slug[0] === "rss.xml")) return notFound();
    if (slug.length === 1 && slug[0] === "sitemap.xml") return text(tvSitemap(posts, origin), "application/xml; charset=utf-8");
    if (slug.length === 1 && slug[0] === "rss.xml") return text(tvRss(posts, origin), "application/rss+xml; charset=utf-8");
    if (slug.length === 2 && slug[0] === "p" && validId(slug[1])) {
      const post = posts.find((p) => p.id === slug[1]);
      return post ? text(tvPostPage(post, origin, { indexable: indexable() }), "text/html; charset=utf-8") : notFound();
    }
    return notFound();
  } catch {
    return unavailable();
  }
}
