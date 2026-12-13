import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isPublic, parseArticle, validateArticle } from "@/lib/content/parse";

// Lecture des articles versionnés dans content/articles/<langue>/*.md. Publier = modifier `status` dans une PR relue :
// l'historique Git est l'historique éditorial. Aucun brouillon n'est servi publiquement.
const ROOT = process.env.ZL_CONTENT_DIR || join(process.cwd(), "content", "articles"); // ZL_CONTENT_DIR : tests uniquement
export function loadAll() {
  const out = [];
  for (const lang of ["fr", "en"]) {
    let files = [];
    try { files = readdirSync(join(ROOT, lang)).filter((f) => f.endsWith(".md")); } catch { continue; }
    for (const f of files) {
      try {
        const a = parseArticle(readFileSync(join(ROOT, lang, f), "utf8"));
        out.push({ ...a, problems: validateArticle(a) });
      } catch { /* fichier illisible : ignoré, signalé par les tests */ }
    }
  }
  return out;
}
export const publicArticles = (lang) => loadAll().filter((a) => isPublic(a) && (!lang || a.lang === lang)).sort((a, b) => b.published.localeCompare(a.published));
export function publicArticle(lang, slug) {
  return loadAll().find((a) => a.lang === lang && a.slug === slug && isPublic(a)) || null;
}
