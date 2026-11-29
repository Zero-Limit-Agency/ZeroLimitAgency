# Administrer Zero Limit TV

Dans **Administration → Zero Limit TV**, coller l’URL publique d’une publication de `@Z0LimitTV`. X confirme l’auteur et fournit l’extrait via `https://publish.x.com/oembed`. Enregistrer le même lien actualise l’entrée. Le bouton **Retirer** enlève la publication du site TV.

Le fil affiche les derniers ajouts en premier. Remettre à jour un lien déjà enregistré conserve sa place. Les cartes préservent les paragraphes et les drapeaux. **Voir plus** ajoute six cartes sur ordinateur, quatre sur tablette et trois sur téléphone. Les visiteurs peuvent utiliser **Afficher la publication ici** pour ouvrir l’embed officiel de X, ou suivre le lien vers X. L’extrait de secours cesse d’être exposé après 24 heures sans revérification.

Les vignettes cliquables et le nombre de mentions J’aime viennent de l’API officielle X. oEmbed fournit l’intégration officielle, sans ces données séparées. Après validation des coûts du fournisseur, `X_TV_API_TOKEN` peut être défini côté serveur sur `z0agency`. Chaque ajout ou réimport demande alors les métadonnées une fois, sous réserve de l’accès X. Une vidéo utilise sa vignette et s’ouvre sur X. En l’absence de données valides, le lien et l’embed restent disponibles. Le cache de métadonnées cesse de les exposer après 24 heures sans revérification.

## Maintenance

- **Maintenance Zero Limit Agency** contrôle l’accueil de `zerolimit.agency` via la clé existante `maintenance_mode`.
- **Zero Limit TV → Activer la maintenance TV** contrôle `tv.zerolimit.agency` via `tv_maintenance_mode`. Le site TV et son fil renvoient HTTP 503 durant la maintenance.

Les réglages peuvent être combinés librement. L’administration reste accessible depuis Agency.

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

Pour publier les aperçus sur une instance où le fil existe déjà, appliquer uniquement `20261129183200_zero_limit_tv_previews.sql`. Elle reprend la dernière date d’ajout connue (`verified_at`) pour les posts existants, puis conserve une date d’ajout indépendante des futures mises à jour.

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
