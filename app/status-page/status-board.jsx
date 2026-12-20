"use client";
import { useEffect, useState } from "react";

const REFRESH_MS = 30_000;

function since(iso, now) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 5) return "à l'instant";
  if (s < 60) return `il y a ${s} s`;
  return `il y a ${Math.round(s / 60)} min`;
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
          <div>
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
            </li>
          ))}
        </ul>
        <p className="st-note">
          Ces états viennent de vérifications automatiques réelles, faites au moment de l’affichage. Aucun historique n’est encore
          conservé. Un problème ? <a href="mailto:contact@zerolimit.agency">contact@zerolimit.agency</a>
        </p>
      </main>
      <footer className="st-foot">Beyond Every Limit</footer>
    </div>
  );
}
