import { SITE } from "@/lib/site/content";
// Métadonnées et données structurées. Aucune note, aucun avis ; Person seulement pour un auteur nommé.
export const abs = (path) => SITE.origin.replace(/\/$/, "") + path;
export const indexable = () => process.env.VERCEL_ENV === "production" || process.env.SEO_INDEXABLE === "1";
export const robots = () => (indexable() ? { index: true, follow: true } : { index: false, follow: false });
export const resourcePath = (lang, slug) => (lang === "en" ? "/en/resources" : "/ressources") + (slug ? "/" + slug : "");
const LOGO = { url: "/icon-1024.png", width: 1024, height: 1024, alt: "Logo Zero Limit" };
export function pageMeta({ title, description, path, absoluteTitle = false }) {
  return {
    title: absoluteTitle ? { absolute: title } : title, description,
    alternates: { canonical: abs(path) },
    openGraph: { title, description, url: abs(path), siteName: SITE.name, type: "website", locale: "fr_FR", images: [{ ...LOGO, url: abs(LOGO.url) }] },
    twitter: { card: "summary", title, description, images: [abs(LOGO.url)] },
    robots: robots()
  };
}
export const ld = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
export const organizationLd = () => ({
  "@context": "https://schema.org", "@type": "Organization", "@id": abs("/#organization"), name: SITE.name,
  alternateName: SITE.alternateNames, url: abs("/"), slogan: SITE.tagline, email: "contact@zerolimit.agency",
  logo: { "@type": "ImageObject", url: abs("/icon-512.png"), width: 512, height: 512 }, sameAs: [SITE.social.x.href, SITE.social.tvX.href, SITE.social.tvSite.href]
});
// Nom du site affiché par Google (au lieu du domaine) : WebSite sur la page d'accueil, nom et variantes.
export const websiteLd = () => ({
  "@context": "https://schema.org", "@type": "WebSite", "@id": abs("/#website"), name: SITE.name,
  alternateName: SITE.alternateNames, url: abs("/"), inLanguage: ["fr", "en"], publisher: { "@id": abs("/#organization") }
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
