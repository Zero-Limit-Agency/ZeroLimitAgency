import { SITE } from "@/lib/site/content";
// Métadonnées et données structurées. Aucune note, aucun avis ; Person seulement pour un auteur nommé.
export const abs = (path) => SITE.origin.replace(/\/$/, "") + path;
export const indexable = () => process.env.VERCEL_ENV === "production" || process.env.SEO_INDEXABLE === "1";
export const robots = () => (indexable() ? { index: true, follow: true } : { index: false, follow: false });
export const resourcePath = (lang, slug) => (lang === "en" ? "/en/resources" : "/ressources") + (slug ? "/" + slug : "");
export function pageMeta({ title, description, path }) {
  return {
    title, description,
    alternates: { canonical: abs(path) },
    openGraph: { title, description, url: abs(path), siteName: SITE.name, type: "website", locale: "fr_FR", images: [abs("/assets/logo.jpg")] },
    twitter: { card: "summary", title, description },
    robots: robots()
  };
}
export const ld = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
export const organizationLd = () => ({
  "@context": "https://schema.org", "@type": "Organization", name: SITE.name, url: abs("/"), slogan: SITE.tagline,
  logo: abs("/assets/logo.jpg"), sameAs: [SITE.social.x.href, SITE.social.tvX.href, SITE.social.tvSite.href]
});
export const breadcrumbLd = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) }))
});
export function articleLd(a) {
  const org = { "@type": "Organization", name: SITE.name, url: abs("/") };
  const collective = ["Équipe Zero Limit", "Zero Limit team"].includes(a.author);
  return {
    "@context": "https://schema.org", "@type": a.kind === "news" ? "NewsArticle" : "Article", headline: a.title, description: a.description,
    inLanguage: a.lang, mainEntityOfPage: abs(resourcePath(a.lang, a.slug)), datePublished: a.published,
    dateModified: a.verified || a.published, articleSection: a.category,
    author: collective ? org : { "@type": "Person", name: a.author }, publisher: org
  };
}
