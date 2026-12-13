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

## Source de vérité unique (décision du fondateur, 13/12/2026 — remplace la proposition précédente)
- **Articles gérés uniquement dans GitHub** (Markdown), aucun CMS. Flux : idée du fondateur → ChatGPT recherche et rédige → le fondateur valide → un agent intègre le fichier → vérifications automatiques → publication après autorisation.
- **Source de vérité privée** : `content/articles/` du dépôt privé `nfr33z3r/ZeroLimitAI` (brouillons confidentiels inclus). Ce dépôt public **ne contient que des articles publiés et relus** ; ils y sont copiés par `npm run content:export -- --to ../zerolimitagency` (côté dépôt privé), qui refuse tout brouillon. Un test (`content-articles.test.mjs`) échoue si un brouillon est présent ici.
- Les 23 brouillons copiés ici précédemment ont été **retirés** (ils restent dans l'historique Git de la branche, sans contenu confidentiel ; l'historique n'est pas réécrit).
- Le site génère liste, pages, sitemap, RSS, JSON-LD et hreflang à partir des fichiers publiés ; URL canonique durable `/ressources/<slug>` (FR) et `/en/resources/<slug>` (EN).
- L'éditeur interne de Zero Limit AI (`desk.articles`) est isolé derrière `ZL_EDITORIAL_UI` (désactivé), voir `docs/editorial-github.md` du dépôt privé.
- Décisions restantes : domaine canonique, rédacteurs/relecteurs nommés, autorisation de publication.
