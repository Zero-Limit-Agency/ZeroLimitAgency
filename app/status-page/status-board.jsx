"use client";
import { useEffect, useState } from "react";

const REFRESH_MS = 30_000;
const DAY_LABEL = { operational: "Aucun incident", maintenance: "Maintenance", degraded: "Ralentissements", outage: "Panne", nodata: "Pas de données" };

function since(iso, now) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 5) return "à l'instant";
  if (s < 60) return `il y a ${s} s`;
  return `il y a ${Math.round(s / 60)} min`;
}
const fmt = (iso) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const fmtDay = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
function duration(a, b) {
  const m = Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}

const fmtSeconds = (ms) => `${(ms / 1000).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
function briefText(e) {
  if (e.state === "outage") return "une seule vérification sans réponse correcte";
  return `une seule vérification lente${typeof e.ms === "number" ? ` (réponse en ${fmtSeconds(e.ms)})` : ""}`;
}

function Bars({ data }) {
  if (!data) return null;
  return (
    <div className="st-bars-wrap">
      <ol className="st-bars" aria-label="Disponibilité sur 90 jours">
        {data.bars.map((b) => (
          <li key={b.day} className={`st-bar st-b-${b.state}`} title={`${fmtDay(b.day)} : ${DAY_LABEL[b.state]}`}>
            <span className="st-sr">{fmtDay(b.day)} : {DAY_LABEL[b.state]}</span>
          </li>
        ))}
      </ol>
      <div className="st-bars-legend" aria-hidden="true">
        <span>Il y a 90 jours</span>
        <span>{data.uptime == null ? "Mesures en cours" : `${data.uptime.toLocaleString("fr-FR")} % de disponibilité`}</span>
        <span>Aujourd’hui</span>
      </div>
    </div>
  );
}

export function StatusBoard({ initial }) {
  const [data, setData] = useState(initial);
  const [now, setNow] = useState(() => Date.now());
  const [stale, setStale] = useState(false);

  useEffect(() => {
    let alive = true;
    async function refresh() {
      try {
        const res = await fetch("/api/status/summary", { cache: "no-store" });
        if (!res.ok) throw new Error();
        const next = await res.json();
        if (alive) { setData(next); setStale(false); }
      } catch {
        if (alive) setStale(true);
      }
    }
    const poll = setInterval(refresh, REFRESH_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { alive = false; clearInterval(poll); clearInterval(tick); document.removeEventListener("visibilitychange", onVisible); };
  }, []);

  const history = data.history || { available: false, components: {}, incidents: [] };
  const brief = history.brief || [];

  return (
    <div className="st-root">
      <header className="st-head">
        <a className="st-brand" href="https://zerolimit.agency" aria-label="Zero Limit — site principal">
          <img src="/assets/logo.jpg" alt="" width="40" height="40" />
          <span>Zero Limit <b>Status</b></span>
        </a>
      </header>
      <main className="st-main">
        <section className={`st-banner st-${data.overall.state}`} aria-labelledby="st-overall">
          <span className="st-dot" aria-hidden="true" />
          <div className="st-banner-text">
            <h1 id="st-overall">{data.overall.message}</h1>
            <p role="status" aria-live="polite">
              Dernière vérification {since(data.checkedAt, now)}
              {stale ? " · actualisation impossible, nouvel essai dans 30 s" : " · actualisation automatique toutes les 30 s"}
            </p>
          </div>
        </section>
        <h2 className="st-title">Services</h2>
        <ul className="st-list">
          {data.components.map((c) => (
            <li key={c.id} className={`st-item st-${c.state}`}>
              <div className="st-row">
                <div className="st-info">
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                  {c.host ? <p className="st-host">{c.host}</p> : null}
                </div>
                <div className="st-state">
                  <span className="st-dot" aria-hidden="true" />
                  <strong>{c.label}</strong>
                  {typeof c.ms === "number" ? <span className="st-ms">{c.ms} ms</span> : null}
                </div>
              </div>
              {history.available && c.state !== "paused" && c.state !== "upcoming" ? <Bars data={history.components[c.id]} /> : null}
            </li>
          ))}
        </ul>

        <h2 className="st-title st-title-gap">Incidents récents</h2>
        {!history.available ? (
          <p className="st-empty">L’historique sera disponible après l’activation de l’enregistrement des vérifications.</p>
        ) : history.incidents.length === 0 ? (
          <p className="st-empty">Aucun incident sur les 90 derniers jours.</p>
        ) : (
          <ul className="st-incidents">
            {history.incidents.map((i) => (
              <li key={i.id} className={`st-incident st-${i.resolvedAt ? "operational" : i.state}`}>
                <span className="st-dot" aria-hidden="true" />
                <div>
                  <h3>{i.name} : {i.state === "outage" ? "panne" : "ralentissements"}</h3>
                  <p>
                    Début {fmt(i.startedAt)}
                    {i.resolvedAt ? ` · rétabli ${fmt(i.resolvedAt)} · durée ${duration(i.startedAt, i.resolvedAt)}` : " · en cours"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {brief.length > 0 ? (
          <>
            <h2 className="st-title st-title-gap">Perturbations passagères</h2>
            <p className="st-explain">
              Une seule vérification lente ou sans réponse suffit à colorer la barre du jour. Sans confirmation par une deuxième vérification de suite, ce n’est pas un incident.
            </p>
            <ul className="st-incidents">
              {brief.map((e) => (
                <li key={e.id} className={`st-incident st-${e.state}`}>
                  <span className="st-dot" aria-hidden="true" />
                  <div>
                    <h3>{e.names.join(", ")} : {e.state === "outage" ? "indisponibilité passagère" : "ralentissement passager"}</h3>
                    <p>{fmt(e.at)} · {briefText(e)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <p className="st-note">
          Vérifications automatiques réelles toutes les 5 minutes ; un incident est ouvert après deux vérifications défaillantes
          consécutives. Heures affichées en heure de Paris. Un problème ? <a href="mailto:contact@zerolimit.agency">contact@zerolimit.agency</a>
        </p>
      </main>
      <footer className="st-foot">Beyond Every Limit</footer>
    </div>
  );
}
