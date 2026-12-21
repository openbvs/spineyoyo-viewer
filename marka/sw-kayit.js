/* SpineYOYO Viewer — service worker kaydı. OHIF'in init-service-worker.js'i (tüm SW'leri siler, dış adrese uzanır) yerine. */
if ('serviceWorker' in navigator && !window.__TAURI__) { // masaüstünde (Tauri) dosyalar zaten pakette, SW gereksiz
  window.addEventListener('load', function () {
    var kaydet = function (kez) { navigator.serviceWorker.register('/syv-sw.js', { scope: '/' }).catch(function (e) { if (kez < 2) setTimeout(function () { kaydet(kez + 1); }, 15000); else console.info('syv-sw kaydı bu açılışta olmadı (internet ya da tarayıcı izni):', e && e.message); }); };
    kaydet(0); // geçici ağ hatasında sessizce yeniden dener (D12188 konsol iletisi)
  });
}
