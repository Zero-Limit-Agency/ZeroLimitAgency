# Garde contre le mauvais lien Vercel ↔ GitHub (13/12/2026)

**Constat** : le projet Vercel `z0agency` (production de zerolimit.agency / tv.zerolimit.agency) a été relié à plusieurs reprises au dépôt `nfr33z3r/nowesport` (NOW eSport) sans action volontaire connue. Le dépôt NOW eSport ne référence pas `z0agency` (aucun `.vercel` versionné, aucun workflow de déploiement) : la cause est externe au code — typiquement `vercel link` / `vercel git connect` lancé depuis une copie locale, ou un outil/assistant qui agit sur Vercel avec le compte du fondateur.

**Protection posée sur le projet `z0agency`** (Settings → Git → *Ignored Build Step*, réglage `commandForIgnoringBuildStep`) :
```
[ -z "$VERCEL_GIT_REPO_SLUG" ] && exit 1; [ "$(echo $VERCEL_GIT_REPO_OWNER/$VERCEL_GIT_REPO_SLUG | tr A-Z a-z)" = "zero-limit-agency/zerolimitagency" ] && exit 1; exit 0
```
Effet : le projet **ne construit que** `Zero-Limit-Agency/ZeroLimitAgency` (ou un déploiement sans information Git, ex. CLI). Si le lien est de nouveau détourné vers un autre dépôt, ses pushs sont ignorés : aucun mauvais déploiement, la production n'est pas écrasée. Cela n'empêche pas le *lien* lui-même ; il faut alors le rétablir (Settings → Git).

**Règles pour les humains et les assistants** : ne jamais lancer `vercel link`, `vercel git connect` ni `create_git_project` sur `z0agency` ; vérifier après toute session sur NOW eSport que Settings → Git de `z0agency` montre `Zero-Limit-Agency/ZeroLimitAgency` ; le dépôt d'un projet ne se change qu'à la demande explicite du fondateur.
