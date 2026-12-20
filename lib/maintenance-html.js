import { normalizeMaintenanceSettings } from "@/lib/maintenance";
// Page de maintenance en HTML autonome (aucun JavaScript, aucune dépendance) : elle est renvoyée directement par le
// middleware avec le statut 503, car un rewrite ne peut pas changer le statut HTTP. Identité Zero Limit actuelle.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function maintenanceHtml(settings) {
  const s = normalizeMaintenanceSettings(settings);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#050508"><title>${esc(s.title)} · Zero Limit</title>
<style>@font-face{font-family:ZLSyne;src:url(/tv-site/brand/syne-latin.woff2) format("woff2");font-weight:400 800;font-display:swap}@font-face{font-family:ZLOnest;src:url(/tv-site/brand/onest-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at 85% -10%,#0c2f70,transparent 55%),#050508;color:#fff;font:1rem/1.6 ZLOnest,system-ui,sans-serif}main{max-width:40rem;padding:2rem;box-sizing:border-box;width:100%;container-type:inline-size}
.b{display:flex;align-items:center;gap:.6rem;font:700 1.1rem ZLSyne,sans-serif;margin-bottom:3rem}.b img{border-radius:10px}h1{font:800 clamp(1.4rem,8.5cqi,3.2rem)/1.1 ZLSyne,sans-serif;margin:.4rem 0 1rem;overflow-wrap:break-word;text-wrap:balance}p{overflow-wrap:anywhere}p{color:#c4cfdf}.k{color:#55c9ff;letter-spacing:.12em;text-transform:uppercase;font-size:.8rem}a{color:#55c9ff}.s{margin-top:2.5rem;color:#a7b5ca}</style></head>
<body><main><div class="b"><img src="/assets/logo.jpg" alt="" width="40" height="40"> Zero Limit</div><p class="k">Maintenance</p><h1>${esc(s.title)}</h1><p>${esc(s.message)}</p><p>${esc(s.note)}</p><p><a href="mailto:contact@zerolimit.agency">Nous contacter</a> · <a href="/connexion">Se connecter</a></p><p class="s">Beyond Every Limit</p></main></body></html>`;
}
