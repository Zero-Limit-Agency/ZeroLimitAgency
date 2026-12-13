# Maintenance : conception et comportement

## Cause du défaut constaté
L'ancienne `app/page.js` décidait de la maintenance **dans la page**, et contenait une branche « administrateur → ancienne LandingPage » exécutée *avant* tout test de maintenance : un administrateur connecté voyait donc le site même en maintenance, et l'ancienne page Agency.

## Nouveau fonctionnement (middleware)
| Cas | Résultat |
|---|---|
| Maintenance désactivée | Site normal |
| Maintenance active — visiteur, utilisateur connecté, administrateur, propriétaire | **503** + `Retry-After: 3600`, page de maintenance (identité actuelle) |
| Authentification, `/admin`, `/owner`, `/espace`, `/api/*`, `/discord/*`, `robots.txt`, `sitemap.xml` | Toujours accessibles (chaque garde serveur reste appliquée) |
| Prévisualisation volontaire | Cookie signé `zl_site_preview` (HMAC-SHA-256, 1 h, `HttpOnly`, `SameSite=Lax`, `Secure` en production), délivré par `POST /api/admin/preview` au **propriétaire de la plateforme** seulement (même garde que l'administration), journalisé. Il n'affecte que le navigateur qui le porte ; la maintenance reste active pour tous. « Revenir à l'affichage public » = suppression du cookie. |
| Maintenance partielle (`scope: "partial"`) | `/ressources`, `/actualites`, `/a-propos`, `/produits`, mentions légales et confidentialité restent servis ; le reste en 503. **Non activée** (défaut : `all`). |
| Zero Limit TV | Hôte `tv.zerolimit.agency` traité avant la porte : sa maintenance est indépendante ; un administrateur TV n'a aucun contournement (il n'existe aucun contournement par rôle). |
| Contenus retirés (`/learn-youtube`, `/dropmap`) | 410 prioritaire, même en maintenance |
| HEAD | Réponse 503 sans corps |

Aucune décision n'utilise la session : la logique (`lib/site-gate.js`) ne reçoit que le chemin, les réglages et la validité du cookie de prévisualisation.

## SEO pendant la maintenance
503 + `Retry-After` est le signal recommandé pour une indisponibilité temporaire. Une maintenance longue peut conduire les moteurs à désindexer : c'est la raison de la maintenance partielle (ressources, produits, à propos restent servis avec le même contenu pour les robots et les visiteurs).

## Configuration
- `PREVIEW_COOKIE_SECRET` (≥ 32 caractères, aléatoire) : sans lui, la prévisualisation est impossible.
- `SUPABASE_SERVICE_ROLE_KEY` : déjà requise (lecture de l'état dans le middleware, jamais exposée au client). `SUPABASE_URL` (facultative) remplace `NEXT_PUBLIC_SUPABASE_URL` à l'exécution.
- L'état est mis en cache 15 s ; en cas d'échec de lecture, dernière valeur connue 5 min puis le site reste ouvert.
- Réglage : `/admin?section=maintenance` (portée, textes, prévisualisation).

## Tests
`tests/security/site-gate.test.mjs` (logique, cookie), `tests/security/auth-maintenance-flow.test.mjs` (structure), `npm run test:e2e:site` (serveur Next réel + faux Supabase : on/off/partielle, 503, Retry-After, cookie valide/forgé/sessions, routes toujours ouvertes, 410, hôte TV).
