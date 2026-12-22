import { BOT_ORIGIN } from "@/lib/bot-host";

export const DISCORD_BOT_CONFIG = {
  name: process.env.NEXT_PUBLIC_DISCORD_BOT_NAME || "Bot Discord Zero Limit",
  supportEmail: "contact@zerolimit.agency",
  privacyEmail: "clients@zerolimit.agency",
  orderUrl: `mailto:contact@zerolimit.agency?subject=${encodeURIComponent("Création de serveur Discord")}`,
  statusUrl: "https://status.zerolimit.agency",
  legalLastUpdated: "22 décembre 2026"
};

// Éditeur du bot. À COMPLÉTER avant la mise en ligne : tant qu'un champ est vide, la page affiche « à compléter ».
export const BOT_PUBLISHER = {
  name: "",
  address: "",
  phone: "",
  registration: "" // SIRET, dès que l'activité est déclarée
};

export const BOT_PRICING = [
  { name: "Serveur", price: "10 à 20 €", period: "par mois", text: "Création du serveur, réglages et modifications. Le montant dépend de sa taille et de vos besoins." },
  { name: "Fonctionnalités et assistance", price: "+ 5 €", period: "par mois", text: "En option : tickets, vocaux temporaires, annonces et autres fonctions en direct, avec une assistance." }
];

export function botMeta({ title, description, path }) {
  const url = BOT_ORIGIN + path;
  return {
    title: { absolute: title }, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Zero Limit", type: "website", locale: "fr_FR", images: [{ url: "https://zerolimit.agency/icon-1024.png", width: 1024, height: 1024, alt: "Logo Zero Limit" }] },
    twitter: { card: "summary", title, description }
  };
}
