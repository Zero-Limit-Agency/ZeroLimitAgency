// Cookie de prévisualisation du nouveau site pendant la maintenance. Signé (HMAC-SHA-256, WebCrypto : fonctionne
// dans le middleware edge et dans Node), court (1 h), délivré uniquement par /api/admin/preview à un propriétaire.
// Il ne désactive JAMAIS la maintenance : il n'affecte que le navigateur qui le porte.
export const PREVIEW_COOKIE = "zl_site_preview";
// 30 min : borne maximale d'un privilège conservé après retrait de droits ; la révocation immédiate passe par
// l'époque (previewEpoch, stockée avec l'état de maintenance) : l'incrémenter invalide tous les cookies émis.
export const PREVIEW_TTL_SECONDS = 1800;
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function sign(payload, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}
const usableSecret = (secret) => typeof secret === "string" && secret.length >= 32;
export async function createPreviewToken(userId, secret, epoch = 0, now = Date.now()) {
  if (!usableSecret(secret) || !/^[0-9a-f-]{36}$/i.test(String(userId))) throw new Error("Prévisualisation non configurée.");
  const payload = `v2.${userId}.${Math.max(0, Math.trunc(epoch))}.${Math.floor(now / 1000) + PREVIEW_TTL_SECONDS}`;
  return `${payload}.${await sign(payload, secret)}`;
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export async function verifyPreviewToken(token, secret, epoch = 0, now = Date.now()) {
  if (!usableSecret(secret) || typeof token !== "string" || token.length > 200) return false;
  const m = /^(v2\.[0-9a-f-]{36}\.(\d{1,9})\.(\d{9,12}))\.([0-9a-f]{64})$/i.exec(token);
  if (!m || Number(m[3]) * 1000 < now) return false;
  if (Number(m[2]) !== Math.max(0, Math.trunc(epoch))) return false; // révoqué
  return timingSafeEqual(await sign(m[1], secret), m[4].toLowerCase());
}
// Identifiant de l'utilisateur porté par le jeton (sans valider la signature : à utiliser après verifyPreviewToken).
export function tokenUserId(token) {
  const m = /^v2\.([0-9a-f-]{36})\./i.exec(String(token || ""));
  return m ? m[1].toLowerCase() : "";
}
