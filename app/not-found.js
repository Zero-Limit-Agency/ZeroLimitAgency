import { Icon } from "@/components/marketing/icons";
import { BrandMark } from "@/components/zero-limit-brand";
import "@/components/zero-limit-brand.css";

export const metadata = {
  title: "Page introuvable | Zero Limit",
  robots: { index: false, follow: false }
};

export default function NotFound() {
  return (
    <main className="zl-current zl-maintenance zl-not-found">
      <div className="maintenance-shell">
        <header><BrandMark /></header>
        <section aria-labelledby="not-found-title">
          <div className="zl-not-found-copy">
            <h1 id="not-found-title">Page introuvable.</h1>
            <p className="zl-message">Vérifiez l’adresse ou revenez à l’accueil pour continuer.</p>
            <div className="zl-not-found-actions">
              <a className="button button-primary" href="/">Retour à l’accueil <Icon name="arrow" size={18} /></a>
              <a href="mailto:contact@zerolimit.agency">Nous contacter</a>
            </div>
          </div>
          <p className="zl-not-found-code" aria-label="Erreur 404">404</p>
        </section>
        <footer>Beyond Every Limit</footer>
      </div>
    </main>
  );
}
