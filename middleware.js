import { NextResponse } from "next/server";
import { hasTrustedMutationOrigin } from "@/lib/security/csrf-origin";
import { tvNotFound } from "@/lib/tv-not-found";
import { isTvHost } from "@/lib/tv-host";
import { decideGate, isAlwaysOpen, isStaticAsset, RETRY_AFTER_SECONDS } from "@/lib/site-gate";
import { maintenanceHtml } from "@/lib/maintenance-html";
import { isGone } from "@/lib/seo/migration.mjs";
import { normalizeMaintenanceSettings, MAINTENANCE_MODE_KEY } from "@/lib/maintenance";
import { PREVIEW_COOKIE, verifyPreviewToken } from "@/lib/preview-cookie";

const TV_INSTALL_ASSETS = new Set([
  "/favicon.ico", "/favicon.svg", "/favicon-16x16.png", "/favicon-32x32.png", "/favicon-48x48.png",
  "/apple-touch-icon.png", "/safari-pinned-tab.svg",
  "/icon-192.png", "/icon-512.png", "/icon-maskable-192.png", "/icon-maskable-512.png",
]);

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function isSameOrigin(request) {
  return hasTrustedMutationOrigin({
    origin: request.headers.get("origin"),
    referer: request.headers.get("referer"),
    host: request.headers.get("host")
  });
}

function requiresBrowserOriginCheck(request) {
  if (!request.nextUrl.pathname.startsWith("/api/")) return false;
  if (!MUTATING_METHODS.has(request.method)) return false;

  // Stripe authenticates the exact raw body and is not a cookie-authenticated
  // browser endpoint. Requiring browser headers would reject legitimate hooks.
  return request.nextUrl.pathname !== "/api/billing/stripe/webhook";
}

// Lecture de l'état de maintenance (service role, côté serveur uniquement). Cache court ; en cas d'échec on conserve
// la dernière valeur connue pendant 5 minutes puis on laisse passer (le site est statique, la base n'est pas critique).
let cached = { at: 0, value: normalizeMaintenanceSettings({}) };
async function readMaintenance() {
  const now = Date.now();
  if (now - cached.at < 15_000) return cached.value;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL; // NEXT_PUBLIC_* est figée au build ; SUPABASE_URL (optionnelle) la remplace à l’exécution
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return cached.value;
  try {
    const res = await fetch(`${url}/rest/v1/global_site_settings?key=eq.${MAINTENANCE_MODE_KEY}&select=settings&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(1500)
    });
    if (!res.ok) throw new Error("status");
    const rows = await res.json();
    cached = { at: now, value: normalizeMaintenanceSettings(rows?.[0]?.settings || {}) };
  } catch {
    if (now - cached.at > 300_000) cached = { at: now, value: normalizeMaintenanceSettings({}) };
  }
  return cached.value;
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  if (path === "/tv-release") return new NextResponse(null, { status: 404 });

  if (isTvHost(request)) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (path === "/" || path === "/api/public/tv" || path.startsWith("/tv-site/") || TV_INSTALL_ASSETS.has(path)) return NextResponse.next();
    if (path === "/api" || path.startsWith("/api/")) return new NextResponse(null, { status: 404 });
    return tvNotFound({ head: request.method === "HEAD" });
  }

  if (requiresBrowserOriginCheck(request) && !isSameOrigin(request)) {
    return NextResponse.json(
      {
        success: false,
        error: "Origine de requête non autorisée."
      },
      { status: 403 }
    );
  }

  // Contenus définitivement retirés de l'ancienne activité : 410 Gone (avant la maintenance, pour un signal stable aux moteurs).
  if (!path.startsWith("/api/") && isGone(path)) {
    return new NextResponse("<!doctype html><meta charset=utf-8><title>Page retirée · Zero Limit</title><h1>Cette page n’existe plus.</h1><p><a href=\"/\">Retour à Zero Limit</a></p>", {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" }
    });
  }

  // Porte de maintenance : s'applique à tous les visiteurs (connectés, administrateurs compris) sauf prévisualisation
  // explicite ; l'authentification, l'administration et les API restent toujours accessibles.
  if (!path.startsWith("/api/") && !isStaticAsset(path) && !isAlwaysOpen(path)) {
    const maintenance = await readMaintenance();
    if (maintenance.enabled) {
      const previewValid = await verifyPreviewToken(request.cookies.get(PREVIEW_COOKIE)?.value, process.env.PREVIEW_COOKIE_SECRET);
      if (decideGate({ pathname: path, maintenance, previewValid }) === "maintenance") {
        // Réponse directe : un rewrite ne peut pas changer le statut HTTP (il faut un vrai 503).
        return new NextResponse(request.method === "HEAD" ? null : maintenanceHtml(maintenance), {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": String(RETRY_AFTER_SECONDS), "Cache-Control": "private, no-store" }
        });
      }
    }
  }

  const response = NextResponse.next();

  if (path.startsWith("/api/admin") || path.startsWith("/api/client") || path.startsWith("/api/auth")) {
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"]
};
