# Matrice de migration SEO

**Limite importante** : sans accès à Google Search Console, la liste réelle des URLs indexées n'a pas pu être obtenue. Cette matrice est reconstruite depuis le code (routes, ancien sitemap, ancienne navigation). Avant déploiement, exporter les pages indexées (Search Console → Indexation → Pages) et compléter. Source de vérité du code : `lib/seo/migration.mjs`.

| Ancienne URL | Sujet historique | Décision | Nouvelle URL | Détail et action Search Console |
|---|---|---|---|---|
| `/` | Accueil Agency | Conservée (contenu remplacé) | `/` | Même URL pour conserver l'autorité ; titre, description, OG, canonical, JSON-LD `Organization` refaits |
| `/learn-youtube` et sous-pages | Formation YouTube | **410 Gone** | — | Aucun équivalent ; demander la suppression d'URL après déploiement |
| `/dropmap` et sous-pages | DropMap | **410 Gone** | — | Idem |
| `/conditions-generales-de-vente` | CGV ancienne activité | Archive | — | Maintenue accessible, `noindex`, hors sitemap |
| `/politique-de-remboursement` | Remboursement | Archive | — | Idem |
| `/conditions-generales-d-utilisation` | CGU | Conservée | idem | Titre/description Zero Limit, brouillon à valider |
| `/politique-de-confidentialite` | Confidentialité | Conservée | idem | Idem |
| `/mentions-legales` | Mentions | Conservée | idem | Idem |
| `/discord`, `/discord/terms|privacy|support` | Pages du bot Discord | Conservées | idem | Exigées par la plateforme ; indexables |
| `/identite/*` | Anciens chemins d'auth | 301 existant | `/connexion` etc. | Déjà en place |
| `/espace-client` | Espace client | Archive | — | `noindex`, retiré de la navigation |
| `/#spaces`, `/#tools`, `/#pricing`, `/#faq`, `/#ecosystem` | Ancres de l'ancienne home | Sans objet | — | Ce ne sont pas des URLs distinctes |

## Principes appliqués
- Aucune redirection massive vers l'accueil ; **aucune 301 n'est créée** car aucune ancienne page n'a d'équivalent honnête (la table `REDIRECTS_301` est prête).
- Les pages abandonnées sortent du sitemap (nouveau `sitemap.xml` : pages du site + articles publiés seulement).
- Titres, descriptions, Open Graph, canonical et données structurées « Zero Limit Agency » remplacés (pages publiques, authentification, erreurs).
- Pages juridiques indexées sous le nom Agency : titres corrigés ; CGV et remboursement en `noindex`. Les anciennes versions restent consultables après déploiement via le cache jusqu'au recrawl.

## Après déploiement (par le fondateur)
1. Soumettre `/sitemap.xml` à Search Console et Bing.
2. Utiliser « Inspection d'URL » sur `/` pour demander une nouvelle indexation.
3. Suivre les 410 dans le rapport d'indexation.
4. Contrôler les requêtes de marque : « zero limit agency » doit afficher le nouveau contenu.
