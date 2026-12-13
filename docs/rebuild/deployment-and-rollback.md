# Déploiement et retour arrière (à exécuter par le fondateur — rien n'est déployé)

## Prérequis
1. Relire la PR (brouillon) et le rapport `verification-report.md`.
2. Variables Vercel (projet principal) : `PREVIEW_COOKIE_SECRET` (nouveau, ≥ 32 caractères aléatoires), `SITE_ORIGIN=https://zerolimit.agency` (facultatif, défaut identique) ; les variables Supabase existantes restent inchangées. Ne jamais mettre `SEO_INDEXABLE=1` en Preview.
3. Vérifier que l'hôte `tv.zerolimit.agency` est servi par le même projet : le runtime TV n'a pas été modifié.
4. Décider : robots d'entraînement refusés (défaut) ou autorisés (`app/robots.js`).

## Séquence recommandée
1. **Preview** (Vercel, privée) : parcourir les routes, vérifier `robots.txt` = tout interdit, `sitemap.xml` vide.
2. **Activer la maintenance** (déjà le cas en production : le site y reste « en maintenance » selon Synaptic) et utiliser « Prévisualiser le site » depuis `/admin?section=maintenance` pour contrôler le nouveau site en production sans l'ouvrir au public.
3. Fusionner la PR dans `main` (manuel), laisser Vercel déployer.
4. Contrôles : `/` en 503 (maintenance) pour un visiteur ; avec prévisualisation, nouvelles pages ; `/learn-youtube` en 410 ; `/connexion` et `/admin` accessibles ; TV inchangée.
5. Ouverture : désactiver la maintenance (ou la passer en **partielle** pour exposer ressources, produits, à propos pendant que le reste est en préparation).
6. Search Console / Bing : soumettre le sitemap, demander l'indexation de `/`, suivre les 410 (voir `seo-migration.md`).

## Retour arrière
| Problème | Action |
|---|---|
| Le nouveau site pose problème | Activer la maintenance (immédiat), ou redéployer le déploiement précédent depuis Vercel (« Promote ») |
| Régression d'authentification ou d'administration | Redéployer le déploiement précédent ; aucune migration de base de données n'a été appliquée, rien à annuler côté Supabase |
| 410 trop agressif | Retirer l'entrée dans `lib/seo/migration.mjs` (pages supprimées : restaurer depuis l'historique Git `git revert`) |
| Mauvais robots.txt | `git revert` de `app/robots.js` ; correction effective à la prochaine exploration |
Les anciennes pages sont intégralement dans l'historique Git (commit parent de cette branche).
