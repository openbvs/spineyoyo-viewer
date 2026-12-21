/* SpineYOYO Viewer service worker — hazirla.mjs bu şablondan /syv-sw.js üretir (elle düzenleme).
   Amaç: uygulama bir kez açıldıktan sonra internetsiz de açılsın.
   Görüntü/hasta verisi ÖNBELLEĞE GİRMEZ: yerel dosyalar zaten ağdan gelmez, /dicom-web/ (Orthanc) hiç dokunulmadan geçer. */
const SURUM = '__SURUM__';
const ONBELLEK = 'syv-uygulama-' + SURUM;
const CALISMA = 'syv-calisma-' + SURUM;
const LISTE = __LISTE__;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(ONBELLEK);
    // Yönlendirilmiş yanıt (ör. Cloudflare /index.html → /) sayfa olarak sunulamaz: temiz kopyası saklanır
    for (let i = 0; i < LISTE.length; i += 20) await Promise.all(LISTE.slice(i, i + 20).map(async u => {
      const y = await fetch(u, { cache: 'no-cache' }); if (!y.ok) throw new Error('önbellek ' + u + ' ' + y.status);
      await c.put(u, y.redirected ? new Response(await y.blob(), { status: 200, headers: y.headers }) : y);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('syv-') && k !== ONBELLEK && k !== CALISMA) await caches.delete(k);
    await self.clients.claim();
  })());
});

const tazeOlmali = p => p === '/app-config.js' || p.startsWith('/marka/');

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (u.pathname.startsWith('/dicom-web/')) return; // Orthanc: hiç önbelleğe alma
  if (r.mode === 'navigate') {
    // Sayfa: önce ağ (güncel kalsın), ağ yoksa önbellekteki açılış sayfası (/)
    // Bilgi sayfaları (/about, /help, /privacy) kendi kopyasından; görüntüleyicinin bütün adresleri /'tan
    e.respondWith(fetch(r).catch(async () => (await caches.match(u.pathname, { cacheName: ONBELLEK })) || (await caches.match('/', { cacheName: ONBELLEK })) || Response.error()));
    return;
  }
  if (tazeOlmali(u.pathname)) {
    // Ayar ve marka: önce ağ (yeni sürüm ilk açılışta gelsin), ağ yoksa önbellek
    e.respondWith((async () => {
      const c = await caches.open(ONBELLEK);
      try { const y = await fetch(r, { cache: 'no-cache' }); if (y.ok) c.put(r, y.clone()); return y; }
      catch (x) { return (await c.match(r, { ignoreSearch: true })) || Response.error(); }
    })());
    return;
  }
  // Paket dosyaları (adında özet var, değişmez): önce önbellek
  e.respondWith((async () => {
    const var_ = await caches.match(r, { ignoreSearch: true }); if (var_) return var_;
    const y = await fetch(r);
    if (y.ok && y.type === 'basic') (await caches.open(CALISMA)).put(r, y.clone());
    return y;
  })());
});
