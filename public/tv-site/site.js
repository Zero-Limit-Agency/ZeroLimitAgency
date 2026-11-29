import { brand } from "./brand.js";

const copy = {
  fr: {
    feed: "Le fil",
    join: "Rejoindre notre canal X",
    feature: "À la une",
    title: "Fortnite au centre.",
    subtitle: "La communauté autour.",
    deck: "Actualités, temps forts et échanges. Retrouvez l’essentiel avec Zero Limit TV.",
    news: "Actualités",
    highlights: "Temps forts",
    community: "Communauté",
    visit: "Voir @Z0LimitTV sur X",
    loadingFeed: "Chargement du fil…",
    emptyFeed: "Aucune publication pour le moment.",
    unavailableFeed: "Le fil est temporairement indisponible.",
    openPost: "Voir la publication sur X",
    embedPost: "Afficher la publication ici",
    unavailablePost: "X ne permet pas d’afficher cette publication ici.",
    morePosts: "Voir plus de publications",
    slogan: "Fortnite, sans limite.",
    prev: "Précédent",
    next: "Suivant",
  },
  en: {
    feed: "The feed",
    join: "Join our X channel",
    feature: "Featured",
    title: "Fortnite at the centre.",
    subtitle: "Community all around.",
    deck: "News, highlights and conversations. Get the latest from Zero Limit TV.",
    news: "News",
    highlights: "Highlights",
    community: "Community",
    visit: "View @Z0LimitTV on X",
    loadingFeed: "Loading the feed…",
    emptyFeed: "No posts yet.",
    unavailableFeed: "The feed is temporarily unavailable.",
    openPost: "View the post on X",
    embedPost: "Show the post here",
    unavailablePost: "X could not display this post here.",
    morePosts: "Load more posts",
    slogan: "Fortnite, without limits.",
    prev: "Previous",
    next: "Next",
  },
};

const byId = (id) => document.getElementById(id);
const image = (src, alt = "") => {
  const element = document.createElement("img");
  element.src = src;
  element.alt = alt;
  return element;
};

let language = "fr";
try {
  if (localStorage.getItem("tv-language") === "en") language = "en";
} catch {}

let slide = 0;
const slides = () => [{ fr: copy.fr, en: copy.en }, ...brand.slides];

function renderSlide() {
  const content = slides()[slide][language];
  for (const key of ["title", "subtitle", "deck"])
    document.querySelector(`[data-i="${key}"]`).textContent = content[key];
  byId("slide-position").textContent = `${slide + 1} / ${slides().length}`;
  document.querySelector(".slide-controls").hidden = slides().length < 2;
}

function translate() {
  const text = copy[language];
  document.documentElement.lang = language;
  document.title = `${text.feed} · Zero Limit TV`;
  document.querySelectorAll("[data-i]").forEach((element) => {
    element.textContent = text[element.dataset.i];
  });
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.lang === language),
    );
  });
  byId("prev").setAttribute("aria-label", text.prev);
  byId("next").setAttribute("aria-label", text.next);
  renderSlide();
}

if (brand.logo)
  document.querySelectorAll(".brand").forEach((link) => {
    link.prepend(image(brand.logo));
  });

for (const service of ["tiktok", "discord"]) {
  if (!brand[service]) continue;
  const link = document.createElement("a");
  link.href = brand[service];
  link.setAttribute("aria-label", service === "tiktok" ? "TikTok" : "Discord");
  link.append(image(`/tv-site/icons/${service}.svg`));
  document
    .querySelector(".socials")
    [service === "tiktok" ? "prepend" : "append"](link);
}

document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => {
    language = button.dataset.lang;
    try {
      localStorage.setItem("tv-language", language);
    } catch {}
    translate();
    renderFeed();
  });
});

for (const [id, direction] of [
  ["prev", -1],
  ["next", 1],
]) {
  byId(id).addEventListener("click", () => {
    slide = (slide + direction + slides().length) % slides().length;
    renderSlide();
  });
}

let posts = [];
let visibleCount = 6;
let feedStatus = "loadingFeed";
let widgetRequest;

function loadWidgets() {
  widgetRequest ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    const timeout = setTimeout(reject, 8000);
    script.addEventListener(
      "load",
      () => {
        clearTimeout(timeout);
        const widgets = window.twttr?.widgets;
        if (widgets?.createTweet) resolve(widgets);
        else reject();
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => {
        clearTimeout(timeout);
        reject();
      },
      { once: true },
    );
    document.head.append(script);
  });
  return widgetRequest;
}

function postCard(post) {
  const text = copy[language];
  const card = document.createElement("article");
  card.className = "publication";
  const author = document.createElement("h3");
  author.textContent = post.author;
  const date = document.createElement("time");
  date.dateTime = post.publishedAt;
  date.textContent = new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
  }).format(new Date(post.publishedAt));
  card.append(author, date);
  if (post.text) {
    const excerpt = document.createElement("p");
    excerpt.textContent = post.text;
    card.append(excerpt);
  }
  const link = document.createElement("a");
  link.href = `https://x.com/Z0LimitTV/status/${post.id}`;
  link.textContent = text.openPost;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = text.embedPost;
  const embed = document.createElement("div");
  details.append(summary, embed);
  details.addEventListener("toggle", async () => {
    if (!details.open || details.dataset.requested) return;
    details.dataset.requested = "true";
    try {
      const widgets = await loadWidgets();
      const result = await widgets.createTweet(post.id, embed, {
        theme: "dark",
        dnt: true,
        lang: language,
      });
      if (!result) embed.textContent = text.unavailablePost;
    } catch {
      embed.textContent = text.unavailablePost;
    }
  });
  card.append(link, details);
  return card;
}

function renderFeed() {
  const status = byId("feed-status");
  status.textContent = feedStatus ? copy[language][feedStatus] : "";
  status.hidden = !feedStatus;
  byId("tv-feed").replaceChildren(
    ...posts.slice(0, visibleCount).map(postCard),
  );
  byId("more-publications").hidden = posts.length <= visibleCount;
}

byId("more-publications").addEventListener("click", () => {
  const newCount = visibleCount + 6;
  byId("tv-feed").append(...posts.slice(visibleCount, newCount).map(postCard));
  visibleCount = newCount;
  byId("more-publications").hidden = posts.length <= visibleCount;
});

async function loadFeed() {
  try {
    const response = await fetch("/api/public/tv", { cache: "no-store" });
    if (!response.ok) throw new Error("unavailable");
    const feed = await response.json();
    posts = feed.posts || [];
    feedStatus = posts.length ? "" : "emptyFeed";
  } catch {
    feedStatus = "unavailableFeed";
  }
  renderFeed();
}

translate();
loadFeed();
