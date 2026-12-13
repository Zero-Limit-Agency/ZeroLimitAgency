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
