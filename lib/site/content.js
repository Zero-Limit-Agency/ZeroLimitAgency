// CONTENU du site public Zero Limit (aucune logique, aucune présentation). Le design définitif peut remplacer les
// composants de components/site/* sans toucher à ce fichier. Les statuts de produits sont REELS : les mettre à
// jour ici dès qu'un produit change d'état.
export const SITE = {
  name: "Zero Limit",
  tagline: "Beyond Every Limit",
  alternateNames: ["ZeroLimit", "Zero Limit esport"],
  origin: process.env.SITE_ORIGIN || "https://zerolimit.agency",
  contactEmail: "contact@zerolimit.agency",
  // Liens officiels communiqués par le fondateur (13/12/2026). Identifiants exacts : TV = Z0LimitTV (avec un zéro).
  social: {
    x: { label: "Zero Limit sur X", href: "https://x.com/ZeroLimitDev", handle: "@ZeroLimitDev" },
    tvX: { label: "Zero Limit TV sur X", href: "https://x.com/Z0LimitTV", handle: "@Z0LimitTV" },
    tvSite: { label: "Zero Limit TV", href: "https://tv.zerolimit.agency" }
  }
};

export const NAV = [
  ["Produits", "/produits"],
  ["Ressources", "/ressources"],
  ["Actualités", "/actualites"],
  ["À propos", "/a-propos"],
  ["Contact", "/contact"]
];

export const PRODUCTS = [
  {
    slug: "ai",
    name: "Zero Limit AI",
    logo: "/assets/AI-logo.png",
    status: "En développement — bêta privée à venir",
    available: false,
    summary: "Une intelligence artificielle spécialisée pour les professionnels de l’esport : managers et agents, coachs et analystes, community managers, dirigeants.",
    available_now: ["Aucune offre commerciale ouverte.", "Le produit est en cours de construction ; une bêta privée sur invitation est prévue avant tout lancement public."],
    features: ["Assistant IA par métier avec calculs réalisés par des outils déterministes", "Références de sources vérifiées", "Documents privés lus uniquement avec votre accord", "Comparateur de joueurs Fortnite et analytics de réseaux sociaux"],
    next: "Bêta privée sur invitation, puis ouverture progressive. Aucune date n’est garantie.",
    link: null
  },
  {
    slug: "tv",
    name: "Zero Limit TV",
    logo: "/assets/TV-logo.png",
    status: "En ligne",
    available: true,
    summary: "Le média Zero Limit consacré à Fortnite et à son écosystème compétitif.",
    available_now: ["Un fil de publications Fortnite mis à jour par l’équipe.", "Une communauté à rejoindre sur X."],
    features: ["Fil de publications", "Lien vers le compte X officiel"],
    next: "Évolution vers un média éditorial plus complet (articles, décryptages, résultats vérifiés).",
    link: { href: "https://tv.zerolimit.agency", label: "Ouvrir Zero Limit TV" }
  }
];

export const HOME = {
  eyebrow: "Esport · Fortnite · Intelligence artificielle",
  title: "Des produits pour faire grandir l’esport professionnel.",
  lead: "Zero Limit construit des outils et des contenus pour les personnes qui font vivre la compétition : une IA spécialisée pour les professionnels et un média Fortnite. Nous commençons par Fortnite et l’Europe, avec une ambition internationale.",
  mission: "Apporter aux acteurs de l’esport des outils et des contenus assez spécialisés, fiables et utiles pour améliorer concrètement leur travail.",
  vision: "Un esport professionnel structuré autour de données vérifiables, de méthodes claires et de décisions documentées.",
  principles: [
    ["Spécialisation", "Un métier, des tâches claires : pas un assistant qui prétend tout faire."],
    ["Vérifiabilité", "Les chiffres viennent d’outils de calcul, les sources sont visibles, les données manquantes sont signalées."],
    ["Confidentialité", "Vos documents et votre mémoire vous appartiennent."],
    ["Honnêteté", "Aucune performance annoncée sans mesure, aucune fonctionnalité présentée comme disponible quand elle ne l’est pas."]
  ]
};

export const ABOUT = {
  sections: [
    ["Identité", "Zero Limit est une organisation qui développe des produits technologiques et éditoriaux pour l’écosystème esport. Notre signature : Beyond Every Limit. L’ancienne activité d’agence est abandonnée ; seule une partie de son infrastructure technique est réutilisée."],
    ["Mission", HOME.mission],
    ["Vision", HOME.vision],
    ["Esport", "Nous commençons par Fortnite et l’Europe. L’esport professionnel se structure — budgets, contrats, partenaires, données — et ses acteurs ont besoin d’outils à la hauteur de ces responsabilités."],
    ["Technologie", "Plusieurs fournisseurs d’IA possibles, aucun choix définitif sans évaluation comparative ; des calculs faits par des outils déterministes ; des références de sources vérifiées côté serveur."],
    ["Intelligence artificielle", "Nous concevons l’IA comme un assistant spécialisé, vérifiable et privé. Les cinq modes de Zero Limit AI sont des configurations de routage, pas cinq modèles entraînés séparément."],
    ["Approche internationale", "Contenus en français et en anglais, terminologie esport internationale, sans traduction automatique de masse."]
  ]
};

export const CONTACT_TOPICS = [
  { key: "general", label: "Demande générale", subject: "Demande générale" },
  { key: "partenariats", label: "Partenariats", subject: "Partenariat" },
  { key: "presse", label: "Presse", subject: "Presse" },
  { key: "ai", label: "Zero Limit AI (bêta, informations)", subject: "Zero Limit AI" },
  { key: "tv", label: "Zero Limit TV", subject: "Zero Limit TV" },
  { key: "compte", label: "Mon compte (assistance)", subject: "Assistance compte" }
];

export const LEGAL_LINKS = [
  ["Mentions légales", "/mentions-legales"],
  ["Confidentialité", "/politique-de-confidentialite"],
  ["Conditions d’utilisation", "/conditions-generales-d-utilisation"]
];
