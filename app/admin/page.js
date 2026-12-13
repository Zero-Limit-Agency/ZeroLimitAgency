import { requireOwnerPage } from "@/lib/auth/admin-page";
import Link from "next/link";
import { GlobalMarketEditor } from "@/components/admin/global-market-editor";
import { MaintenanceModeEditor } from "@/components/admin/maintenance-mode-editor";
import { SupportChannelsEditor } from "@/components/admin/support-channels-editor";
import { getMaintenanceModeState } from "@/lib/maintenance";
import { normalizeSiteContent } from "@/lib/site-content";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { loadAll } from "@/lib/content/store";
import { PRODUCTS } from "@/lib/site/content";

export const metadata = {
  title: "Administration | Zero Limit"
};

function buildDisplayName(application) {
  return (
    [application?.first_name, application?.last_name].filter(Boolean).join(" ") ||
    application?.pseudo ||
    application?.email ||
    "Client"
  );
}

function formatApplicationDate(value) {
  if (!value) {
    return "Date non disponible";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(date);
}

function RequestCard({ application, tone }) {
  const badgeLabel = tone === "rejected" ? "Refusée" : "En attente";
  const actionVerb = tone === "rejected" ? "Revoir" : "Ouvrir";
  const actionTarget = tone === "rejected" ? "le dossier" : "la fiche";

  return (
    <article className="admin-list-card admin-record-card admin-request-card">
      <div className="admin-list-copy admin-record-copy">
        <div className="admin-card-topline admin-record-topline">
          <small>{application.request_type || "Demande"}</small>
          <span className={`admin-status-badge admin-status-${tone}`}>{badgeLabel}</span>
        </div>
        <h2>{buildDisplayName(application)}</h2>
        <p>
          {application.email || "Email à préciser"} · {application.language || "Langue à préciser"}
        </p>
        <p className="admin-inline-note">Reçue le {formatApplicationDate(application.created_at)}</p>
      </div>

      <div className="admin-record-actions" aria-label={`Actions pour ${buildDisplayName(application)}`}>
        <Link
          className="button button-primary admin-record-action admin-record-action-primary"
          href={`/admin/${application.id}`}
        >
          <span>{actionVerb}</span>
          <strong>{actionTarget}</strong>
        </Link>
      </div>
    </article>
  );
}

function ClientCard({ application }) {
  return (
    <article className="admin-list-card admin-record-card admin-client-card">
      <div className="admin-list-copy admin-record-copy">
        <div className="admin-card-topline admin-record-topline">
          <small>Client</small>
          <span className="admin-status-badge admin-status-approved">Client</span>
        </div>
        <h2>{buildDisplayName(application)}</h2>
        <p>
          {application.company || "Structure à préciser"} · {application.language || "Langue à préciser"}
        </p>
        <p className="admin-inline-note">
          {application.request_type || "Dossier client"} · Validé le {formatApplicationDate(application.updated_at)}
        </p>
      </div>

      <div className="admin-record-actions" aria-label={`Actions pour ${buildDisplayName(application)}`}>
        <Link
          className="button button-primary admin-record-action admin-record-action-primary"
          href={`/admin/${application.id}`}
        >
          <span>Gérer</span>
          <strong>le client</strong>
        </Link>
        <Link
          className="button button-dark admin-record-action"
          href={`/espace-client/${application.id}?admin_preview=1`}
        >
          <span>Voir</span>
          <strong>l'espace client</strong>
        </Link>
      </div>
    </article>
  );
}

function EmptyState({ title, description }) {
  return (
    <article className="admin-empty-state">
      <strong>{title}</strong>
      <p>{description}</p>
    </article>
  );
}

function AdminSection({ eyebrow, title, note, items, kind }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          <p className="admin-inline-note">{note}</p>
        </div>
      </div>

      <div className="admin-list">
        {items.length > 0 ? (
          items.map((application) =>
            kind === "clients" ? (
              <ClientCard key={application.id} application={application} />
            ) : (
              <RequestCard key={application.id} application={application} tone={kind} />
            )
          )
        ) : kind === "pending_review" ? (
          <EmptyState
            title="Aucune demande en attente."
            description="Les nouvelles inscriptions apparaîtront ici tant qu'elles n'ont pas été traitées."
          />
        ) : kind === "rejected" ? (
          <EmptyState
            title="Aucune demande refusée."
            description="Les dossiers refusés sont conservés ici pour garder un historique propre."
          />
        ) : (
          <EmptyState
            title="Aucun client actif."
            description="Une demande acceptée quitte immédiatement l'attente pour rejoindre cette section."
          />
        )}
      </div>
    </section>
  );
}

export default async function AdminPage(props) {
  await requireOwnerPage();
  const searchParams = await props.searchParams;
  const section = ["produits", "contenus", "maintenance", "archives", "parametres"].includes(searchParams?.section)
    ? searchParams.section
    : searchParams?.status
      ? "archives"
      : "vue";
  const adminClient = createSupabaseAdminClient();
  const maintenanceSettings = await getMaintenanceModeState(adminClient);
  const articles = loadAll();
  const byStatus = (status) => articles.filter((a) => a.status === status).length;

  if (section === "vue" || section === "produits") {
    return (
      <>
        <section className="admin-overview-grid">
          <article className="admin-subpanel">
            <small>Maintenance du site</small>
            <strong>{maintenanceSettings.enabled ? (maintenanceSettings.scope === "partial" ? "Active (partielle)" : "Active") : "Désactivée"}</strong>
            <div className="admin-actions admin-actions-inline"><Link className="button button-dark button-compact" href="/admin?section=maintenance">Gérer</Link></div>
          </article>
          <article className="admin-subpanel">
            <small>Contenus du site</small>
            <strong>{byStatus("published")} publié(s) · {byStatus("draft") + byStatus("review") + byStatus("approved")} en préparation</strong>
            <div className="admin-actions admin-actions-inline"><Link className="button button-dark button-compact" href="/admin?section=contenus">Voir</Link></div>
          </article>
          <article className="admin-subpanel">
            <small>Zero Limit TV</small>
            <strong>Espace éditorial</strong>
            <div className="admin-actions admin-actions-inline"><Link className="button button-dark button-compact" href="/admin/tv">Ouvrir</Link></div>
          </article>
          <article className="admin-subpanel">
            <small>Zero Limit ID</small>
            <strong>Comptes, organisations, invitations</strong>
            <div className="admin-actions admin-actions-inline"><Link className="button button-dark button-compact" href="/owner">Ouvrir la console</Link></div>
          </article>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">Produits</p><h2>Statut des produits</h2><p className="admin-inline-note">Les statuts affichés sur le site public viennent de lib/site/content.js ; Zero Limit AI n’est pas disponible commercialement.</p></div></div>
          <div className="admin-list">
            {PRODUCTS.map((p) => (
              <article className="admin-list-card" key={p.slug}>
                <div className="admin-list-copy"><h2>{p.name}</h2><p>{p.status}</p></div>
              </article>
            ))}
          </div>
        </section>
      </>
    );
  }

  if (section === "maintenance") {
    return <div className="admin-sections"><MaintenanceModeEditor initialSettings={maintenanceSettings} /></div>;
  }

  if (section === "contenus") {
    return (
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><p className="eyebrow">Contenus</p><h2>Articles et ressources</h2><p className="admin-inline-note">Publier = passer `status: published` (avec relecteur, date de vérification et de publication) dans une pull request relue. Aucun contenu n’est public avant cela.</p></div></div>
        <div className="admin-list">
          {articles.map((a) => (
            <article className="admin-list-card" key={a.lang + a.slug}>
              <div className="admin-list-copy">
                <small>{a.lang.toUpperCase()} · {a.category}</small>
                <h2>{a.title}</h2>
                <p>Statut : <strong>{a.status}</strong>{a.problems.length ? ` · à corriger : ${a.problems.join(", ")}` : ""}{a.validUntil ? ` · valable jusqu’au ${a.validUntil}` : ""}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (section === "parametres") {
    const siteContentResult = await adminClient.globalSiteSettings.get();
    const globalMarketResult = await adminClient.globalMarketSettings.get();
    const settings = siteContentResult.ok && Array.isArray(siteContentResult.data) && siteContentResult.data.length > 0 ? normalizeSiteContent(siteContentResult.data[0]?.settings || {}) : undefined;
    const market = globalMarketResult.ok && Array.isArray(globalMarketResult.data) && globalMarketResult.data.length > 0 ? globalMarketResult.data[0]?.settings || {} : {};
    return (
      <div className="admin-sections">
        <SupportChannelsEditor initialSettings={settings?.support} />
        <GlobalMarketEditor initialSettings={market} />
      </div>
    );
  }

  // Archives : dossiers de l'ancienne activité commerciale, conservés en lecture (obligations contractuelles).
  const result = await adminClient.applications.list();
  const applications = result.ok && Array.isArray(result.data) ? result.data : [];
  const activeFilter = ["pending_review", "approved", "rejected"].includes(searchParams?.status) ? searchParams.status : "all";
  const pending = applications.filter((a) => a.status === "pending_review");
  const rejected = applications.filter((a) => a.status === "rejected");
  const approved = applications.filter((a) => a.status === "approved");
  return (
    <div className="admin-sections">
      <p className="admin-inline-note">Archives de l’ancienne activité : aucune nouvelle prestation n’est proposée. Ces dossiers sont conservés pour l’historique et les obligations contractuelles.</p>
      <nav className="admin-filters" aria-label="Filtres des archives">
        {[["all", "Tout"], ["pending_review", "En attente"], ["rejected", "Refusés"], ["approved", "Clients"]].map(([k, l]) => (
          <Link key={k} className={`admin-filter-chip${activeFilter === k ? " is-active" : ""}`} href={k === "all" ? "/admin?section=archives" : `/admin?status=${k}`}>{l}</Link>
        ))}
      </nav>
      {(activeFilter === "all" || activeFilter === "pending_review") && <AdminSection eyebrow="En attente" title="Demandes historiques" note="Demandes reçues avant l’abandon de l’activité." items={pending} kind="pending_review" />}
      {(activeFilter === "all" || activeFilter === "rejected") && <AdminSection eyebrow="Refusés" title="Demandes refusées" note="Conservées pour l’historique." items={rejected} kind="rejected" />}
      {(activeFilter === "all" || activeFilter === "approved") && <AdminSection eyebrow="Clients" title="Anciens clients" note="Accès contractuels conservés." items={approved} kind="clients" />}
    </div>
  );
}
