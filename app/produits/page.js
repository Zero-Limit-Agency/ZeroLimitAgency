import { SitePage, Breadcrumbs } from "@/components/site/chrome";
import { ProductCard } from "@/components/site/product-card";
import { PRODUCTS } from "@/lib/site/content";
import { pageMeta } from "@/lib/seo/meta";
export const metadata = pageMeta({ title: "Nos produits", description: "Zero Limit AI (en développement), Zero Limit TV (en ligne) et Zero Limit ID : statut réel, fonctionnalités disponibles et prochaines étapes.", path: "/produits" });
export default function ProductsPage() {
  return (
    <SitePage current="/produits">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Produits" }]} />
      <h1>Nos produits</h1>
      <p className="zl-lead">Trois produits, un compte. Le statut affiché est le statut réel au moment de la dernière mise à jour du site.</p>
      <div className="zl-grid">{PRODUCTS.map((p) => <ProductCard key={p.slug} product={p} detailed />)}</div>
    </SitePage>
  );
}
