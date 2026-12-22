import { publicArticles, loadAll } from "@/lib/content/store";
import { abs, indexable, resourcePath } from "@/lib/seo/meta";
export const dynamic = "force-dynamic";
// Uniquement des URLs publiques réelles : pages du site et articles publiés. Jamais d'archive, de brouillon ni de zone privée.
const PAGES = ["/", "/produits", "/a-propos", "/actualites", "/contact", "/ressources", "/en/resources", "/mentions-legales", "/politique-de-confidentialite", "/conditions-generales-d-utilisation"];
// Les pages /discord ont pour adresse canonique bot.zerolimit.agency, qui a son propre sitemap (lib/bot-host.js)
export default function sitemap() {
  if (!indexable()) return [];
  const articles = [...publicArticles("fr"), ...publicArticles("en")];
  const published = loadAll().filter((a) => a.status === "published" && a.problems.length === 0);
  return [
    ...PAGES.map((p) => ({ url: abs(p) })),
    ...articles.map((a) => {
      const alts = published.filter((x) => x.group === a.group);
      return { url: abs(resourcePath(a.lang, a.slug)), lastModified: a.verified || a.published, ...(alts.length > 1 ? { alternates: { languages: Object.fromEntries(alts.map((x) => [x.lang, abs(resourcePath(x.lang, x.slug))])) } } : {}) };
    })
  ];
}
