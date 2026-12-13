// Matrice de migration SEO de l'ancienne Zero Limit Agency. Source unique : utilisée par le middleware (410), le
// sitemap, les tests et la documentation (docs/rebuild/seo-migration.md).
// IMPORTANT : sans accès à Search Console, la liste des URLs réellement indexées n'a pas pu être vérifiée ; elle est
// reconstruite depuis le code (routes, ancien sitemap, ancienne navigation). Voir la colonne « à vérifier ».
export const MIGRATION = [
  { url: "/", topic: "Ancienne page d’accueil Agency (offres, formations, témoignages)", action: "kept", target: "/", note: "Même URL, contenu entièrement remplacé (identité Zero Limit). Conserve l’autorité acquise." },
  { url: "/learn-youtube", topic: "Formation YouTube (offre commerciale abandonnée)", action: "gone", target: null, note: "410 : aucun équivalent. À retirer via Search Console (Suppressions) après déploiement." },
  { url: "/learn-youtube/espace", topic: "Espace formation (connexion)", action: "gone", target: null, note: "410, idem." },
  { url: "/dropmap", topic: "DropMap historique", action: "gone", target: null, note: "410 : produit abandonné." },
  { url: "/conditions-generales-de-vente", topic: "CGV de l’ancienne activité", action: "archive", target: null, note: "Conservée (relations commerciales antérieures), noindex, hors sitemap et navigation." },
  { url: "/politique-de-remboursement", topic: "Remboursement de l’ancienne activité", action: "archive", target: null, note: "Conservée, noindex, hors sitemap et navigation." },
  { url: "/conditions-generales-d-utilisation", topic: "CGU", action: "kept", target: "/conditions-generales-d-utilisation", note: "Conservée, titres et description passés à Zero Limit, brouillon à valider." },
  { url: "/politique-de-confidentialite", topic: "Confidentialité", action: "kept", target: "/politique-de-confidentialite", note: "Conservée, brouillon à valider." },
  { url: "/mentions-legales", topic: "Mentions légales", action: "kept", target: "/mentions-legales", note: "Conservée, brouillon à valider." },
  { url: "/discord", topic: "Pages du bot Discord (conditions, confidentialité, support)", action: "kept", target: "/discord", note: "Conservées : exigées par la plateforme Discord. Hors périmètre de la refonte." },
  { url: "/identite/connexion", topic: "Ancien chemin d’authentification", action: "redirect", target: "/connexion", note: "301 déjà en place dans lib/auth/public-routes.js." },
  { url: "/espace-client", topic: "Espace client Agency", action: "archive", target: null, note: "Accès conservé pour les clients historiques ; noindex ; retiré de la navigation." }
];
// Préfixes servis en 410 Gone (retrait définitif sans équivalent).
export const GONE_PREFIXES = MIGRATION.filter((m) => m.action === "gone").map((m) => m.url).filter((u, i, a) => !a.some((v) => v !== u && u.startsWith(v + "/")));
export const isGone = (path) => GONE_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
// Redirections 301 : uniquement quand une page équivalente existe. Aucune n'est nécessaire à ce stade ; la table est
// prête pour d'éventuelles URLs découvertes dans Search Console.
export const REDIRECTS_301 = [];
