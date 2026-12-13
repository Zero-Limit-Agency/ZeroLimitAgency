"use client";

import { BrandMark } from "@/components/zero-limit-brand";
import { Icon } from "@/components/shared/icons";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

import { LogoutButton } from "@/components/auth/logout-button";

// Écosystème de produits : l'administration ne présente plus d'activité de prestations. Les dossiers de l'ancienne
// activité sont regroupés dans « Archives » (lecture et accès contractuels conservés).
const navigation = [
  { href: "/admin", label: "Vue générale", icon: "layers", match: (path, status, section) => path === "/admin" && !section && !status },
  { href: "/admin?section=produits", label: "Produits", icon: "layers", match: (path, status, section) => path === "/admin" && section === "produits" },
  { href: "/admin/tv", label: "Zero Limit TV", icon: "play", match: path => path === "/admin/tv" },
  { href: "/admin?section=contenus", label: "Contenus", icon: "calendar", match: (path, status, section) => path === "/admin" && section === "contenus" },
  { href: "/admin?section=maintenance", label: "Maintenance", icon: "settings", match: (path, status, section) => path === "/admin" && section === "maintenance" },
  { href: "/owner", label: "Comptes et accès", icon: "users", match: path => path.startsWith("/owner") },
  { href: "/admin?section=archives", label: "Archives (ancienne activité)", icon: "chart", match: (path, status, section) => (path === "/admin" && (section === "archives" || Boolean(status))) || /^\/admin\/[0-9a-f-]{36}$/i.test(path) },
  { href: "/admin?section=parametres", label: "Paramètres", icon: "settings", match: (path, status, section) => path === "/admin" && section === "parametres" }
];

function getContext(pathname, searchParams) {
  const section = searchParams.get("section");
  if (["/admin/tv", "/admin/produits"].includes(pathname)) return { title: { "/admin/tv": "Zero Limit TV · espace éditorial", "/admin/produits": "Mes produits" }[pathname], description: "", actions: [] };
  if (pathname !== "/admin") {
    return { title: "Archive : dossier de l’ancienne activité", description: "Conservé pour l’historique et les obligations contractuelles. Aucune nouvelle prestation n’est proposée.", actions: [{ href: "/admin?section=archives", label: "Retour aux archives" }] };
  }
  const titles = {
    produits: ["Produits", "Zero Limit AI et Zero Limit TV : statut et accès ; comptes gérés par l’infrastructure d’identité."],
    contenus: ["Contenus", "Articles, ressources et actualités du site : statut éditorial, sans publication automatique."],
    maintenance: ["Maintenance", "État du site public, portée, prévisualisation explicite pour le propriétaire."],
    archives: ["Archives", "Dossiers de l’ancienne activité commerciale, conservés en lecture."],
    parametres: ["Paramètres", "Canaux de support et réglages hérités."]
  };
  const [title, description] = titles[section] || ["Vue générale", "État de l’écosystème Zero Limit."];
  return { title, description, actions: [] };
}

export function AdminShell({ children, adminEmail, access }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const status = searchParams.get("status");
  const section = searchParams.get("section");
  const context = getContext(pathname, searchParams);

  return (
    <main className="zl-current admin-shell admin-unified-shell">
      <button className="admin-mobile-menu-button" type="button" aria-expanded={open} aria-controls="admin-sidebar" onClick={() => setOpen((value) => !value)}>
        <Icon name={open ? "close" : "menu"} size={18} /> Menu
      </button>
      <aside id="admin-sidebar" className={`admin-sidebar${open ? " is-open" : ""}`}>
        <div className="admin-sidebar-brand"><BrandMark /><span>Administration</span></div>
        <nav className="admin-sidebar-nav" aria-label="Navigation administration">
          {(access.owner ? navigation : [
            ...(access.products.ai ? [{ href: "/admin/produits", label: "Mes produits", icon: "layers", match: path => path === "/admin/produits" }] : []),
            ...navigation.filter(item => item.href === "/admin/tv" && access.products.tv)
          ]).map((item) => {
            const active = item.match(pathname, status, section);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`admin-sidebar-link${active ? " is-active" : ""}`} onClick={() => setOpen(false)}><Icon name={item.icon} size={19} />{item.label}</Link>;
          })}
        </nav>
        <div className="admin-sidebar-footer"><Link href={access.owner ? "/" : "https://tv.zerolimit.agency"} className="admin-sidebar-link"><Icon name="external" size={18} /> Site public</Link></div>
      </aside>
      <section className="admin-frame admin-unified-frame">
        <header className="admin-header admin-unified-header">
          <div>
            <nav className="admin-breadcrumb" aria-label="Fil d’Ariane"><Link href={access.home}>Admin</Link><span>/</span><span>{context.title}</span></nav>

            <h1>{context.title}</h1>
            {context.description && <p className="admin-lead">{context.description}</p>}
          </div>
          <div className="admin-header-actions"><span className="admin-profile-pill">{adminEmail || "Admin"}</span>{context.actions.map((action) => <Link key={action.href} className="button button-dark" href={action.href}>{action.label}</Link>)}<LogoutButton label="Se déconnecter" /></div>
        </header>
        {children}
      </section>
    </main>
  );
}
