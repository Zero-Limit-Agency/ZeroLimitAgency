import Link from "next/link";
import { adminPageContext } from "@/lib/auth/admin-page";
import { productPermissions } from "@/lib/auth/product-permissions";

export default async function ProductsPage() {
  const { access } = await adminPageContext();
  return (
    <section className="admin-panel">
      {access.products.tv && (
        <Link className="button button-primary" href="/admin/tv">
          Ouvrir Zero Limit TV
        </Link>
      )}
      {access.products.ai && (
        <section>
          <h2>Zero Limit AI</h2>
          <p>Délégations individuelles enregistrées</p>
          <ul>
            {access.products.ai.map((key) => (
              <li key={key}>{productPermissions.ai[key]}</li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
