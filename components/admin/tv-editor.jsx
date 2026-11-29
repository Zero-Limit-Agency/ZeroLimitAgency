"use client";

import { useEffect, useState } from "react";

async function tvRequest(method, body, signal) {
  const response = await fetch("/api/admin/tv", {
    method, signal, cache: "no-store",
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error || "Cette action TV a échoué.");
  return result;
}

export function TvEditor() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    tvRequest("GET", null, controller.signal).then(setData).catch((failure) => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, []);

  async function change(method, payload) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await tvRequest(method, payload);
      if (method === "PATCH") {
        setData((current) => ({ ...current, maintenance: result.maintenance }));
        setMessage(result.maintenance ? "Maintenance TV activée." : "Maintenance TV désactivée.");
      } else if (method === "POST") {
        const post = result.post;
        setData((current) => ({
          ...current,
          posts: [post, ...current.posts.filter((item) => item.tweet_id !== post.tweet_id)]
            .sort((left, right) => Date.parse(right.published_at) - Date.parse(left.published_at))
            .slice(0, 60)
        }));
        setUrl("");
        setMessage("Publication ajoutée au fil TV.");
      } else {
        setData((current) => ({ ...current, posts: current.posts.filter((post) => post.tweet_id !== payload.id) }));
        setMessage("Publication retirée du fil TV.");
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-panel" id="zero-limit-tv" aria-labelledby="tv-admin-title">
      <div className="admin-panel-heading">
        <div>
          <h2 id="tv-admin-title">Zero Limit TV</h2>
          <p className="admin-inline-note">Colle un lien public de @Z0LimitTV pour l’ajouter au fil.</p>
        </div>
      </div>
      {data ? (
        <>
          <div className="admin-actions">
            <button className="button button-dark" type="button" disabled={busy}
              onClick={() => change("PATCH", { enabled: !data.maintenance })}>
              {data.maintenance ? "Désactiver la maintenance TV" : "Activer la maintenance TV"}
            </button>
            <span className="admin-inline-note">{data.maintenance ? "TV en maintenance" : "TV ouverte au public"}</span>
          </div>
          <form className="admin-meta-grid" onSubmit={(event) => {
            event.preventDefault();
            change("POST", { url });
          }}>
            <label className="auth-field admin-field-full">
              <span>Lien de la publication X</span>
              <input type="url" required value={url} maxLength={500} placeholder="https://x.com/Z0LimitTV/status/…"
                onChange={(event) => setUrl(event.target.value.split("?")[0].split("#")[0])} />
            </label>
            <button type="submit" className="button button-primary" disabled={busy}>Ajouter au fil</button>
          </form>
          <ul className="admin-list">
            {data.posts.map((post) => (
              <li className="admin-subpanel" key={post.tweet_id}>
                <a href={`https://x.com/Z0LimitTV/status/${post.tweet_id}`}>{post.excerpt || `Publication ${post.tweet_id}`}</a>
                <div className="admin-actions">
                  <button className="button button-dark button-compact" type="button" disabled={busy}
                    onClick={() => {
                      if (window.confirm("Retirer cette publication du fil Zero Limit TV ?")) change("DELETE", { id: post.tweet_id });
                    }}>Retirer</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : error ? null : <p role="status">Chargement de Zero Limit TV…</p>}
      {message ? <p role="status" className="form-note form-note-success">{message}</p> : null}
      {error ? <p role="alert" className="form-note form-note-error">{error}</p> : null}
    </section>
  );
}
