# Inventaire technique et modernisation Node.js (13/12/2026)

Calendrier officiel (nodejs/Release `schedule.json`) : Node 20 fin de vie 30/04/2026 ; Node 22 « Jod » support jusqu'au 30/04/2027 ; **Node 24 « Krypton »** LTS (maintenance depuis le 20/10/2026) jusqu'au 30/04/2028 (dernière version 24.24.0) ; Node 26 « Lithium » LTS actif depuis le 28/10/2026 jusqu'au 30/04/2029. La compatibilité Vercel n'a pas pu être relue (docs injoignables depuis la session) : à vérifier dans les réglages du projet avant déploiement.
**Standard retenu : Node 24.** Passage à 26 : à planifier quand Vercel, Next et les modules natifs sont validés ; pas d'urgence (support jusqu'en 2028).

| Dépôt | Visibilité | Statut | Framework | Node avant → après | CI | Audit prod | Notes |
|---|---|---|---|---|---|---|---|
| Zero-Limit-Agency/ZeroLimitAgency | public | actif (site principal + TV + comptes) | Next 16.4.6, React 18.3, JS, npm | `>=20.9 <23` / .nvmrc 20 → `>=24 <25` / .nvmrc 24 / .node-version 24 | `ci.yml` : checkout et setup-node épinglés par SHA | 0 | `npm ci`, 266 tests (265 ok, 1 ignoré), build OK sous Node 24.24.0. Retards sans urgence : next 16.5.1, React 19, openai 7, supabase-js 2.120 |
| nfr33z3r/ZeroLimitAI | privé | actif (Zero Limit AI) | Next 16.4.6, React 19.3.1, TS 5.9.3, npm | déjà `>=24 <25` | `check.yml` épinglé | 0 | aucun ancien drapeau `--experimental-default-type` |
| Zero-Limit-Agency/discord-bot | public | historique / à confirmer (dernier push 05/11/2026) | discord.js 14, npm | aucune contrainte (`engines`, `.nvmrc`, CI absents) | aucune | non mesuré | Branding « Zero Limit Agency » dans package.json/README ; accès en lecture seule : **non modifié**. Proposé : `engines >=24`, `.nvmrc 24`, renommage de l'auteur, après décision sur son avenir |
| Zero-Limit-Agency/Synaptic | privé | mémoire stratégique (Markdown) | aucun | sans objet | — | — | lecture seule |
| nfr33z3r/codex-weekly-maintenance | public | outillage personnel | non inspecté (accès non ouvert) | — | — | — | hors périmètre |

Avant/après npm audit (production) : Agency 0 → 0 ; AI 0 → 0. Zéro alerte ne prouve pas l'absence de risque (voir `docs/security`).

Les projets indépendants du fondateur ne font pas partie de cet inventaire et n'ont pas été inspectés.
