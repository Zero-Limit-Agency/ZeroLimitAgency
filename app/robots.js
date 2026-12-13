import { abs, indexable } from "@/lib/seo/meta";
export const dynamic = "force-dynamic";
// Politique des robots (voir docs/rebuild/geo-aeo.md). robots.txt n'est PAS un mécanisme de sécurité : les zones privées
// sont protégées côté serveur et en noindex. Hors production : tout interdit.
const PRIVATE = ["/admin", "/owner", "/api/", "/espace", "/espace-client", "/connexion", "/inscription", "/identite", "/invitation", "/preview-tv", "/maintenance"];
// Robots de RECHERCHE / de réponse : autorisés sur les contenus publics.
const SEARCH_BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "DuckDuckBot"];
// Robots d'ENTRAÎNEMENT : refusés par défaut (décision réversible du fondateur). Google-Extended et GPTBot n'affectent pas
// la présence dans la recherche : Google Search / AI Overviews dépendent de Googlebot, ChatGPT Search de OAI-SearchBot.
const TRAINING_BOTS = ["GPTBot", "Google-Extended", "CCBot"];
export default function robots() {
  if (!indexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      ...SEARCH_BOTS.map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE })),
      ...TRAINING_BOTS.map((userAgent) => ({ userAgent, disallow: "/" })),
      { userAgent: "*", allow: "/", disallow: PRIVATE }
    ],
    sitemap: abs("/sitemap.xml")
  };
}
