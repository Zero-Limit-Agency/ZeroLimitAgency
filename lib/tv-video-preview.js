import "server-only";

export const sampleHero = `
<section class="tv-video-hero" aria-labelledby="tv-video-title">
  <video class="tv-video-background" src="/tv-preview/hero-sample.mp4" poster="/tv-preview/hero-poster.jpg" muted loop playsinline preload="metadata" aria-hidden="true"></video>
  <div class="tv-video-shade"></div>
  <div class="tv-video-content">
    <h1 id="tv-video-title" data-hero-title data-i="videoTitle">Le jeu change.</h1>
    <p data-hero-description data-i="videoDescription">Décrypte l’actualité Fortnite avec Zero Limit TV. Les annonces, les temps forts et la scène compétitive, au même endroit.</p>
    <a class="tv-video-cta" data-hero-cta href="#fil"><span data-i="videoCta">Explorer le fil</span><span aria-hidden="true">↓</span></a>
  </div>
  <button class="tv-video-toggle" type="button" aria-label="Mettre la vidéo en pause" hidden>
    <span aria-hidden="true"></span>
  </button>
</section>`;

export function applyVideoPreview(page) {
  return page
    .replace("</head>", '<link rel="stylesheet" href="/tv-preview/hero.css"><script type="module" src="/tv-preview/video.js"></script></head>')
    .replace('data-feed-url="/api/public/tv-preview"', 'class="tv-video-page" data-feed-url="/api/public/tv-preview"')
    .replace(/<section class="banner"[\s\S]*?<\/section>/, () => sampleHero);
}
