import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export function generateMetadata() {
  return {
    metadataBase: new URL(process.env.SITE_ORIGIN || "https://zerolimit.agency"),
    title: { default: "Zero Limit — Beyond Every Limit", template: "%s · Zero Limit" },
    description: "Zero Limit construit des produits pour l’esport professionnel : Zero Limit AI et Zero Limit TV.",
    applicationName: "Zero Limit",
    openGraph: { siteName: "Zero Limit", locale: "fr_FR", type: "website" },
    manifest: "/manifest.webmanifest?v=5",
    // Par défaut tout est noindex : seules les pages publiques déclarent explicitement leur indexabilité (lib/seo/meta.js).
    robots: { index: false, follow: false },
    icons: {
      icon: [
        { url: "/favicon.svg?v=5", type: "image/svg+xml" },
        { url: "/favicon-48x48.png?v=5", sizes: "48x48", type: "image/png" },
        { url: "/favicon-32x32.png?v=5", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png?v=5", sizes: "16x16", type: "image/png" }
      ],
      shortcut: [{ url: "/favicon.ico?v=5" }],
      apple: [{ url: "/apple-touch-icon.png?v=5", sizes: "180x180", type: "image/png" }],
      other: [{ rel: "mask-icon", url: "/safari-pinned-tab.svg?v=5", color: "#004CE6" }]
    }
  };
}

export const viewport = { themeColor: "#050508" };

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="site-root">
        <div className="app-root">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
