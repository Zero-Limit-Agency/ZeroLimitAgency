import { timingSafeEqual } from "node:crypto";
// Comparaison en temps constant d'un jeton Bearer avec un secret d'environnement (au moins 32 caractères).
export function bearerMatches(header, secret) {
  if (typeof secret !== "string" || secret.length < 32 || typeof header !== "string") return false;
  const m = /^Bearer (.+)$/.exec(header);
  if (!m) return false;
  const a = Buffer.from(m[1]), b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
