// Next.js kabuğu: app/web (hazirla.mjs çıktısı, yamalı OHIF) → site/public, next build → site/out,
// sonra OHIF'in <head> ve <body> parçaları site/out/index.html'e yerleştirilir (görüntüleyici sayfası).
// Hakkında, Yardım, Gizlilik gerçek Next.js sayfalarıdır (site/app). Service worker ve sıkıştırma site/out üzerinde yeniden üretilir.
// Kullanım: node scripts/hazirla.mjs && node scripts/next-hazirla.mjs   (yayın: + node scripts/yayin-hazirla.mjs)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const web = path.join(root, 'app', 'web'), site = path.join(root, 'site'), pub = path.join(site, 'public'), out = path.join(site, 'out');
const hata = [];
if (!fs.existsSync(path.join(web, 'index.html'))) { console.error('önce node scripts/hazirla.mjs'); process.exit(1); }

// 1 · OHIF dosyaları → site/public (eski kopya ARŞİV'e)
if (fs.existsSync(pub)) { fs.mkdirSync(path.join(root, 'ARŞİV'), { recursive: true }); fs.renameSync(pub, path.join(root, 'ARŞİV', 'site-public-' + Date.now())); }
fs.cpSync(web, pub, { recursive: true, filter: k => { const b = path.basename(k); return !/\.(br|gz)$/.test(b) && !['index.html', 'syv-sw.js', '_redirects'].includes(path.relative(web, k)); } });

// 2 · next build (statik çıktı site/out)
const t0 = Date.now();
execFileSync(process.execPath, [path.join(site, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'], { cwd: site, stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
console.log(`next build ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
for (const s of ['index.html', 'about.html', 'help.html', 'privacy.html']) if (!fs.existsSync(path.join(out, s))) hata.push('Next çıktısında yok: ' + s);

// 3 · OHIF'i görüntüleyici sayfasına yerleştir
const ohif = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
let bas = ohif.slice(ohif.indexOf('<head>') + 6, ohif.indexOf('</head>'))
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<meta\s+charset=[^>]*>/i, '')                       // Next yazıyor
  .replace(/<meta\s+name="viewport"[\s\S]*?\/>/i, '')            // Next yazıyor (layout.jsx viewport)
  .replace(/<meta\s+name="theme-color"[\s\S]*?\/>/i, '')
  .replace(/<title>[\s\S]*?<\/title>/i, '');                     // Next yazıyor (metadata)
const govde = ohif.slice(ohif.indexOf('<body>') + 6, ohif.indexOf('</body>'));
let sayfa = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
for (const [ad, n] of [['</head>', 1]]) { const k = sayfa.split(ad).length - 1; if (k !== n) hata.push(`index.html'de ${ad} ${k} kez`); }
// OHIF betikleri Next'in betiklerinden ÖNCE gelsin (syv.js dil ayarını kurar); <head> başına konur
sayfa = sayfa.replace(/<head>/, '<head>' + bas);
{ const kap = '<div id="syv-ohif" style="height:100%"></div>'; const n = sayfa.split(kap).length - 1;
  if (n !== 1) hata.push(`#syv-ohif kabı ${n} kez (1 olmalı)`); else sayfa = sayfa.replace(kap, '<div id="syv-ohif" style="height:100%">' + govde + '</div>'); }
fs.writeFileSync(path.join(out, 'index.html'), sayfa);
for (const k of ['id="root"', 'id="react-portal"', 'id="syv-etiket"', '/marka/syv.js', 'app.bundle', '/_next/']) if (!sayfa.includes(k)) hata.push('görüntüleyici sayfasında yok: ' + k);

// 4 · Service worker (önbellek listesi: OHIF + Next dosyaları + bilgi sayfaları)
const disla = /^(ort|dicom-microscopy-viewer|assets)\//;
const liste = [];
(function gez(d, on) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const g = on + e.name;
  if (e.isDirectory()) { if (!disla.test(g + '/')) gez(path.join(d, e.name), g + '/'); continue; }
  if (disla.test(g) || /\.(map|jsonc|br|gz|txt)$/.test(g) || /^(sw\.js|init-service-worker\.js|manifest\.json|_redirects|_headers|syv-sw\.js|404\.html)$/.test(g)) continue;
  if (/^_not-found/.test(g) || /\/_not-found/.test(g)) continue;
  if (!/\.(js|css|wasm|html|json|webmanifest|woff2|svg|png)$/.test(g)) continue;
  liste.push('/' + g); } })(out, '');
for (let i = 0; i < liste.length; i++) { if (liste[i] === '/index.html') liste[i] = '/'; else if (/^\/[a-z]+\.html$/.test(liste[i])) liste[i] = liste[i].slice(0, -5); } // Cloudflare: /about.html → /about
if (!liste.includes('/app-config.js')) liste.push('/app-config.js');
const ozet = crypto.createHash('sha256'); let bayt = 0;
for (const u of liste) { if (u === '/app-config.js') continue; const f = u === '/' ? 'index.html' : /^\/[a-z]+$/.test(u) ? u.slice(1) + '.html' : u.slice(1); const b = fs.readFileSync(path.join(out, f)); bayt += b.length; ozet.update(u).update(b); }
const surum = ozet.digest('hex').slice(0, 12);
fs.writeFileSync(path.join(out, 'syv-sw.js'), fs.readFileSync(path.join(root, 'marka', 'sw-sablon.js'), 'utf8').replace('__SURUM__', surum).replace('__LISTE__', JSON.stringify(liste)));
console.log(`service worker ${surum} · önbellek ${liste.length} dosya · ${(bayt / 1048576).toFixed(1)} MB`);

// 5 · Yerel sunucu için önceden sıkıştır (yayına .br/.gz gitmez)
let ham = 0, br = 0;
(function sik(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
  if (e.isDirectory()) { sik(f); continue; }
  if (!/\.(js|css|wasm|html|json|svg|webmanifest)$/.test(e.name)) continue;
  const b = fs.readFileSync(f); if (b.length < 1024) continue;
  const on = path.join(web, path.relative(out, f));
  if (fs.existsSync(on + '.br') && fs.statSync(on).size === b.length) { fs.copyFileSync(on + '.br', f + '.br'); fs.copyFileSync(on + '.gz', f + '.gz'); continue; } // aynı dosya: hazır kopya
  const b1 = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10 } });
  fs.writeFileSync(f + '.br', b1); fs.writeFileSync(f + '.gz', zlib.gzipSync(b, { level: 9 })); ham += b.length; br += b1.length; } })(out);

if (hata.length) { console.error('NEXT HAZIRLAMA DURDU:\n - ' + hata.join('\n - ')); process.exit(2); }
console.log(`site/out hazır · Next.js kabuğu + OHIF · sayfalar: / /about /help /privacy`);
