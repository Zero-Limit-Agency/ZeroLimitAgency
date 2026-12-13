# Rapport de vérification (13 décembre 2026)

## Résultats
| Vérification | Résultat | Type |
|---|---|---|
| `npm test` (tests de sécurité existants + nouveaux) | **254 passés, 0 échec** (1 ignoré d'origine) ; 245 → 255 tests | Local (Node 24) |
| `tests/security/site-gate.test.mjs` | décision de maintenance, aucune dépendance de session, cookie signé/expiré/altéré/sans secret | Local |
| `tests/security/content-articles.test.mjs` | corpus valide, **aucun brouillon public**, liens internes, règles de publication | Local |
| `npm run test:e2e:site` | **OK** — vrai serveur Next + faux Supabase : accueil sans référence Agency, 410, 404 brouillon, robots (recherche autorisée, entraînement refusé), sitemap sans pages abandonnées ; maintenance totale (503 + Retry-After ; cookies de session ou de prévisualisation forgés sans effet ; routes d'identité/admin/API ouvertes) ; prévisualisation signée ; hôte TV indépendant ; maintenance partielle ; retour à la normale | Serveur réel, doubles HTTP |
| `npm run test:e2e:articles` | **OK** — article publié (fixture synthétique) : un H1, canonical, hreflang, Open Graph, JSON-LD Article + BreadcrumbList sans note ni avis, sommaire, sitemap avec alternates, RSS, brouillon invisible | Serveur réel, fixtures |
| `npm run build` | OK | Local |
| Captures desktop/tablette/mobile de 15 pages | 45 captures, **0 défilement horizontal** | Playwright local |

## Non vérifié (blocages)
- **Production** : `zerolimit.agency` / `tv.zerolimit.agency` inaccessibles depuis la session ; aucun test hébergé, aucune Preview Vercel créée.
- **Search Console / Bing** : aucun accès ; pas de liste d'URLs indexées, pas de Core Web Vitals réels.
- **Authentification réelle, administration réelle** (Supabase distant) : non testées en conditions réelles ; les gardes serveur n'ont pas été modifiées (hors porte de maintenance), les anciens tests de sécurité passent.
- **`/api/admin/preview` en conditions réelles** (session propriétaire) : couvert par le code et le garde commun ; non exercé de bout en bout sans session propriétaire.
- **Accessibilité** : vérifications de base (un H1, fil d'Ariane, ancres, landmarks, focus visible, tableaux défilants) ; pas d'audit de contraste ni de lecteur d'écran.
- Les tests `tests/e2e/*.mjs` historiques (compte, TV) supposent des services externes : non rejoués ; régression TV couverte par les tests unitaires (`tv-editorial`) et par l'indépendance de l'hôte TV vérifiée ci-dessus.
- Node 24 ne supporte plus `--experimental-default-type=module` : le script `test:security` a été adapté (détection ESM native) ; le dépôt vise Node 20 — à valider en CI.

## Points d'attention
- Les textes juridiques sont des **brouillons à champs `[à compléter]`**, ni validés ni juridiquement relus.
- `global_site_settings` doit déjà contenir `maintenance_mode` ; sans lui, le site est ouvert.
- Le site est **ouvert par défaut** si la lecture de l'état de maintenance échoue durablement (choix documenté dans `maintenance.md`).
