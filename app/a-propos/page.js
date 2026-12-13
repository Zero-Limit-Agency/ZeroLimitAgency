import { SitePage, Breadcrumbs } from "@/components/site/chrome";
import { ABOUT, SITE } from "@/lib/site/content";
import { pageMeta } from "@/lib/seo/meta";
export const metadata = pageMeta({ title: "À propos de Zero Limit", description: "Identité, mission, vision, approche technologique et internationale de Zero Limit : produits pour l’esport professionnel, à commencer par Fortnite.", path: "/a-propos" });
export default function AboutPage() {
  return (
    <SitePage current="/a-propos">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "À propos" }]} />
      <h1>À propos de Zero Limit</h1>
      <p className="zl-sign" aria-label={SITE.tagline}>{SITE.tagline}</p>
      {ABOUT.sections.map(([t, c]) => <section className="zl-section" key={t}><h2>{t}</h2><p className="zl-lead">{c}</p></section>)}
    </SitePage>
  );
}
