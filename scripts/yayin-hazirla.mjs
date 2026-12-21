// Yayın klasörü: app/web → app/yayin (Cloudflare Pages). .br/.gz kopyaları alınmaz (Cloudflare kendisi sıkıştırır),
// /app-config.js yerel mod ayarıyla değiştirilir, _headers ile COOP/COEP (SharedArrayBuffer için zorunlu) eklenir.
// Kullanım: node scripts/hazirla.mjs && node scripts/yayin-hazirla.mjs && npx wrangler pages deploy app/yayin --project-name spineyoyo-viewer
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Kaynak: Next.js kabuğu (site/out, next-hazirla.mjs). Yoksa eski düz OHIF çıktısı (app/web).
const web = fs.existsSync(path.join(root, 'site', 'out', 'index.html')) ? path.join(root, 'site', 'out') : path.join(root, 'app', 'web'), yayin = path.join(root, 'app', 'yayin');
if (!fs.existsSync(path.join(web, 'index.html'))) { console.error('önce node scripts/hazirla.mjs'); process.exit(1); }
if (fs.existsSync(yayin)) { fs.mkdirSync(path.join(root, 'ARŞİV'), { recursive: true }); fs.renameSync(yayin, path.join(root, 'ARŞİV', 'yayin-' + Date.now())); }
fs.cpSync(web, yayin, { recursive: true, filter: k => !/\.(br|gz)$/.test(k) && path.basename(k) !== '_redirects' }); // OHIF'in Netlify yönlendirmesi: tek sayfa yönlendirmesini Workers yapar
fs.copyFileSync(path.join(root, 'config', 'app-config.js'), path.join(yayin, 'app-config.js'));
fs.writeFileSync(path.join(yayin, '_headers'), `/*
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  Cross-Origin-Resource-Policy: same-origin
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/index.html
  Cache-Control: no-cache
/syv-sw.js
  Cache-Control: no-cache
/app-config.js
  Cache-Control: no-cache
/marka/*
  Cache-Control: no-cache
`);
let n = 0, b = 0, enBuyuk = 0;
(function g(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) g(f); else { const s = fs.statSync(f).size; n++; b += s; enBuyuk = Math.max(enBuyuk, s); } } })(yayin);
console.log(`app/yayin hazır (${path.relative(root, web)}) · ${n} dosya · ${(b / 1048576).toFixed(1)} MB · en büyük dosya ${(enBuyuk / 1048576).toFixed(1)} MB (Pages sınırı 25 MB)`);
