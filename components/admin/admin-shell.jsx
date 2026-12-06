"use client";

import { BrandMark } from "@/components/zero-limit-brand";
import { Icon } from "@/components/marketing/icons";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

import { LogoutButton } from "@/components/auth/logout-button";

const navigation = [
  { href: "/admin/tv", label: "Zero Limit TV", icon: "play", match: path => path === "/admin/tv" },
  { href: "/admin", label: "Vue d’ensemble", icon: "layers", match: (path, status, section) => path === "/admin" && !status && !section },
  { href: "/admin?status=pending_review", label: "Demandes", icon: "calendar", match: (path, status) => (path === "/admin" && ["pending_review", "rejected"].includes(status)) || (/^\/admin\/[0-9a-f-]{36}$/i.test(path)) },
  { href: "/admin?status=approved", label: "Clients", icon: "users", match: (path, status) => path === "/admin" && status === "approved" },
  { href: "/admin/formations", label: "Formation YouTube", icon: "play", match: (path) => path.startsWith("/admin/formations") },
  { href: "/admin/dropmap", label: "DropMap", icon: "chart", match: (path) => path.startsWith("/admin/dropmap") },
  { href: "/admin?section=parametres", label: "Paramètres", icon: "settings", match: (path, status, section) => path === "/admin" && section === "parametres" }
];

function getContext(pathname, searchParams) {
  const section = searchParams.get("section");
  const status = searchParams.get("status");

  if (pathname.startsWith("/admin/formations")) {
    return {
      title: "Catalogue formation",
      description: "Programme, packs, modules, leçons, ressources, accès et preview dans le shell admin unique.",
      actions: [{ href: "/learn-youtube/espace", label: "Preview formation" }]
    };
  }

  if (pathname.startsWith("/admin/dropmap")) {
    return {
      title: "Réglages DropMap",
      description: "Pilotez la visibilité confidentielle, la maintenance et l’accès public de DropMap depuis le même admin.",
      actions: [{ href: "/dropmap?admin_preview=1", label: "Preview DropMap" }]
    };
  }

  if (["/admin/tv","/admin/produits"].includes(pathname)) return { title: {"/admin/tv":"Espace éditorial", "/admin/produits":"Mes produits"}[pathname], description: "", actions: [] };

  if (pathname !== "/admin") {
    return {
      title: "Détail candidature ou client",
      description: "Revue, statut, actions client et ressources internes dans la zone centrale de l’administration.",
      actions: [{ href: "/admin", label: "Retour liste" }]
    };
  }

  if (section === "parametres") {
    return {
      title: "Paramètres globaux",
      description: "Maintenance, visibilité Learn YouTube, CTA public, support et contenus éditables.",
      actions: [{ href: "/admin", label: "Vue d’ensemble" }]
    };
  }

  if (status === "approved") {
    return {
      title: "Clients actifs",
      description: "Dossiers validés, accès, collaboration et espaces clients administrables.",
      actions: []
    };
  }

  return {
    title: "Zero Limit Admin",
    description: "Vue d’ensemble des demandes, clients, formations, réglages et opérations internes.",
    actions: []
  };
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
