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

## Politique de repli et prévisualisation (13/12/2026)

**Lecture de l'état (`lib/maintenance-state.js`)** — succès : cache 15 s. Échec : dernière valeur connue conservée jusqu'à 6 h (`STALE_MAX_MS`). Jamais lu / trop ancien / configuration absente : repli `SITE_MAINTENANCE_FALLBACK` (`on`|`off`), par défaut **`on` en production** (503 temporaire plutôt qu'exposition d'une fonctionnalité indisponible) et `off` ailleurs. Les routes toujours ouvertes (connexion, récupération de mot de passe, `/admin`, `/owner`, API, Discord, TV) ne sont jamais bloquées par ce repli. Un 503 prolongé nuit à l'indexation : surveiller et basculer `SITE_MAINTENANCE_FALLBACK=off` si la panne dure.

**Prévisualisation** — cookie `zl_site_preview` : HMAC-SHA-256, HttpOnly, Secure (HTTPS), **SameSite=Strict**, 30 min, délivré par `POST /api/admin/preview` (garde propriétaire, audit). Il contient l'époque `previewEpoch` stockée avec l'état de maintenance : `POST /api/admin/preview {"action":"revoke"}` l'incrémente et invalide **immédiatement tous** les cookies émis (à faire après retrait de droits). Le formulaire de maintenance ne peut pas modifier l'époque. Le cookie n'a jamais d'effet sur l'état global ni sur les autres navigateurs ; il ne couvre pas TV (autre hôte, autre cookie). CSRF : l'origine des requêtes `POST /api/*` est vérifiée par le middleware.

**Procédure fondateur** : générer un secret ≥ 32 caractères aléatoires (`openssl rand -hex 32`), le saisir lui-même dans Vercel (`PREVIEW_COOKIE_SECRET`, Production + Preview), redéployer, puis « Prévisualiser le site » depuis `/admin`. Changer le secret invalide aussi toutes les prévisualisations.

## Révision du 13/12/2026 (remplace les points contradictoires ci-dessus)
- **Repli** : la dernière valeur « maintenance active » est conservée jusqu'à 6 h pendant une panne ; la dernière valeur « site ouvert » seulement **10 min** (sinon une maintenance activée pendant la panne ne serait jamais vue). Ensuite, repli `SITE_MAINTENANCE_FALLBACK` (fermé par défaut en production).
- **Plusieurs instances Vercel** : chaque instance garde son propre cache (15 s) mais lit la même ligne en base ; un changement est donc vu partout en ≤ 15 s. Une instance froide sans lecture possible applique directement le repli (jamais « ouvert » en production par défaut).
- **Prévisualisation** : le cookie signé ne suffit plus. Le middleware appelle `/api/admin/preview/check` (garde serveur complète : session valide, administrateur actuel, jeton émis pour cet utilisateur, époque courante) ; résultat mis en cache 15 s ; toute erreur = refus. Déconnexion ou retrait des droits invalident donc la prévisualisation en ≤ 15 s, sans révocation manuelle ; la déconnexion efface aussi le cookie. La révocation par époque reste disponible. Limite : le chemin « session admin valide » est couvert par tests unitaires (faux `fetch`), pas de bout en bout avec un vrai Supabase.
- **TV** : l'hôte TV est traité avant toute logique de maintenance ; sa maintenance reste indépendante.
