import Link from "next/link";
import { SitePage, Breadcrumbs } from "@/components/site/chrome";
import { publicArticles } from "@/lib/content/store";
import { pageMeta, resourcePath } from "@/lib/seo/meta";
export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Actualités", description: "Annonces et communications officielles de Zero Limit : produits, évolutions et nouveautés.", path: "/actualites" });
export default function NewsPage() {
  const news = publicArticles("fr").filter((a) => a.kind === "news" || a.kind === "launch" || a.kind === "beta");
  return (
    <SitePage current="/actualites">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Actualités" }]} />
      <h1>Actualités</h1>
      <p className="zl-lead">Annonces officielles de Zero Limit : nouveaux produits, évolutions, communications.</p>
      {news.length ? <div className="zl-grid">{news.map((a) => <article className="zl-card" key={a.slug}><h2><Link href={resourcePath("fr", a.slug)}>{a.title}</Link></h2><p>{a.description}</p></article>)}</div> : <p className="zl-empty" role="status">Aucune annonce publiée pour le moment. Les actualités de Zero Limit TV sont sur <a href="https://tv.zerolimit.agency">tv.zerolimit.agency</a>.</p>}
    </SitePage>
  );
}
