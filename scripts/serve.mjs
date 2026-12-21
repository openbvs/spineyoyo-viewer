// SpineYOYO Viewer — yerel statik sunucu (bağımlılık yok).
// Kullanım:  node scripts/serve.mjs [port]                       → yerel mod (dosyalar tarayıcıdan çıkmaz)
//            VIEWER_MODE=orthanc node scripts/serve.mjs [port]   → Orthanc modu (yalnız B1, klinik ağı)
// Orthanc modu ortam değişkenleri: ORTHANC_URL (varsayılan http://127.0.0.1:8042),
//   ORTHANC_KULLANICI + ORTHANC_PAROLA (varsa; ortam değişkeninden okunur, ekrana basılmaz).
// /dicom-web/* istekleri sunucu tarafında Orthanc'a iletilir; parola tarayıcıya gitmez.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// app/web = hazirla.mjs çıktısı (marka + Türkçe). Yoksa ham OHIF (app/dist) sunulur.
// site/out = Next.js kabuğu (next-hazirla.mjs); yoksa app/web, o da yoksa ham OHIF.
const dist = fs.existsSync(path.join(root, 'site', 'out', 'index.html')) ? path.join(root, 'site', 'out') : fs.existsSync(path.join(root, 'app', 'web', 'index.html')) ? path.join(root, 'app', 'web') : path.join(root, 'app', 'dist');
const port = Number(process.argv[2] || process.env.PORT || 3100);
const mod = process.env.VIEWER_MODE === 'orthanc' ? 'orthanc' : 'yerel';
const orthanc = new URL(process.env.ORTHANC_URL || 'http://127.0.0.1:8042');
const yetki = process.env.ORTHANC_KULLANICI ? 'Basic ' + Buffer.from(`${process.env.ORTHANC_KULLANICI}:${process.env.ORTHANC_PAROLA || ''}`).toString('base64') : null;
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.wasm':'application/wasm','.map':'application/json','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.xml':'application/xml','.webapp':'application/json','.webmanifest':'application/manifest+json' };
const cfg = fs.readFileSync(path.join(root,'config', mod === 'orthanc' ? 'app-config-orthanc.js' : 'app-config.js'));
const hdr = { 'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp','Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'no-cache' };

function vekil(req, res, u) {
  // Yalnız okuma: Orthanc'a viewer üzerinden yazma/silme yapılamaz.
  if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405, hdr); return res.end('yalniz okuma'); }
  const hedef = new URL(u + (new URL(req.url,'http://x').search), orthanc);
  const h = { accept: req.headers.accept || '*/*' }; if (yetki) h.authorization = yetki;
  const r = http.request(hedef, { method: req.method, headers: h }, up => {
    const out = { ...hdr }; for (const k of ['content-type','content-length','content-encoding']) if (up.headers[k]) out[k] = up.headers[k];
    res.writeHead(up.statusCode, out); up.pipe(res);
  });
  r.on('error', e => { res.writeHead(502, hdr); res.end('orthanc erisilemedi: ' + e.code); });
  r.end();
}

const server = http.createServer((req,res)=>{
  const u = decodeURIComponent(new URL(req.url,'http://x').pathname);
  if (mod === 'orthanc' && u.startsWith('/dicom-web/')) return vekil(req, res, u);
  if (u === '/app-config.js') { res.writeHead(200,{...hdr,'Content-Type':types['.js']}); return res.end(cfg); }
  let f = path.join(dist, path.normalize(u).replace(/^(\.\.[\/\\])+/,''));
  if (!f.startsWith(dist)) { res.writeHead(403); return res.end(); }
  if (!path.extname(u) && fs.existsSync(f + '.html')) f += '.html'; // Next sayfası: /about → about.html (Cloudflare da böyle sunar)
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    // Uzantılı dosya yoksa 404 (eskiden index.html dönüyordu; eksik dosya sessizce "HTML" gibi görünürdü)
    if (path.extname(u) && !u.endsWith('.html')) { res.writeHead(404, hdr); return res.end('yok'); }
    f = path.join(dist,'index.html');
  }
  const ext = path.extname(f), kabul = String(req.headers['accept-encoding'] || '');
  const out = {...hdr,'Content-Type':types[ext]||'application/octet-stream', Vary:'Accept-Encoding'};
  if (/\bbr\b/.test(kabul) && fs.existsSync(f + '.br')) { out['Content-Encoding'] = 'br'; f += '.br'; }
  else if (/\bgzip\b/.test(kabul) && fs.existsSync(f + '.gz')) { out['Content-Encoding'] = 'gzip'; f += '.gz'; }
  out['Content-Length'] = fs.statSync(f).size;
  res.writeHead(200, out); if (req.method === 'HEAD') return res.end(); fs.createReadStream(f).pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log(mod === 'orthanc'
  ? `SpineYOYO Viewer: http://127.0.0.1:${port}/  (Orthanc modu → ${orthanc.origin}, yetki ${yetki ? 'var' : 'yok'})`
  : `SpineYOYO Viewer: http://127.0.0.1:${port}/local  (yerel mod)`));
