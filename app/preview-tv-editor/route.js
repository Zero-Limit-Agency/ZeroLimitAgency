import { isTvPreviewEnabled } from "@/lib/tv-host";
import { sampleHero } from "@/lib/tv-video-preview";

export const dynamic = "force-dynamic";

export function GET() {
  if (!isTvPreviewEnabled()) return new Response(null, { status: 404 });

  return new Response(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Vidéo d’accueil · Administration Zero Limit TV</title>
  <link rel="icon" href="/tv-site/brand/favicon.png?v=4">
  <link rel="stylesheet" href="/tv-preview/hero.css">
  <script type="module" src="/tv-preview/video.js"></script>
</head>
<body class="tv-editor">
  <header class="tv-editor-header">
    <div><img src="/tv-site/brand/logo.webp" alt="" width="42" height="42"><span>Zero Limit TV</span></div>
    <a href="/preview-tv?video=1">Voir l’accueil TV</a>
  </header>
  <main>
    <h1>Vidéo d’accueil</h1>
    <div class="tv-editor-layout">
      <form class="tv-editor-form">
        <h2>Contenu de l’accueil</h2>
        <label for="tv-file">Fichier vidéo</label>
        <input id="tv-file" name="video" type="file" accept="video/mp4,video/webm">
        <p class="tv-editor-hint">MP4 ou WebM, jusqu’à 50 Mo. Le fichier est lu depuis ton appareil pendant cette prévisualisation.</p>
        <label for="tv-title">Titre</label>
        <input id="tv-title" name="title" maxlength="70" value="Le jeu change.">
        <label for="tv-description">Description</label>
        <textarea id="tv-description" name="description" rows="3" maxlength="220">Décrypte l’actualité Fortnite avec Zero Limit TV. Les annonces, les temps forts et la scène compétitive, au même endroit.</textarea>
        <label for="tv-cta">Texte du bouton</label>
        <input id="tv-cta" name="cta" maxlength="40" value="Explorer le fil">
        <label for="tv-url">Lien du bouton</label>
        <input id="tv-url" name="url" maxlength="500" value="#fil">
        <p class="tv-editor-status" role="status">Une vidéo d’exemple est chargée.</p>
      </form>
      <section class="tv-editor-preview" aria-label="Aperçu de la vidéo">
        <h2>Aperçu en direct</h2>
        ${sampleHero}
      </section>
    </div>
  </main>
</body>
</html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
