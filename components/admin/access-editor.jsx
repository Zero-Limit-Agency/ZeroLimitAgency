"use client";
import { useEffect, useState } from "react";
import { productPermissions } from "@/lib/auth/product-permissions";

const defaults = { tv: ["read", "publish", "remove"], ai: [] };
const fresh = {
  product: "tv",
  permissions: defaults.tv,
  email: "",
  invite: false,
};

export function AccessEditor() {
  const [form, set] = useState(fresh);
  const [data, setData] = useState(null);
  const [notice, message] = useState("");
  const [error, fail] = useState("");
  const [busy, lock] = useState(false);
  async function load() {
    const response = await fetch("/api/admin/acces", { cache: "no-store" });
    if (!response.ok) throw new Error("Impossible de charger les accès.");
    setData(await response.json());
  }
  useEffect(() => {
    load().catch((e) => fail(e.message));
  }, []);
  async function save(changes) {
    if (busy) return;
    lock(true);
    fail("");
    message("");
    try {
      const response = await fetch("/api/admin/acces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      set(fresh);
      message("Accès enregistrés.");
      await load();
    } catch (e) {
      fail(e.message);
    } finally {
      lock(false);
    }
  }
  return (
    <div className="admin-sections">
      <form
        className="admin-panel"
        onSubmit={(e) => {
          e.preventDefault();
          save(form);
        }}
      >
        <h2>{form.userId ? "Modifier la délégation" : "Attribuer un accès"}</h2>
        <fieldset disabled={busy} className="zl-grants">
          {form.userId ? (
            <p>Compte {form.userId}</p>
          ) : (
            <label>
              Adresse du collaborateur
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => set({ ...form, email: e.target.value })}
              />
            </label>
          )}
          <label>
            Produit
            <select
              disabled={!!form.userId}
              value={form.product}
              onChange={(e) =>
                set({
                  ...form,
                  product: e.target.value,
                  permissions: defaults[e.target.value],
                })
              }
            >
              <option value="tv">Zero Limit TV</option>
              <option value="ai">Zero Limit AI</option>
            </select>
          </label>
          {Object.entries(productPermissions[form.product]).map(
            ([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={form.permissions.includes(key)}
                  disabled={form.product === "tv" && key === "read"}
                  onChange={(e) =>
                    set({
                      ...form,
                      permissions: e.target.checked
                        ? [...form.permissions, key]
                        : form.permissions.filter((p) => p !== key),
                    })
                  }
                />
                {label}
              </label>
            ),
          )}
          {!form.userId && (
            <label>
              <input
                type="checkbox"
                checked={form.invite}
                onChange={(e) => set({ ...form, invite: e.target.checked })}
              />
              Inviter par e-mail si le compte est nouveau
            </label>
          )}
          <button
            className="button button-primary"
            disabled={!form.permissions.length}
          >
            Enregistrer les accès
          </button>
          {form.userId && (
            <button
              type="button"
              className="button button-dark"
              onClick={() => set(fresh)}
            >
              Annuler
            </button>
          )}
        </fieldset>
      </form>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {data ? (
        <>
          <section className="admin-panel">
            <h2>Délégations par compte</h2>
            {!data.accounts.length && <p>Aucune délégation.</p>}
            {data.accounts.map((row) => (
              <article
                className="admin-subpanel"
                key={row.user_id + row.product}
              >
                <strong>
                  {row.user_id} · {row.product.toUpperCase()}
                </strong>
                <p>
                  {row.permissions
                    .map((p) => productPermissions[row.product]?.[p])
                    .join(" · ")}
                </p>
                <button
                  className="button button-dark"
                  disabled={busy}
                  onClick={() =>
                    set({
                      userId: row.user_id,
                      product: row.product,
                      permissions: row.permissions,
                    })
                  }
                >
                  Modifier
                </button>
                <button
                  className="button button-dark"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Révoquer les accès de ce compte à ce produit ?",
                      )
                    )
                      save({
                        userId: row.user_id,
                        product: row.product,
                        permissions: [],
                      });
                  }}
                >
                  Révoquer
                </button>
              </article>
            ))}
          </section>
          <section className="admin-panel">
            <h2>Journal des actions</h2>
            <ul>
              {data.journal.map((event, i) => (
                <li key={i}>
                  {new Date(event.created_at).toLocaleString("fr-FR")} ·{" "}
                  {event.action} · {event.actor_user_id} · {event.resource_id}
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        !error && <p role="status">Chargement des délégations…</p>
      )}
    </div>
  );
}
