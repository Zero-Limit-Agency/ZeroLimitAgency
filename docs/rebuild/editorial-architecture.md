# Architecture éditoriale du site principal

## Décision
`zerolimit.agency/ressources/[slug]` (FR) et `/en/resources/[slug]` (EN) **hébergent les articles de marque et les guides professionnels** publiés avant le lancement de Zero Limit AI. C'est l'**URL canonique durable** de chaque article ; elle ne dépend pas de la disponibilité du produit AI.

## Éviter le contenu dupliqué au lancement de Zero Limit AI
- Source unique à terme : ce dépôt (`content/articles/`). Le site AI **renvoie** vers ces URLs (liens) ou, s'il reprend un article, publie un `rel="canonical"` vers l'URL du site principal ; il ne republie pas deux fois le même texte indexable.
- Les copies actuelles dans ZeroLimitAI (`content/articles/`) restent en brouillon et ne doivent pas être publiées tant que ce choix n'est pas appliqué.
- Les articles spécifiques au produit (modes, outils) vivront sur le site AI avec leurs propres URLs.

## Pourquoi pas une copie du système AI (base de données + permissions)
Le système du dépôt AI repose sur PostgreSQL, un moteur de permissions individuelles et une interface d'administration. Le site principal est statique en pratique, déjà versionné par Git, sans table éditoriale. Choix : **fichiers Markdown versionnés + validation stricte + revue par pull request** (l'historique Git est l'historique éditorial). Même format d'en-tête que le dépôt AI : les articles se déplacent sans transformation.

## Workflow
`draft` → `review` → `approved` → `published` (→ `archived`). Passer à `published` exige : relecteur nommé (`reviewer`), date de vérification (`verified`), date de publication (`published`), sources HTTPS datées (ou `methode-originale`) ; sinon l'article reste invisible et la validation échoue (`lib/content/parse.js`, testé). Les articles assistés par IA doivent être relus par une personne autre que leur rédacteur : à imposer en revue de PR (règle de dépôt : un relecteur ≠ auteur du commit).
Publication = fusion d'une PR relue ; l'administration (`/admin?section=contenus`) liste les statuts et les problèmes.

## Fonctions
Catégories, recherche, articles liés (pilier/catégorie), sommaire, fil d'Ariane, sources et dates visibles, auteur et relecteur, RSS (`/ressources/rss.xml`, `/en/resources/rss.xml`), sitemap, hreflang, JSON-LD `Article`/`BreadcrumbList`/`Organization`.

## Limites
Pas de planification automatique (champ `published` = date minimale d'affichage au rendu), pas d'interface d'édition web (édition par fichier). Si le volume le justifie, migrer vers le modèle base de données du dépôt AI.

## Source de vérité unique (13/12/2026 — proposition à valider)
- **Un article = un propriétaire éditorial** (champ `brand`) et **une source de vérité** : le fichier Markdown du dépôt du site principal pour les articles de marque **et** pour les guides publics destinés à `zerolimit.agency/ressources/[slug]` (URL canonique durable, une par langue ; les versions FR/EN se relient par `group_key`/hreflang).
- Les 23 copies de `content/articles/*` dans le dépôt Zero Limit AI (`content/articles/`) et ici ont été **copiées** à un instant donné : à partir de maintenant, ici = source de vérité ; la copie AI ne doit plus évoluer sans synchronisation (risque de divergence signalé).
- Le système éditorial AI (`desk.articles`, `/espace/editorial`, rôles `editorial.write|review|publish`) est conservé comme **interface de rédaction/validation** possible : il exporterait un fichier Markdown validé (jamais de publication directe) via PR vers le dépôt du site. Alternative : ne l'utiliser que pour le contenu propre au produit AI.
- Publication : statut `published` + relecteur nommé + date de vérification + sources, par commit relu. Retrait : statut `archived` (410 si définitif). Les brouillons TV vivent dans `content/articles/*/tv-*` avec destination `tv` ; ils ne sont servis nulle part tant que le runtime TV n'est pas modifié (autorisation requise).
- Décision à prendre par le fondateur : domaine/chemin canonique (`/ressources`), qui rédige/relit, et sort ou non du système AI pour les articles de marque.
