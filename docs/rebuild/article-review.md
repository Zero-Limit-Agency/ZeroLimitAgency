# Rapport de vérification des 25 articles (13 décembre 2026)

Aucun article n'est publié (tous `draft`, assistés par IA). Revue réelle du contenu, pas seulement des métadonnées. Sources officielles uniquement relevées via des **extraits de résultats de recherche** (le réseau de la session n'autorise pas fortnite.com) : toute affirmation de compétition exige une relecture humaine du règlement complet.

## Tableau
| Langue | Marque | Slug | Type | Mots | Sources | Valable jusqu'au | Vérifié |
|---|---|---|---|---|---|---|---|
| en | ai | `ai-in-esports-guide` | pillar | 425 | 1 | 2027-03-31 | oui |
| en | ai | `evaluating-a-fortnite-player-method` | guide | 238 | 0 | — | oui |
| en | zerolimit | `who-is-zero-limit` | brand | 183 | 0 | — | oui |
| fr | ai | `community-management-esport-guide` | pillar | 539 | 0 | — | oui |
| fr | ai | `comparer-plusieurs-comptes-sociaux-esport` | guide | 246 | 0 | — | oui |
| fr | ai | `comprendre-les-fncs-pour-les-professionnels` | guide | 413 | 2 | 2027-01-31 | **non** |
| fr | ai | `confidentialite-donnees-ia-esport` | guide | 266 | 0 | — | oui |
| fr | ai | `esport-fortnite-guide` | pillar | 613 | 2 | 2027-01-31 | **non** |
| fr | ai | `evaluer-un-joueur-fortnite-methode` | guide | 500 | 0 | — | oui |
| fr | ai | `gestion-structure-esport-guide` | pillar | 505 | 0 | — | oui |
| fr | ai | `ia-et-esport-guide` | pillar | 536 | 1 | 2027-03-31 | oui |
| fr | ai | `ia-specialisee-vs-generaliste` | guide | 298 | 0 | — | oui |
| fr | ai | `management-esport-guide` | pillar | 616 | 0 | — | oui |
| fr | ai | `metier-manager-esport` | guide | 339 | 0 | — | oui |
| fr | ai | `organiser-le-scouting-esport` | guide | 233 | 0 | — | oui |
| fr | ai | `rapport-de-scouting-modele` | pro | 224 | 0 | — | oui |
| fr | ai | `regions-competitives-fortnite` | guide | 241 | 1 | 2027-01-31 | **non** |
| fr | ai | `reporting-reseaux-sociaux-esport-modele` | pro | 178 | 0 | — | oui |
| fr | ai | `roi-sponsoring-esport-calcul` | pro | 267 | 0 | — | oui |
| fr | ai | `tresorerie-structure-esport-runway` | pro | 194 | 0 | — | oui |
| fr | ai | `verifier-les-sources-ia-esport` | guide | 244 | 0 | — | oui |
| fr | tv | `comprendre-le-format-fncs-brouillon` | guide | 220 | 2 | 2027-01-31 | **non** |
| fr | tv | `lexique-fortnite-competitif` | guide | 233 | 0 | — | oui |
| fr | zerolimit | `notre-approche-technologique` | brand | 248 | 0 | — | oui |
| fr | zerolimit | `qui-est-zero-limit` | brand | 254 | 0 | — | oui |

« Vérifié : non » = date de vérification volontairement **retirée** (FNCS, régions, guide Fortnite, brouillon TV) : le workflow interdit la demande de relecture tant qu'un humain n'a pas relu le règlement complet et saisi la date.

## Constats
1. **Profondeur** : le premier jet était trop court pour des « piliers » (180–330 mots). J'ai étoffé 7 articles (3 piliers management / community / structure, le pilier Fortnite, l'évaluation d'un joueur, le métier de manager) avec exemples chiffrés fictifs signalés, tableaux, FAQ. Les autres guides restent concis (200–300 mots) : **prêts pour une relecture éditoriale mais à approfondir avec l'expérience réelle des relecteurs** avant de prétendre à une référence.
2. **Exactitude** : aucune statistique de marché, aucun témoignage ni expert inventé. Les exemples chiffrés sont explicitement fictifs. Formules vérifiées par recalcul (ROI, runway, taux de victoire, éliminations/match) et alignées avec les outils du produit (CPM, CPC, ROI, runway).
3. **Faits Fortnite** : limités à ce qui apparaît dans les pages officielles Epic (règlement FNCS 2026, règlement Solos, divisions, versions régionales, règles générales, droit d'Epic de modifier). Les seuils de qualification diffèrent selon la langue/région dans les résultats consultés : **aucun seuil repris**. Validité fixée au 31 janvier 2027.
4. **Affirmations produit** : « bêta privée à venir », outils déterministes, références vérifiées côté serveur, mémoire modifiable : conformes à l'état réel du dépôt. « Aucun entraînement sur les données privées » = engagement de conception, présenté comme tel.
5. **Doublons** : `ia-specialisee-vs-generaliste` recoupe partiellement le tableau « ce qu'elle ne doit pas faire seule » du pilier IA (angle différent : choix d'outil) ; `reporting-…` / `comparer-plusieurs-comptes-…` complémentaires ; pas de pages jumelles. Les copies dans le dépôt principal (`content/articles/`) dupliquent ce corpus : voir `docs/rebuild/editorial-architecture.md` (source unique à terme).
6. **Titres/descriptions** : titres 55–80 caractères (3 à raccourcir pour éviter la troncature : FNCS 79, régions 80, confidentialité 74) ; descriptions 146–182 (≤ 160 idéal). À ajuster à la relecture.
7. **Liens internes** : tous valides (contrôle automatique). Chaque guide renvoie à son pilier.
8. **Intentions** : requêtes réelles non mesurées (aucun outil de mots-clés) → hypothèses à valider avec Search Console.

## Prêts pour relecture éditoriale (priorité)
1. `ia-et-esport-guide` (+ EN) — cohérent avec la doc Google ; valable jusqu'au 31/03/2027.
2. `evaluer-un-joueur-fortnite-methode` (+ EN), `organiser-le-scouting-esport`, `rapport-de-scouting-modele`, `management-esport-guide`, `metier-manager-esport`.
3. `roi-sponsoring-esport-calcul`, `tresorerie-structure-esport-runway`, `gestion-structure-esport-guide` (relecture comptable/juridique recommandée).
4. `community-management-esport-guide`, `comparer-plusieurs-comptes-sociaux-esport`, `reporting-reseaux-sociaux-esport-modele`.
5. `qui-est-zero-limit` (+ EN), `notre-approche-technologique`, `confidentialite-donnees-ia-esport`, `verifier-les-sources-ia-esport`, `ia-specialisee-vs-generaliste`.
**À ne pas relire avant vérification du règlement complet** : `comprendre-les-fncs-pour-les-professionnels`, `regions-competitives-fortnite`, `esport-fortnite-guide`, brouillons TV.

## Corrections appliquées dans cette passe
Ajout de sections de fond (voir 1), dates de validité des conseils sensibles au temps, retrait des dates de vérification non méritées, commentaires de vérification humaine dans les sources, reformulation « relevées dans des extraits ».
