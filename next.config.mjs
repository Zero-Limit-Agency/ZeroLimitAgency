import { SECURITY_HEADERS } from "./lib/security/headers.mjs";

const tvHost = { type: "host", value: "tv\\.zerolimit\\.agency" };
const tvHeaders = SECURITY_HEADERS.map((header) => header.key !== "Content-Security-Policy" ? header : {
  ...header,
  value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self' https://platform.twitter.com https://platform.x.com; style-src 'self' 'unsafe-inline'; frame-src https://platform.twitter.com https://platform.x.com https://syndication.twitter.com; img-src 'self' data: https://pbs.twimg.com; connect-src 'self' https://platform.twitter.com https://syndication.twitter.com https://cdn.syndication.twimg.com"
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Les articles sont lus sur le disque à l'exécution : les inclure dans les fonctions serveur.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  async rewrites() {
    return { beforeFiles: [
      { source: "/", has: [tvHost], destination: "/tv-release" },
      { source: "/favicon.ico", has: [tvHost], destination: "/tv-site/brand/favicon.ico" }
    ] };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        missing: [tvHost],
        headers: process.env.NODE_ENV === "production"
          ? SECURITY_HEADERS
          : SECURITY_HEADERS.filter((header) => header.key !== "Strict-Transport-Security")
      },
      { source: "/:path*", has: [tvHost], headers: tvHeaders },
      { source: "/preview-tv", headers: tvHeaders }
    ];
  }
};

export default nextConfig;
