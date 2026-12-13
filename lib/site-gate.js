// Porte d'accès du site public : décision PURE (sans accès réseau ni session), utilisée par le middleware.
// Principe : la maintenance s'applique à tout visiteur, connecté ou non, administrateur compris ; seule une
// prévisualisation explicite (cookie signé, voir lib/preview-cookie.js) permet à un propriétaire de voir le site.
// L'administration et l'authentification restent toujours accessibles ; la maintenance est propre à ce site
// (TV a la sienne, jamais déduite d'ici).

// Toujours ouverts, même en maintenance : identité, administration, API (protégées côté serveur), pages exigées
// par des tiers (bot Discord), états techniques.
const ALWAYS_OPEN = [
  "/connexion", "/inscription", "/mot-de-passe-oublie", "/nouveau-mot-de-passe", "/confirmation", "/invitation",
  "/identite", "/espace", "/admin", "/owner", "/api", "/discord", "/maintenance", "/_next", "/tv-site", "/tv-release", "/preview-tv", "/tv-seo"
];
// Maintenance partielle : seules ces sections éditoriales publiques restent servies (contenus validés uniquement,
// jamais de donnée privée : ce sont des pages statiques ou lues depuis des fichiers validés).
export const PARTIAL_PUBLIC = ["/ressources", "/actualites", "/a-propos", "/produits", "/mentions-legales", "/politique-de-confidentialite"];
const FILE_ROUTES = ["/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/favicon.ico"];
const under = (path, prefix) => path === prefix || path.startsWith(prefix + "/");

export function isAlwaysOpen(pathname) {
  return FILE_ROUTES.includes(pathname) || ALWAYS_OPEN.some((p) => under(pathname, p));
}
export function decideGate({ pathname, maintenance, previewValid = false }) {
  if (!maintenance?.enabled) return "pass";
  if (isAlwaysOpen(pathname)) return "pass";
  if (previewValid) return "pass";
  if (maintenance.scope === "partial" && PARTIAL_PUBLIC.some((p) => under(pathname, p))) return "pass";
  return "maintenance";
}
// Les fichiers statiques (extension) ne passent jamais par la porte.
export const isStaticAsset = (pathname) => /\.[a-z0-9]{2,5}$/i.test(pathname) && !FILE_ROUTES.includes(pathname) ;
export const RETRY_AFTER_SECONDS = 3600;
