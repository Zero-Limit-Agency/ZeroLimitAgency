import "server-only";
import { MAINTENANCE_MODE_KEY } from "@/lib/maintenance";
import { getTvMaintenance, listTvPosts } from "@/lib/tv-store";
import { collectStatus, createStatusCache } from "@/lib/status/checks";
import { discordLastSeen } from "@/lib/status/store";

// Sondes réelles. Lecture seule ; la clé de service ne quitte jamais le serveur.
const env = process.env;
const url = () => env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;

async function siteMaintenance() {
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url() || !key) throw new Error("config");
  const res = await fetch(`${url()}/rest/v1/global_site_settings?key=eq.${MAINTENANCE_MODE_KEY}&select=settings&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store"
  });
  if (!res.ok) throw new Error("status");
  const rows = await res.json();
  return rows?.[0]?.settings?.enabled === true;
}

async function authHealth() {
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url() || !key) throw new Error("config");
  const res = await fetch(`${url()}/auth/v1/health`, { headers: { apikey: key }, cache: "no-store" });
  return res.ok;
}

export const PROBES = { siteMaintenance, tvMaintenance: getTvMaintenance, tvPosts: listTvPosts, authHealth, discordLastSeen };
export const freshStatus = () => collectStatus(PROBES);
export const currentStatus = createStatusCache(freshStatus);
