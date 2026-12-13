# Plan de retrait des ressources Supabase obsolètes — **lecture seule, rien n'est exécuté**

Complète `docs/supabase-map.md`, `docs/migrations-reconciliation.md` et `docs/supabase-separation-plan.md` du dépôt ZeroLimitAI. Constats distants du 11 décembre 2026 (lecture seule) : un job `pg_cron` actif `stripe-sync-worker` toutes les minutes (43 200 exécutions réussies / 30 jours), 3 fonctions Edge (`stripe-webhook`, `stripe-worker`, `stripe-setup`), schéma `stripe` (~4 Mo, ≈ 6 paiements, journal technique ≈ 9 800 lignes), buckets `post-call-zero` (privé), `site-assets` (public), `zl-private-documents`.

## Dépendances du site principal (code de ce dépôt)
| Domaine | Tables / ressources lues par le code | Statut |
|---|---|---|
| Ancienne activité (archive) | `applications`, `client_access`, `client_profiles`, `client_collaboration_messages`, `client_call_reports`, `post_call_zero_packets`, `newsletter_subscriptions`, `google_oauth_tokens`, `user_roles`, bucket `post-call-zero` | Accès contractuels conservés ; retrait possible après archivage |
| Réglages hérités | `global_site_settings` (clé `maintenance_mode` **encore utilisée**, clés `public_website_content`/formation **obsolètes**), `global_market_settings` | Garder `maintenance_mode` ; autres clés à purger après sauvegarde |
| Zero Limit ID | `profiles`, `organizations`, `spaces`, `organization_memberships`, `platform_roles`, `zero_limit_entitlements`, `entitlements`, `billing_subscriptions`, `audit_logs`, `product_admin_access` | **À conserver** |
| Zero Limit TV | `zero_limit_tv_posts` (+ prévisualisations) | **À conserver** |
| DropMap / Formation | `dropmap_settings` et tables de formation (code retiré, données conservées) | Candidates au retrait après export |
| Stripe | webhook `/api/billing/stripe/webhook` → `billing_subscriptions` ; côté distant : schéma `stripe`, cron, fonctions Edge | **Ne pas toucher avant clarification** |

## Stripe : question à trancher d'abord
Le cron toutes les minutes synchronise Stripe vers le schéma `stripe` pour très peu de données. Avant toute décision : (1) lister qui lit `stripe.*` (ID ? ancienne activité ?) ; (2) vérifier dans le tableau de bord Stripe si des abonnements actifs existent ; (3) confirmer si le webhook de ce dépôt est encore configuré chez Stripe. Si personne ne lit `stripe.*` : réduire d'abord la fréquence (ex. toutes les heures), observer, puis désactiver le job (pas supprimer), puis archiver.

## Étapes futures (chacune après autorisation explicite)
| # | Opération | Conséquence | Sauvegarde préalable | Retour arrière |
|---|---|---|---|---|
| 1 | Réduire la fréquence du cron Stripe | Synchronisation plus lente | Noter la planification actuelle | Remettre `*/1 * * * *` |
| 2 | Désactiver (sans supprimer) le job | Plus de synchro | Export du schéma `stripe` | Réactiver le job |
| 3 | Purger les clés `global_site_settings` obsolètes | Aucun effet sur le site actuel | `copy` des lignes concernées | Réinsérer depuis l'export |
| 4 | Exporter puis archiver tables DropMap/formation | Perte de ces données si non exportées | Dump logique des tables | Restaurer le dump |
| 5 | Archiver anciens dossiers clients (`applications`…, bucket `post-call-zero`) | Fin d'accès des anciens clients | Export complet + validation juridique des durées de conservation | Restaurer export |
| 6 | Retirer les fonctions Edge Stripe | Plus de traitement Stripe distant | Télécharger le code des fonctions | Redéployer le code sauvegardé |
Règles : aucune suppression sans sauvegarde vérifiée (restauration testée sur une copie), un changement à la fois, 7 jours d'observation entre étapes, jamais de renommage de tables distantes. Les migrations de ce dépôt ne sont pas modifiées (pas de réécriture de l'historique).
