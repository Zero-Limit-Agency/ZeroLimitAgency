import Link from "next/link";
export function ProductCard({ product, detailed = false }) {
  const external = product.link?.href.startsWith("http");
  return (
    <article className="zl-card" id={product.slug}>
      <img className="zl-product-logo" src={product.logo} alt="" width="56" height="56" />
      <h3>{product.name}</h3>
      <p><span className={`zl-badge ${product.available ? "zl-badge--live" : "zl-badge--soon"}`}>{product.status}</span></p>
      <p>{product.summary}</p>
      {detailed && (
        <>
          <h4>Disponible aujourd’hui</h4>
          <ul>{product.available_now.map((x) => <li key={x}>{x}</li>)}</ul>
          <h4>Fonctionnalités</h4>
          <ul>{product.features.map((x) => <li key={x}>{x}</li>)}</ul>
          <h4>Prochaines étapes</h4>
          <p>{product.next}</p>
        </>
      )}
      {product.link && (external
        ? <a className="zl-btn zl-btn--primary" href={product.link.href} rel="noopener">{product.link.label}</a>
        : <Link className="zl-btn zl-btn--primary" href={product.link.href}>{product.link.label}</Link>)}
    </article>
  );
}
