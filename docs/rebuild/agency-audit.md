# Audit de l'ancienne activité Agency (13 décembre 2026)

Le nom « Agency » apparaît aussi dans le nom du dépôt, du domaine `zerolimit.agency` et de l'organisation GitHub : **ce n'est pas une fonctionnalité commerciale active**. Décision fondateur confirmée dans Synaptic (`businesses/zero-limit.md`) : Zero Limit est la maison mère, le SaaS Agency est abandonné, DropMap et Tweaks sont abandonnés.

## 1. Exclusivement l'ancienne activité commerciale → retiré (code)
Ancienne page d'accueil (offres, formations, témoignages de démonstration, tarifs, « Certified »), `app/learn-youtube/**` (formation YouTube) et sa gestion (`/admin/formations`, API formations/learn-youtube, `lib/learn-youtube`, composants), DropMap (`app/dropmap`, `/admin/dropmap`, API, `lib/dropmap`, composants), éditeur de contenu de l'ancien site (`/api/admin/site-content`, `site-content-editor`), prise de contact commerciale `/api/contact` (formulaire d'inscription client + Drive + e-mails), ancien site statique `legacy-static/`, composants `components/marketing/*`, scripts DropMap/formation, runbook formation.

## 2. Utilisé par Zero Limit ID → conservé
Authentification (`/connexion`, `/inscription`, `/mot-de-passe-oublie`, `/confirmation`, `/nouveau-mot-de-passe`), `/api/id/*`, espaces et invitations (`/espace/**`, `/api/spaces`, `/api/team`), console propriétaire (`/owner`), `lib/zero-limit-id`, droits produit (`product_admin_access`).

## 3. Utilisé par Zero Limit TV → conservé, non modifié
Runtime TV (`tv-runtime/`, `/tv-release`, `/preview-tv`, `/tv-site`, `/api/public/tv*`, `lib/tv-*`), administration TV (`/admin/tv`), maintenance TV propre.

## 4. Utilisé par l'administration → modernisé
`/admin` : vue générale, produits, contenus, maintenance, archives, paramètres (plus de « Demandes / Clients / Formation / DropMap »). Les droits produit (un administrateur TV n'obtient pas les autres produits) sont inchangés.

## 5. Conservé isolé pour raisons légales, historiques ou techniques (utilité incertaine → documenté, pas supprimé)
| Élément | Raison | Action recommandée |
|---|---|---|
| `/espace-client`, `/admin/[applicationId]`, API client/collaboration/newsletter/post-call-zero | Anciens clients : accès et documents contractuels | Garder en noindex ; décider d'une date d'archivage avec le fondateur et exporter avant retrait |
| `/conditions-generales-de-vente`, `/politique-de-remboursement` | Documents contractuels de l'ancienne activité | Conservés en archive (noindex, hors sitemap) |
| `/api/billing/stripe/webhook`, `lib/billing` | Peut encore alimenter des droits (ID) ; Stripe distant actif | Ne pas retirer avant l'étude Stripe (voir `supabase-retirement-plan.md`) |
| `/api/google/oauth/*`, `lib/google` | Utilisé par le suivi des anciens dossiers (Drive) | Vérifier l'usage réel puis retirer |
| `lib/site-content.js` | Réglages de support lus par l'espace client | Retirer avec l'espace client |
| `/api/admin/market`, `global-market-editor` | Réglage hérité dont l'usage n'est pas documenté | À examiner avec le fondateur |
| E-mails transactionnels (`lib/emails/zero-limit.js`) | Textes mentionnant Agency, utilisés par l'activation des anciens clients | Réviser lors de l'archivage |
| `/discord/*` | Pages exigées par la plateforme Discord pour le bot (dépôt séparé) | Hors périmètre ; titres mentionnent encore Agency |

## 6. À moderniser plus tard
Textes juridiques définitifs, e-mails, `globals.css` (8 000 lignes d'ancien style, encore utilisé par admin/auth), schéma Supabase (voir plan de retrait).
