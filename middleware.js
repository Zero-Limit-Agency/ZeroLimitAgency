import { NextResponse } from "next/server";
import { hasTrustedMutationOrigin } from "@/lib/security/csrf-origin";
import { tvNotFound } from "@/lib/tv-not-found";
import { TV_HOST as TV_HOST_NAME, isTvHost } from "@/lib/tv-host";
import { createPreviewValidator } from "@/lib/preview-validator";
import { createMaintenanceReader } from "@/lib/maintenance-state";
import { decideGate, isAlwaysOpen, isStaticAsset, RETRY_AFTER_SECONDS } from "@/lib/site-gate";
import { maintenanceHtml } from "@/lib/maintenance-html";
import { isGone } from "@/lib/seo/migration.mjs";
import { PREVIEW_COOKIE, verifyPreviewToken } from "@/lib/preview-cookie";
import { isStatusHost } from "@/lib/status/checks";
import { botRobots, botSitemap, isBotHost, routeBotPath } from "@/lib/bot-host";
import { indexable } from "@/lib/seo/meta";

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
  // Les routes de statut s'authentifient par jeton secret (tâche planifiée, bot Discord), pas par cookie.
  return !["/api/billing/stripe/webhook", "/api/status/record", "/api/status/heartbeat"].includes(request.nextUrl.pathname);
}

const readMaintenance = createMaintenanceReader();
const validatePreview = createPreviewValidator();

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  if (path === "/tv-release") return new NextResponse(null, { status: 404 });

  // status.zerolimit.agency : page de statut publique, en lecture seule, jamais soumise à la maintenance du site.
  if (isStatusHost(request)) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (path === "/") return NextResponse.rewrite(new URL("/status-page", request.url));
    if (path === "/robots.txt") {
      return new NextResponse("User-agent: *\nAllow: /\nDisallow: /api/\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    if (path === "/api/status/summary" || path.startsWith("/_next/") || path.startsWith("/tv-site/brand/") || path === "/assets/logo.jpg" || TV_INSTALL_ASSETS.has(path)) {
      return NextResponse.next();
    }
    return new NextResponse(null, { status: 404 });
  }
  // La route interne de statut ne s'atteint que par la réécriture de l'hôte status.
  if (path === "/status-page" || path.startsWith("/status-page/")) return new NextResponse(null, { status: 404 });

  // bot.zerolimit.agency : pages publiques du bot Discord (app/discord), en lecture seule, jamais soumises à la maintenance.
  if (isBotHost(request)) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const route = routeBotPath(path);
    if (route.type === "rewrite") return NextResponse.rewrite(new URL(route.path, request.url));
    if (route.type === "redirect") {
      const target = request.nextUrl.clone();
      target.pathname = route.path;
      return NextResponse.redirect(target, 308);
    }
    if (route.type === "robots") return new NextResponse(botRobots(indexable()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    if (route.type === "sitemap") return new NextResponse(botSitemap(indexable()), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
    if (route.type === "next") return NextResponse.next();
    return new NextResponse(null, { status: 404 });
  }

  if (isTvHost(request)) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    // Lisibilité machine (SEO) : robots.txt, sitemap.xml, rss.xml et /p/<id> sont servis par app/tv-seo (hôte TV uniquement).
    if (path === "/robots.txt" || path === "/sitemap.xml" || path === "/rss.xml" || /^\/p\/\d{5,25}$/.test(path)) {
      return NextResponse.rewrite(new URL(`/tv-seo${path}`, request.url));
    }
    if (path === "/" || path === "/api/public/tv" || path.startsWith("/tv-site/") || TV_INSTALL_ASSETS.has(path)) return NextResponse.next();
    if (path === "/api" || path.startsWith("/api/")) return new NextResponse(null, { status: 404 });
    return tvNotFound({ head: request.method === "HEAD" });
  }

  // Les routes TV internes ne sont jamais joignables directement depuis le site principal (elles ne s'atteignent que par la réécriture de l'hôte TV).
  // Après une réécriture depuis l'hôte TV, Next remplace l'en-tête Host mais conserve l'hôte d'origine dans x-forwarded-host
  // (renseigné par la plateforme). Ces routes ne servent que des données publiques de TV : au pire, un en-tête usurpé
  // exposerait le même contenu public.
  if ((path === "/tv-seo" || path.startsWith("/tv-seo/")) && request.headers.get("x-forwarded-host")?.toLowerCase().split(":")[0] !== TV_HOST_NAME) {
    return new NextResponse(null, { status: 404 });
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
      const previewToken = request.cookies.get(PREVIEW_COOKIE)?.value;
      // 1) signature + expiration + époque ; 2) l'utilisateur est toujours connecté et administrateur (contrôle serveur).
      const previewValid = Boolean(previewToken)
        && await verifyPreviewToken(previewToken, process.env.PREVIEW_COOKIE_SECRET, maintenance.previewEpoch)
        && await validatePreview({ origin: request.nextUrl.origin, cookieHeader: request.headers.get("cookie"), token: previewToken });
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
