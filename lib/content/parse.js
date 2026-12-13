// Articles du site : fichiers Markdown avec en-tête simple. PUR (pas d'accès disque) : testable et réutilisable.
// Un article n'est public que s'il est « published », relu (reviewer), sourcé et vérifié : voir isPublic().
export const STATUSES = ["draft", "review", "approved", "published", "archived"];
export const LANGS = ["fr", "en"];

export function parseArticle(source) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(String(source).replace(/\r\n/g, "\n"));
  if (!m) throw new Error("En-tête manquant");
  const meta = {};
  const sources = [];
  let inSources = false;
  for (const line of m[1].split("\n")) {
    if (/^sources:\s*$/.test(line)) { inSources = true; continue; }
    if (inSources && /^\s+-\s+/.test(line)) {
      const parts = line.replace(/^\s+-\s+/, "").split("|").map((x) => x.trim());
      sources.push({ label: parts[0], url: parts[1], publisher: parts.length > 3 ? parts[2] : "", accessed: parts[parts.length - 1] });
      continue;
    }
    inSources = false;
    const kv = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return {
    slug: meta.slug, group: meta.group, lang: meta.lang, status: meta.status || "draft", brand: meta.brand, kind: meta.kind,
    category: meta.category, pillar: meta.pillar || "", title: meta.title, description: meta.description,
    author: meta.author || "Équipe Zero Limit", reviewer: meta.reviewer || "", aiAssisted: (meta.ai_assisted ?? "true") !== "false",
    written: meta.written, verified: meta.verified || "", validUntil: meta.valid_until || "", published: meta.published || "",
    tags: (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean), sources, body: m[2].trim()
  };
}

const date = /^\d{4}-\d{2}-\d{2}$/;
export function validateArticle(a) {
  const e = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug || "") || a.slug.length < 3 || a.slug.length > 90) e.push("slug invalide");
  if (!LANGS.includes(a.lang)) e.push("langue invalide");
  if (!STATUSES.includes(a.status)) e.push("statut invalide");
  if (!a.title || a.title.length < 5 || a.title.length > 120) e.push("titre (5–120)");
  if (!a.description || a.description.length < 40 || a.description.length > 200) e.push("description (40–200)");
  if (!date.test(a.written || "")) e.push("date de rédaction");
  if (a.verified && !date.test(a.verified)) e.push("date de vérification");
  if (a.validUntil && !date.test(a.validUntil)) e.push("date de validité");
  if (a.body.length < 200) e.push("contenu trop court");
  if (/^# /m.test(a.body)) e.push("pas de H1 dans le corps");
  if ((a.body.match(/^## /gm) || []).length < 3) e.push("moins de 3 sections");
  for (const s of a.sources) if (!/^https:\/\/[^\s]+$/.test(s.url || "") || !date.test(s.accessed || "")) e.push("source invalide : " + s.label);
  if (a.status === "published") {
    if (!a.reviewer) e.push("publié sans relecteur nommé");
    if (!a.verified) e.push("publié sans date de vérification");
    if (!date.test(a.published)) e.push("publié sans date de publication");
    if (!a.sources.length && !a.tags.includes("methode-originale")) e.push("publié sans source");
  }
  return e;
}
// Public = publié, valide, date de publication atteinte. Sinon : jamais accessible, jamais dans le sitemap.
export function isPublic(a, today = new Date().toISOString().slice(0, 10)) {
  return a.status === "published" && validateArticle(a).length === 0 && a.published <= today;
}
export function toc(body) {
  const out = [];
  let fence = false;
  for (const line of body.split("\n")) {
    if (/^```/.test(line)) fence = !fence;
    if (fence) continue;
    const m = /^(##)\s+(.+?)\s*#*$/.exec(line);
    if (m) out.push({ text: m[2].replace(/[*_`[\]]/g, ""), id: slugify(m[2]) });
  }
  return out;
}
export const slugify = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const readingMinutes = (body) => Math.max(1, Math.round(body.split(/\s+/).length / 220));
