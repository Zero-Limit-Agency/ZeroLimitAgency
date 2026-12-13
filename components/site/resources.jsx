import Link from "next/link";
import { notFound } from "next/navigation";
import { SitePage, Breadcrumbs } from "@/components/site/chrome";
import { ArticleBody } from "@/components/site/article-body";
import { publicArticle, publicArticles, loadAll } from "@/lib/content/store";
import { readingMinutes, toc } from "@/lib/content/parse";
import { abs, articleLd, breadcrumbLd, ld, resourcePath, robots } from "@/lib/seo/meta";

const T = {
  fr: { home: "Accueil", res: "Ressources", title: "Ressources Zero Limit", intro: "Guides et analyses sur l’esport Fortnite, le management esport et l’IA appliquée à l’esport. Chaque article indique ses sources, sa date de vérification et sa relecture.", none: "Les premières ressources arrivent bientôt.", search: "Rechercher", all: "Toutes les catégories", written: "Rédigé le", verified: "Vérifié le", valid: "Valable jusqu’au", sources: "Sources", toc: "Sommaire", related: "À lire aussi", reviewer: "Relecture", ai: "Rédigé avec l’assistance d’une IA et relu par une personne avant publication.", min: "min de lecture", other: "Read in English", access: "consulté le", lang: "fr-FR", filter: "Filtrer" },
  en: { home: "Home", res: "Resources", title: "Zero Limit resources", intro: "Guides and analysis on Fortnite esports, esports management and AI applied to esports. Every article lists its sources, verification date and review.", none: "The first resources are coming soon.", search: "Search", all: "All categories", written: "Written on", verified: "Verified on", valid: "Valid until", sources: "Sources", toc: "Contents", related: "Related reading", reviewer: "Reviewed by", ai: "Written with AI assistance and reviewed by a person before publication.", min: "min read", other: "Lire en français", access: "accessed", lang: "en-GB", filter: "Filter" }
};
const fmt = (d, lang) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString(T[lang].lang, { dateStyle: "long", timeZone: "UTC" }) : "");

export function listMetadata(lang) {
  const path = resourcePath(lang);
  return { title: T[lang].title, description: T[lang].intro, alternates: { canonical: abs(path), languages: { fr: abs(resourcePath("fr")), en: abs(resourcePath("en")) } }, openGraph: { title: T[lang].title, description: T[lang].intro, url: abs(path), type: "website" }, robots: robots() };
}
export async function ResourcesList({ lang, searchParams }) {
  const q = (await searchParams) || {};
  const needle = String(q.q || "").toLowerCase().slice(0, 80);
  const all = publicArticles(lang);
  const rows = all.filter((a) => (!q.categorie || a.category === q.categorie) && (!needle || (a.title + a.description + a.tags.join(" ")).toLowerCase().includes(needle)));
  const cats = [...new Set(all.map((a) => a.category))].sort();
  const tx = T[lang];
  return (
    <SitePage current="/ressources" lang={lang}>
      <Breadcrumbs items={[{ label: tx.home, href: "/" }, { label: tx.res }]} />
      <h1>{tx.title}</h1>
      <p className="zl-lead">{tx.intro}</p>
      <form className="zl-search" action={resourcePath(lang)} role="search">
        <input type="search" name="q" defaultValue={q.q || ""} aria-label={tx.search} placeholder={tx.search} maxLength={80} />
        <select name="categorie" defaultValue={q.categorie || ""} aria-label="Catégorie"><option value="">{tx.all}</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <button className="zl-btn">{tx.filter}</button>
      </form>
      {!rows.length && <p className="zl-empty" role="status">{tx.none}</p>}
      <div className="zl-grid">
        {rows.map((a) => (
          <article className="zl-card" key={a.slug}>
            <p><span className="zl-badge">{a.category}</span></p>
            <h2><Link href={resourcePath(lang, a.slug)}>{a.title}</Link></h2>
            <p>{a.description}</p>
            <p className="zl-meta">{fmt(a.published, lang)} · {readingMinutes(a.body)} {tx.min}</p>
          </article>
        ))}
      </div>
      <p><a href={resourcePath(lang) + "/rss.xml"}>RSS</a></p>
    </SitePage>
  );
}
export function articleMetadata(lang, slug) {
  const a = publicArticle(lang, slug);
  if (!a) return { title: "404", robots: { index: false } };
  const siblings = loadAll().filter((x) => x.group === a.group && x.lang !== a.lang && x.status === "published" && x.problems.length === 0);
  const languages = { [a.lang]: abs(resourcePath(a.lang, a.slug)) };
  for (const s of siblings) languages[s.lang] = abs(resourcePath(s.lang, s.slug));
  return { title: a.title, description: a.description, alternates: { canonical: abs(resourcePath(lang, slug)), languages }, openGraph: { title: a.title, description: a.description, url: abs(resourcePath(lang, slug)), type: "article", publishedTime: a.published }, robots: robots() };
}
export function ArticlePage({ lang, slug }) {
  const a = publicArticle(lang, slug);
  if (!a) notFound();
  const tx = T[lang];
  const related = publicArticles(lang).filter((x) => x.slug !== a.slug && (x.pillar === a.pillar || x.slug === a.pillar || x.category === a.category)).slice(0, 4);
  const sections = toc(a.body);
  const crumbs = [{ name: tx.home, path: "/" }, { name: tx.res, path: resourcePath(lang) }, { name: a.title, path: resourcePath(lang, slug) }];
  return (
    <SitePage current="/ressources" lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld([articleLd(a), breadcrumbLd(crumbs)]) }} />
      <Breadcrumbs items={[{ label: tx.home, href: "/" }, { label: tx.res, href: resourcePath(lang) }, { label: a.title }]} />
      <article lang={lang}>
        <header>
          <p><span className="zl-badge">{a.category}</span></p>
          <h1>{a.title}</h1>
          <p className="zl-lead">{a.description}</p>
          <p className="zl-meta">{a.author} · {tx.reviewer} : {a.reviewer} · {tx.written} {fmt(a.written, lang)} · {tx.verified} {fmt(a.verified, lang)}{a.validUntil ? ` · ${tx.valid} ${fmt(a.validUntil, lang)}` : ""} · {readingMinutes(a.body)} {tx.min}</p>
        </header>
        {sections.length > 2 && <nav aria-label={tx.toc}><h2>{tx.toc}</h2><ol>{sections.map((s) => <li key={s.id}><a href={"#" + s.id}>{s.text}</a></li>)}</ol></nav>}
        <ArticleBody md={a.body} />
        {a.sources.length > 0 && <section aria-labelledby="sources"><h2 id="sources">{tx.sources}</h2><ul>{a.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a>{s.publisher ? " — " + s.publisher : ""} ({tx.access} {fmt(s.accessed, lang)})</li>)}</ul></section>}
        {a.aiAssisted && <p className="zl-meta">{tx.ai}</p>}
        {related.length > 0 && <aside aria-label={tx.related}><h2>{tx.related}</h2><ul>{related.map((r) => <li key={r.slug}><Link href={resourcePath(lang, r.slug)}>{r.title}</Link></li>)}</ul></aside>}
      </article>
    </SitePage>
  );
}
