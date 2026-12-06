# Administrer Zero Limit TV

Dans **Administration → Zero Limit TV**, coller l’URL publique d’une publication de `@Z0LimitTV`. X confirme l’auteur et fournit l’extrait via `https://publish.x.com/oembed`. Enregistrer le même lien actualise l’entrée. Le bouton **Retirer** enlève la publication du site TV.

Le fil affiche les derniers ajouts en premier. Remettre à jour un lien déjà enregistré conserve sa place. Les cartes préservent les paragraphes et les drapeaux. **Voir plus** ajoute six cartes sur ordinateur, quatre sur tablette et trois sur téléphone. Les visiteurs peuvent utiliser **Afficher la publication ici** pour ouvrir l’embed officiel de X, ou suivre le lien vers X. Le dernier extrait vérifié reste visible tant que la publication figure dans le fil. Si le post est supprimé sur X, retirez-le aussi du fil TV.

Les vignettes cliquables et le nombre de mentions J’aime viennent de l’API officielle X. oEmbed fournit l’intégration officielle, sans ces données séparées. Après validation des coûts du fournisseur, `X_TV_API_TOKEN` peut être défini côté serveur sur `z0agency`. Chaque ajout ou réimport demande alors les métadonnées une fois, sous réserve de l’accès X. Une vidéo utilise sa vignette et s’ouvre sur X. En l’absence de données valides, le lien et l’embed restent disponibles. La dernière vignette vérifiée reste visible. Le compteur de mentions J’aime expire après 24 heures.

## Maintenance

- **Maintenance Zero Limit Agency** contrôle l’accueil de `zerolimit.agency` via la clé existante `maintenance_mode`.
- **Zero Limit TV → Activer la maintenance TV** contrôle `tv.zerolimit.agency` via `tv_maintenance_mode`. Le site TV et son fil renvoient HTTP 503 durant la maintenance.

Les réglages peuvent être combinés librement. L’administration reste accessible depuis Agency.

## Prévisualisation Vercel

Utiliser le même hôte Preview pour la connexion (`/connexion`) et le fil TV (`/preview-tv`). La seconde route répond uniquement sur un déploiement Preview. Elle lit le fil et la maintenance de la base configurée pour ce déploiement. Une bascule depuis l’administration nécessite une base qui possède la migration des accès produit. Pour la tester sans frais ni effet sur le site en ligne, lancer la suite locale avec ses données isolées.

## Livraison

Le code source TV se trouve dans `nfr33z3r/ZeroLimitAI`, sous `sites/tv`. Agency embarque la version publique indiquée dans `tv-runtime/source.json` et la sert uniquement à l’entrée du sous-domaine TV. Les deux domaines sont rattachés au projet Vercel `z0agency`. Le prochain déploiement Agency prendra en charge le routage TV.

Pour actualiser les fichiers TV depuis un clone voisin de ZeroLimitAI, se placer dans le dépôt Agency puis exécuter les commandes ci-dessous. Le premier appel copie les fichiers publics depuis le commit TV extrait. Le second vérifie leur contenu et la référence Git.

```sh
node scripts/sync-tv-release.mjs ../ZeroLimitAI
node scripts/sync-tv-release.mjs ../ZeroLimitAI --check
```

Appliquer la migration TV du dépôt Agency avant de publier ce commit. Elle crée uniquement `public.zero_limit_tv_posts` et réserve ses accès au rôle serveur. Les écritures de l’interface admin utilisent la configuration Supabase existante.

```sh
psql "$AGENCY_DB_ADMIN_URL" -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261129143850_zero_limit_tv_editorial.sql
```

Pour publier les aperçus sur une instance où le fil existe déjà, appliquer uniquement `20261129184412_zero_limit_tv_previews.sql`. Elle reprend la dernière date d’ajout connue (`verified_at`) pour les posts existants, puis conserve une date d’ajout indépendante des futures mises à jour.

## Vérifier les sites

```sh
npm test
npm run build
npm run test:e2e:tv
npm run verify:tv
```

Le parcours de bout en bout démarre le build Next avec un double local de Supabase et de X. Il vérifie la connexion, les permissions, l’ajout, la déduplication, le retrait, les quatre combinaisons de maintenance et l’accès admin.

Le dernier outil vérifie les deux domaines et soumet un formulaire de connexion vide. La soumission doit atteindre HTTP 400 après le contrôle d’origine et le compteur partagé, avant l’appel à Supabase Auth. Ajouter `-- --agency-maintenance`, `-- --tv-maintenance` ou les deux selon l’état attendu. Avec `--tweet ID`, l’outil vérifie aussi la présence d’une publication. En développement, passer `--local http://127.0.0.1:3000` pour tester les deux hôtes sur un serveur local. [Configuration du compteur](security/18-rate-limiting-launch.md)

Après validation du déploiement et de la migration, ajouter une publication réelle depuis l’administration et vérifier sa carte et son média sur le domaine TV. La vérification locale utilise exclusivement des données de test.

## Déléguer la rédaction TV

1. Dans **Supabase → Authentication → Users**, inviter le collaborateur à son adresse individuelle et relever l’UUID du compte. Le collaborateur suit le lien personnel et définit son mot de passe via le parcours de récupération Zero Limit ID.
2. Depuis le SQL Editor Supabase, exécuter `public.set_product_admin_access` avec l’UUID Auth d’un OWNER canonique vérifié, l’UUID du manager, le produit `tv` et les permissions `array['read','publish','remove']`. Ajouter `maintenance` uniquement sur délégation explicite. La fonction journalise les changements dans `public.audit_logs`.
3. Dans une fenêtre privée, vérifier que le manager se connecte sur `/connexion` et arrive sur `/admin/tv`. Coller le lien public, choisir **Vérifier le lien**, puis **Ajouter au fil**.
4. **Compte temporaire à fermer après la recette.** Passer un tableau vide (`'{}'::text[]`) à la même fonction pour révoquer le périmètre TV, vérifier le refus dans la session ouverte, puis supprimer le compte Auth de test dans Supabase.

## Transition et recette avant production

- Comparer en privé l’UUID du compte Auth du fondateur avec la relation `profiles.auth_user_id → platform_roles.profile_id`, rôle `owner`. Vérifier sa connexion personnelle à `/owner`. Le nombre de propriétaires ne confirme pas à lui seul l’identité du fondateur.
- Inventorier les anciens `user_roles.role='admin'` et faire valider leurs besoins individuels. Si le propriétaire vérifié manque, appliquer la procédure contrôlée de [platform-roles.md](architecture/platform-roles.md) avant la bascule. Aucun compte n’est promu pendant la migration.
- Sur une base de recette isolée disposant du schéma précédent, appliquer la migration `20261206172140_product_admin_access.sql`, puis la version applicative correspondante. Configurer l’URL de retour autorisée de Supabase vers `/nouveau-mot-de-passe` sur l’origine de recette et utiliser une boîte de test pour valider l’invitation.
- Vérifier le propriétaire, le manager, le compte AI, le compte ordinaire et la révocation. Tester séparément les deux maintenances. En production, vérifier le propriétaire et préparer ses délégations avant la fenêtre de bascule. Appliquer migration et code ensemble après validation personnelle. Les droits historiques ne sont plus pris en compte par les contrôles généraux, y compris les politiques RLS qui appellent `is_admin_user()`.
- Les cases AI enregistrent uniquement les délégations métier individuelles. La gestion technique, les quotas, la facturation et les rôles restent réservés au fondateur. Le raccordement au produit privé relève du chantier AI.
