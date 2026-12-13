import { abs, indexable } from "@/lib/seo/meta";
export const dynamic = "force-dynamic";
// Politique des robots (voir docs/rebuild/geo-aeo.md). robots.txt n'est PAS un mécanisme de sécurité : les zones privées
// sont protégées côté serveur et en noindex. Hors production : tout interdit.
const PRIVATE = ["/admin", "/owner", "/api/", "/espace", "/espace-client", "/connexion", "/inscription", "/identite", "/invitation", "/preview-tv", "/maintenance"];
// Robots de RECHERCHE / de réponse : autorisés sur les contenus publics.
const SEARCH_BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "DuckDuckBot"];
export default function robots() {
  if (!indexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      ...SEARCH_BOTS.map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE })),
      { userAgent: "*", allow: "/", disallow: PRIVATE }
    ],
    sitemap: abs("/sitemap.xml")
  };
}
