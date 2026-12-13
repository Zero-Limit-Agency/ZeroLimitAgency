# GEO / AEO — politique des robots et recommandations officielles

Sources officielles consultées le 13 décembre 2026 (résultats de recherche ; lire les pages complètes avant de s'y appuyer) :
- Google Search Central — *AI features and your website* : https://developers.google.com/search/docs/appearance/ai-features . Aucune optimisation spéciale requise pour apparaître dans les fonctions IA de Google ; la page doit être indexée et éligible à l'extrait ; elles dépendent de **Googlebot**, pas de Google-Extended.
- Google — *Google-Extended* : https://developers.google.com/crawling/docs/google-extended . Jeton robots.txt (et non robot) qui gouverne l'usage des contenus pour entraîner/ancrer Gemini ; il n'enlève pas un site de la recherche.
- OpenAI — *Overview of OpenAI Crawlers* : https://developers.openai.com/api/docs/bots . **OAI-SearchBot** : recherche ChatGPT (à autoriser pour y apparaître ; ~24 h pour prendre en compte robots.txt) ; **GPTBot** : entraînement (contrôlable séparément) ; **ChatGPT-User** : actions déclenchées par l'utilisateur, robots.txt pouvant ne pas s'appliquer.
- Perplexity — documentation des robots : https://docs.perplexity.ai/docs/resources/perplexity-crawlers . **PerplexityBot** : indexation (n'indexe pas un site qui l'interdit) ; **Perplexity-User** : requêtes d'utilisateur, ignore généralement robots.txt. Des tiers (Cloudflare) ont rapporté des crawlers non déclarés : ne pas se fier à robots.txt pour protéger.
- Microsoft Bing — *AI Performance in Bing Webmaster Tools* (aperçu public, février 2026) : citations Copilot / résumés Bing, requêtes d'ancrage, pages citées ; pas de clics. https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview . IndexNow et comportement de Bingbot : **non vérifiés dans cette session**.

## Politique implémentée (`app/robots.js`)
| Robot | Rôle | Décision par défaut |
|---|---|---|
| Googlebot, Bingbot, DuckDuckBot | Recherche | Autorisés (hors zones privées) |
| OAI-SearchBot, PerplexityBot | Recherche / réponse IA | **Autorisés** |
| GPTBot, Google-Extended, CCBot | Entraînement | **Refusés** (décision réversible du fondateur ; sans effet sur la recherche) |
| ChatGPT-User, Perplexity-User | Requêtes d'utilisateur | Non contrôlables par robots.txt → la protection repose sur l'accès serveur |
Hors production : tout est interdit et `noindex`.

## Zones jamais exposées
`/admin`, `/owner`, `/espace*`, `/espace-client`, `/connexion`, `/inscription`, `/identite`, `/invitation`, `/api/`, `/preview-tv`, `/maintenance` : interdits dans robots.txt **et** protégés par l'authentification serveur **et** `noindex` par défaut (layout racine). Les environnements de démonstration/Preview ne sont jamais indexables. **robots.txt n'est pas un mécanisme de sécurité.**

## Contenus
Réponse directe en tête, définitions, tableaux, sources primaires datées, dates réelles, HTML rendu côté serveur, données structurées sobres, cohérence de marque. `llms.txt` : non déployé ; complément expérimental sans garantie.

## Mesure
Search Console (inclut les apparitions dans les fonctionnalités IA de Google), Bing Webmaster Tools (rapport AI Performance), vérifications manuelles datées. Rien n'est promis.

## Vérification du 13/12/2026 (sources officielles via recherche ; pages non ouvertes directement, réseau restreint)
- **OpenAI** (developers.openai.com/api/docs/bots) : `OAI-SearchBot` = recherche ChatGPT (le bloquer retire le site des réponses, pas des liens de navigation) ; `GPTBot` = entraînement ; `ChatGPT-User` = visites déclenchées par un utilisateur (robots.txt peut ne pas s'appliquer). Réglages indépendants.
- **Google** : l'accès à la Recherche, AI Overviews et AI Mode dépend de **Googlebot** ; `Google-Extended` est un **jeton de produit** (pas un robot distinct) qui gouverne l'entraînement et le grounding des autres produits d'IA générative de Google, sans effet sur la Recherche ; `nosnippet`/`max-snippet` limitent l'usage en AI Overviews ; Google annonce (blog, octobre 2026) la prise en charge d'un jeton partagé de refus d'entraînement vers début 2027 — à réévaluer alors.
- **Perplexity** (`PerplexityBot`) et **Bing** (`Bingbot`, rapport « AI Performance » de Bing Webmaster Tools) : fonctionnement déjà documenté plus haut ; la page officielle Bing n'a pas été relue dans cette session.
- Politique implémentée (`app/robots.js`) : groupes spécifiques pour les robots de recherche **répétant** les chemins privés (un groupe spécifique remplace le groupe `*`) ; entraînement refusé par défaut (GPTBot, Google-Extended, CCBot) ; tout interdit hors production. Option A (actuelle) : recherche autorisée, entraînement refusé. Option B : tout autoriser (visibilité maximale, contenus réutilisables pour l'entraînement). Option C : recherche seule sans AI Overviews (`nosnippet`) — déconseillée. **Décision du fondateur.**
- Rappel : robots.txt n'est pas une protection ; les zones privées restent protégées côté serveur.
