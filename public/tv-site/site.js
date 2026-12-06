import { brand } from "./brand.js";

const copy = {
  fr: {
    feed: "Le fil",
    join: "Rejoindre notre canal X",
    feature: "À la une",
    videoTitle: "Le jeu change.",
    videoDescription: "Décrypte l’actualité Fortnite avec Zero Limit TV. Les annonces, les temps forts et la scène compétitive, au même endroit.",
    videoCta: "Explorer le fil",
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
    openPhoto: "Ouvrir la photo sur X",
    openVideo: "Ouvrir la vidéo sur X",
    likes: "J’aime",
    embedPost: "Afficher la publication ici",
    unavailablePost: "X ne permet pas d’afficher cette publication ici.",
    morePosts: "Voir plus de publications",
    slogan: "#FortniteInsiders",
    prev: "Précédent",
    next: "Suivant",
  },
  en: {
    feed: "The feed",
    join: "Join our X channel",
    feature: "Featured",
    videoTitle: "Game on.",
    videoDescription: "Follow Fortnite news with Zero Limit TV. Announcements, highlights and competitive play in one place.",
    videoCta: "Explore the feed",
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
    openPhoto: "Open the photo on X",
    openVideo: "Open the video on X",
    likes: "Likes",
    embedPost: "Show the post here",
    unavailablePost: "X could not display this post here.",
    morePosts: "Load more posts",
    slogan: "#FortniteInsiders",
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
let slideTimer;
const slides = () => brand.slides.length ? brand.slides : [{ fr: copy.fr, en: copy.en }];

function renderSlide() {
  const current = slides()[slide];
  const banner = document.querySelector(".banner");
  if (!banner) return;
  const artwork = Boolean(current.image);
  banner.classList.toggle("banner-with-artwork", artwork);
  for (const selector of [".lead", ".topics"]) banner.querySelector(selector).hidden = artwork;
  if (artwork) {
    let track = banner.querySelector(".banner-track");
    if (!track) {
      track = document.createElement("div");
      track.className = "banner-track";
      banner.prepend(track);
    }
    track.replaceChildren(...slides().map((item, index) => {
      const visual = image(item.image, item[language]?.alt || item.fr?.alt || "Zero Limit TV");
      visual.width = 2496;
      visual.height = 640;
      const frame = document.createElement(item.href ? "a" : "div");
      frame.className = "banner-artwork";
      if (item.href) frame.href = item.href;
      frame.inert = index !== slide;
      frame.setAttribute("aria-hidden", String(index !== slide));
      frame.append(visual);
      return frame;
    }));
    track.style.transform = `translateX(-${slide * 100}%)`;
    banner.removeAttribute("aria-labelledby");
    banner.setAttribute("aria-label", copy[language].feature);
  } else {
    banner.removeAttribute("aria-label");
    banner.setAttribute("aria-labelledby", "headline");
    const content = current[language];
    for (const key of ["title", "subtitle", "deck"])
      document.querySelector(`[data-i="${key}"]`).textContent = content[key];
  }
  const dots = banner.querySelector(".slide-dots");
  if (!dots.children.length) {
    slides().forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.addEventListener("click", () => {
        slide = index;
        renderSlide();
        restartSlides();
      });
      dots.append(dot);
    });
  }
  [...dots.children].forEach((dot, index) => {
    dot.setAttribute("aria-label", (language === "fr" ? "Bannière " : "Banner ") + (index + 1));
    dot.setAttribute("aria-pressed", String(index === slide));
  });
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
  document.querySelector(".slide-dots")?.setAttribute("aria-label", language === "fr" ? "Bannières" : "Banners");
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

function restartSlides() {
  clearInterval(slideTimer);
  if (!document.querySelector(".banner") || slides().length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  slideTimer = setInterval(() => {
    const banner = document.querySelector(".banner");
    if (document.hidden || banner.matches(":hover, :focus-within")) return;
    slide = (slide + 1) % slides().length;
    renderSlide();
  }, 5000);
}

if (brand.channel) document.querySelector(".channel").href = brand.channel;

let posts = [];
let pagesShown = 1;
let feedStatus = "loadingFeed";
let widgetRequest;
const grid = byId("tv-feed");
const more = byId("more-publications");
const phone = matchMedia("(max-width: 680px)");
const tablet = matchMedia("(max-width: 1024px)");
const pageSize = () => phone.matches ? 3 : tablet.matches ? 4 : 6;
const flags = /([\u{1F1E6}-\u{1F1FF}]{2}|\u{1F3F4}[\u{E0061}-\u{E007A}]+\u{E007F})/gu;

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

function postText(value) {
  const excerpt = document.createElement("p");
  excerpt.className = "publication-text";
  const clean = value.replace(/(?:https?:\/\/)?pic\.twitter\.com\/[a-zA-Z0-9]+/gi, "")
    .replace(/https:\/\/(?:www\.)?(?:x|twitter)\.com\/[a-zA-Z0-9_]+\/status\/\d+\/(?:photo|video)\/\d+(?:\?[^\s]*)?/gi, "")
    .replace(/[ \t]+\n/g, "\n").trim();
  for (const [index, part] of clean.split(flags).entries()) {
    if (index % 2 === 0) {
      excerpt.append(part);
    } else {
      const flag = document.createElement("span");
      flag.className = "publication-flag";
      flag.textContent = part;
      excerpt.append(flag);
    }
  }
  return excerpt;
}

function mediaLink(media, url, text) {
  const link = document.createElement("a");
  link.className = "publication-media";
  link.href = url;
  const video = media.kind === "video";
  link.setAttribute("aria-label", video ? text.openVideo : text.openPhoto);
  const preview = image(media.url, media.alt || "");
  preview.loading = "lazy";
  preview.decoding = "async";
  if (media.width && media.height) {
    preview.width = media.width;
    preview.height = media.height;
  }
  link.append(preview);
  if (video) {
    const play = document.createElement("span");
    play.className = "publication-play";
    play.setAttribute("aria-hidden", "true");
    link.append(play);
  }
  return link;
}

function postCard(post) {
  const text = copy[language];
  const card = document.createElement("article");
  card.className = "publication";
  const author = document.createElement("h3");
  author.textContent = post.author;
  const heading = document.createElement("div");
  heading.className = "publication-author";
  if (brand.logo) heading.append(image(brand.logo));
  heading.append(author);
  const date = document.createElement("time");
  date.dateTime = post.publishedAt;
  date.textContent = new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
  }).format(new Date(post.publishedAt));
  card.append(heading, date);
  const excerpt = postText(post.text ?? "");
  const hasText = Boolean(excerpt.textContent);
  if (hasText) card.append(excerpt);
  const url = "https://x.com/Z0LimitTV/status/" + post.id;
  if (post.mediaPreview) card.append(mediaLink(post.mediaPreview, url, text));
  if (Number.isSafeInteger(post.likeCount) && post.likeCount >= 0) {
    const likes = document.createElement("p");
    likes.className = "publication-likes";
    likes.textContent = new Intl.NumberFormat(language).format(post.likeCount) + " " + text.likes;
    card.append(likes);
  }
  const link = document.createElement("a");
  link.href = url;
  link.textContent = text.openPost;
  card.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.target.closest("a, button, details, input, select, textarea") ||
        window.getSelection()?.toString()) return;
    link.click();
  });
  link.className = "publication-source";
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = text.embedPost;
  const embed = document.createElement("div");
  embed.className = "publication-embed";
  details.append(summary, embed);
  details.addEventListener("toggle", async () => {
    if (!details.open || details.dataset.requested) return;
    details.dataset.requested = "true";
    try {
      const widgets = await loadWidgets();
      const result = await widgets.createTweet(post.id, embed, {
        conversation: "none",
        theme: "dark",
        dnt: true,
        lang: language,
      });
      if (!result) embed.textContent = text.unavailablePost;
    } catch {
      embed.textContent = text.unavailablePost;
    }
  });
  if (!hasText && !post.mediaPreview) details.open = true;
  card.append(link, details);
  return card;
}

function renderFeed() {
  const status = byId("feed-status");
  status.textContent = feedStatus ? copy[language][feedStatus] : "";
  status.hidden = !feedStatus;
  const visibleCount = pageSize() * pagesShown;
  grid.replaceChildren(...posts.slice(0, visibleCount).map(postCard));
  more.hidden = posts.length <= visibleCount;
}

more.addEventListener("click", () => {
  const size = pageSize();
  const previouslyShown = size * pagesShown++;
  grid.append(...posts.slice(previouslyShown, previouslyShown + size).map(postCard));
  more.hidden = posts.length <= previouslyShown + size;
});
for (const breakpoint of [phone, tablet]) breakpoint.addEventListener("change", renderFeed);

async function loadFeed() {
  try {
    const response = await fetch(document.body.dataset.feedUrl || "/api/public/tv", { cache: "no-store" });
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
restartSlides();
loadFeed();
