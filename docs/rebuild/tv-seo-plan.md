# Zero Limit TV — plan de référencement (aucune modification du runtime TV)

## État constaté (code, lecture seule)
Une page statique (`tv-runtime/index.html`, titre « Le fil · Zero Limit TV », description, canonical `https://tv.zerolimit.agency/`, `lang="fr"`) ; le fil est chargé côté client via `/api/public/tv` ; le middleware ne sert, sur l'hôte TV, que `/`, `/api/public/tv`, `/tv-site/*` et des icônes (tout le reste → 404 TV). Donc : pas de pages d'articles, pas de sitemap ni robots.txt, pas d'Open Graph ni de données structurées dans le dépôt, contenu du fil non garanti pour les robots qui n'exécutent pas le JavaScript. Les accès administrateur, X et la maintenance TV ne sont pas concernés ici.

## Cible : un média indexable
1. **Pages d'articles** `tv.zerolimit.agency/articles/[slug]` rendues côté serveur (HTML complet), une URL canonique par article, titre/description/OG/JSON-LD `NewsArticle` pour les vraies actualités.
2. **Fil rendu côté serveur** (liste des dernières publications dans le HTML initial) en conservant le chargement dynamique pour l'actualisation.
3. **`robots.txt`, `sitemap.xml` (+ sitemap d'actualités), flux RSS** sur l'hôte TV ; autoriser Googlebot/Bingbot/OAI-SearchBot/PerplexityBot comme sur le site principal.
4. **Maillage** : articles ↔ lexique ↔ guides professionnels du site principal (liens réciproques, un seul domaine canonique par texte).
5. **Workflow** : publier depuis l'administration TV existante ; chaque article : source officielle, date de vérification, validité des informations évolutives.
Prérequis technique : nouvelles routes autorisées dans le middleware hôte TV (modification de runtime → **autorisation supplémentaire requise**, tests de non-régression `npm run test:e2e:tv`).

## Contenus prêts / à écrire
Brouillons existants (dépôt ZeroLimitAI) : *Lexique du Fortnite compétitif* ; *FNCS 2026 : comment suivre la saison* (relecture intégrale du règlement requise).
Sujets proposés (chacun sourcé sur des publications officielles, jamais de rumeur) : calendrier vérifié d'une compétition (modèle à jour) ; « Qu'est-ce qu'une division ? » (à partir du règlement Solos) ; « Comment lire le règlement d'une compétition » ; fiches de compétitions (format, régions, qualifications, avec date de validité) ; résultats vérifiés d'événements officiels ; explications de changements de règlement ; portraits de joueurs **uniquement avec accord et sources** ; glossaire (rôles, formats) ; guide « suivre l'esport Fortnite depuis l'Europe ».
