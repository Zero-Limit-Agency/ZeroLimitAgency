const video = document.querySelector(".tv-video-background");
const toggle = document.querySelector(".tv-video-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function playVideo() {
  if (!reducedMotion.matches) video.play().catch(() => {});
}

function updateToggle() {
  const language = document.documentElement.lang;
  const labels = language === "en" ? ["Play video", "Pause video"] : ["Lire la vidéo", "Mettre la vidéo en pause"];
  toggle.setAttribute("aria-label", labels[video.paused ? 0 : 1]);
  toggle.classList.toggle("is-playing", !video.paused);
}

toggle.hidden = false;
toggle.addEventListener("click", () => video.paused ? video.play().catch(() => {}) : video.pause());
for (const event of ["play", "pause"]) video.addEventListener(event, updateToggle);
new MutationObserver(updateToggle).observe(document.documentElement, { attributeFilter: ["lang"] });
reducedMotion.addEventListener("change", () => reducedMotion.matches ? video.pause() : playVideo());
updateToggle();
playVideo();

const form = document.querySelector(".tv-editor-form");
if (form) {
  const status = form.querySelector(".tv-editor-status");
  const button = document.querySelector("[data-hero-cta]");
  let objectUrl;

  form.addEventListener("submit", (event) => event.preventDefault());
  for (const [field, selector] of [
    ["title", "[data-hero-title]"],
    ["description", "[data-hero-description]"],
    ["cta", "[data-hero-cta] span:first-child"],
  ]) {
    const input = form.elements.namedItem(field);
    input.addEventListener("input", () => {
      document.querySelector(selector).textContent = input.value;
    });
  }

  const url = form.elements.namedItem("url");
  url.addEventListener("input", () => {
    const value = url.value.trim();
    const allowed = value === "#fil" || /^https:\/\/[^\s]+$/i.test(value);
    button.href = allowed ? value : "#fil";
    status.textContent = allowed ? "Lien mis à jour dans l’aperçu." : "Saisis une URL HTTPS ou #fil.";
  });
  button.addEventListener("click", (event) => {
    event.preventDefault();
    status.textContent = `Lien du bouton : ${button.getAttribute("href")}`;
  });

  form.elements.namedItem("video").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!/\.(mp4|webm)$/i.test(file.name) || file.size > 50_000_000) {
      status.textContent = "Sélectionne un MP4 ou un WebM de 50 Mo maximum.";
      event.target.value = "";
      return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;
    video.load();
    playVideo();
    status.textContent = `${file.name} est affiché dans l’aperçu.`;
  });
  video.addEventListener("error", () => {
    status.textContent = "Cette vidéo ne peut pas être lue par ton navigateur.";
  });
}
