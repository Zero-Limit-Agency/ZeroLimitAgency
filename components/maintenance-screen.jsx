import { DEFAULT_MAINTENANCE_SETTINGS, normalizeMaintenanceSettings } from "@/lib/maintenance";
import { Icon } from "@/components/marketing/icons";
import { BrandMark } from "@/components/zero-limit-brand";
import "@/components/zero-limit-brand.css";

export function MaintenanceScreen({ settings = DEFAULT_MAINTENANCE_SETTINGS }) {
  const state = normalizeMaintenanceSettings(settings);
  return <div className="zl-current zl-maintenance">
    <main className="maintenance-shell">
      <header><BrandMark /><a className="zl-maintenance-login" href="/connexion">Zero Limit ID <Icon name="arrow" size={17} /></a></header>
      <section aria-labelledby="maintenance-title">
        <p className="zl-status">Maintenance</p>
        <h1 id="maintenance-title">{state.title}</h1>
        <p className="zl-message">{state.message}</p><p>{state.note}</p>
        <a className="button button-primary" href="mailto:contact@zerolimit.agency">Nous contacter</a>
      </section>
      <footer>Beyond Every Limit</footer>
    </main>
  </div>;
}
