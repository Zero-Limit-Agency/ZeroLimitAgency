import { NextResponse } from "next/server";
import { hasTrustedMutationOrigin } from "@/lib/security/csrf-origin";
import { tvNotFound } from "@/lib/tv-not-found";
import { isTvHost } from "@/lib/tv-host";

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

export function middleware(request) {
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

  const response = NextResponse.next();

  if (path.startsWith("/api/admin") || path.startsWith("/api/client") || path.startsWith("/api/auth")) {
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/tv-release",
    { source: "/:path*", has: [{ type: "host", value: "tv\\.zerolimit\\.agency" }] }
  ]
};
