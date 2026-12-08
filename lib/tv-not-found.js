const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#050508">
  <meta name="robots" content="noindex">
  <title>Page introuvable | Zero Limit TV</title>
  <link rel="icon" href="/tv-site/brand/favicon.png?v=4">
  <link rel="stylesheet" href="/tv-site/maintenance.css">
</head>
<body>
  <main>
    <header><img src="/tv-site/brand/logo.webp" alt="" width="42" height="42"><span>Zero Limit TV</span></header>
    <section aria-labelledby="error-title">
      <span class="status">Erreur 404</span>
      <h1 id="error-title">Page introuvable.</h1>
      <p>Cette adresse ne mène à aucune page de Zero Limit TV. Retrouve les dernières publications dans le fil.</p>
      <a href="/">Retour au fil TV <span aria-hidden="true"></span></a>
    </section>
    <footer>Beyond Every Limit</footer>
  </main>
</body>
</html>`;

export function tvNotFound({ head = false, home = "/" } = {}) {
  const page = home === "/" ? html : html.replace('href="/">Retour', 'href="/preview-tv">Retour');
  return new Response(head ? null : page, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex"
    }
  });
}
