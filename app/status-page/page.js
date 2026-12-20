import { currentStatus } from "@/lib/status/probes";
import { indexable } from "@/lib/seo/meta";
import { StatusBoard } from "./status-board";
import "./status.css";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Statut des services · Zero Limit" },
  description: "État en temps réel des services Zero Limit : site, Zero Limit TV, connexion, données et Zero Limit AI.",
  alternates: { canonical: "https://status.zerolimit.agency/" },
  openGraph: { title: "Statut des services · Zero Limit", siteName: "Zero Limit", url: "https://status.zerolimit.agency/", type: "website" },
  robots: indexable() ? { index: true, follow: false } : { index: false, follow: false }
};

export default async function StatusPage() {
  const initial = await currentStatus();
  return <StatusBoard initial={initial} />;
}
