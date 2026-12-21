/* SpineYOYO Viewer · masaüstü kendi kendine deneme. Yalnız SYV_OTODENE ile açılan Tauri penceresinde çalışır (main.rs enjekte eder).
   Akış: klasör aç (plugin-fs) → BT → Uzunluk çiz → CSV kaydet (plugin-fs) → sonucu Rust'a yaz, pencere kapanır. */
(function () {
  if (window.__syvOtoDeneBasladi || !window.__syvOtoDene) return; window.__syvOtoDeneBasladi = true;
  var A = window.__syvOtoDene, T = window.__TAURI__, sonuc = { adim: [] }, hatalar = [];
  window.addEventListener('error', function (e) { hatalar.push(String(e.message).slice(0, 160)); });
  function bitir() { sonuc.hata = hatalar.slice(0, 5); T.core.invoke('syv_rapor', { metin: JSON.stringify(sonuc) }); }
  function bekle(k, sn) { return new Promise(function (ok, red) { var t0 = Date.now(); (function d() { var v; try { v = k(); } catch (e) {} if (v) return ok(v); if (Date.now() - t0 > sn * 1000) return red(new Error('zaman aşımı: ' + k)); setTimeout(d, 200); })(); }); }
  function fare(el, tur, x, y) { var o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: tur === 'mouseup' ? 0 : 1, view: window };
    el.dispatchEvent(new MouseEvent(tur, o)); }
  (async function () {
    try {
      sonuc.ortam = { tauri: !!(T && T.core), crossOriginIsolated: window.crossOriginIsolated, sab: typeof SharedArrayBuffer !== 'undefined',
        webgl2: !!document.createElement('canvas').getContext('webgl2'), ua: navigator.userAgent.slice(0, 120), sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller) };
      await bekle(function () { return window.__syvDosya && window.__syvOhifYukle; }, 60); sonuc.adim.push('açılış');
      T.dialog.open = async function () { return A.dizin; };
      var dosyalar = await window.__syvDosya.dosyaAc({ klasor: true }); sonuc.dosya = dosyalar.length;
      await window.__syvDosya.yukle(dosyalar); sonuc.adim.push('yüklendi');
      var vp = await bekle(function () { var e = window.cornerstone.getRenderingEngines()[0]; var v = e && e.getViewports()[0]; return v && v.getImageIds().length && v; }, 90);
      await new Promise(function (r) { setTimeout(r, 4000); });
      sonuc.adres = location.pathname; sonuc.kesit = vp.getImageIds().length; sonuc.adim.push('BT açıldı');
      var ct = window.cornerstoneTools; var grup = ct.ToolGroupManager.getToolGroupForViewport(vp.id, vp.renderingEngineId);
      grup.setToolActive('Length', { bindings: [{ mouseButton: 1 }] });
      var el = vp.element, r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dur = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      var hedefEl = el.querySelector('canvas') || el;
      fare(hedefEl, 'mousemove', cx - 100, cy - 100); await dur(80);
      fare(hedefEl, 'mousedown', cx - 100, cy - 100); await dur(80);
      for (var i = 1; i <= 10; i++) { fare(document, 'mousemove', cx - 100 + i * 20, cy - 100); await dur(40); }
      fare(document, 'mouseup', cx + 100, cy - 100);
      await new Promise(function (r) { setTimeout(r, 1500); });
      var say = function () { return ct.annotation.state.getAllAnnotations().filter(function (a) { return a.metadata && a.metadata.toolName === 'Length'; }).length; };
      sonuc.olcumFare = say();
      if (!sonuc.olcumFare) { // sentetik fare olayı WKWebView'de çizgi bırakmadıysa: aynı çizgi doğrudan eklenir (CSV + kaydet yolunu denemek için)
        var id = vp.getCurrentImageId(), p1 = vp.canvasToWorld([r.width / 2 - 100, r.height / 2 - 100]), p2 = vp.canvasToWorld([r.width / 2 + 100, r.height / 2 - 100]);
        var uz = Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]), st = {}; st['imageId:' + id] = { length: uz, unit: 'mm' };
        ct.annotation.state.addAnnotation({ metadata: { toolName: 'Length', referencedImageId: id, FrameOfReferenceUID: vp.getFrameOfReferenceUID(), viewPlaneNormal: vp.getCamera().viewPlaneNormal },
          data: { handles: { points: [p1, p2] }, cachedStats: st, label: 'otodene' } }, el);
        vp.render(); sonuc.olcumYol = 'api';
      } else sonuc.olcumYol = 'fare';
      sonuc.olcum = say(); sonuc.adim.push('ölçüldü');
      var hedef = A.cikti + '/olcum-deneme.csv';
      T.dialog.save = async function () { return hedef; };
      document.getElementById('syv-disa-dugme').click(); await new Promise(function (r) { setTimeout(r, 400); });
      document.querySelector('#syv-disa-menu [data-is="csv"]').click();
      for (var k = 0; k < 40; k++) { try { var s = await T.fs.stat(hedef); if (s.size > 0) { sonuc.csvBayt = s.size; break; } } catch (e) {} await new Promise(function (r) { setTimeout(r, 250); }); }
      if (sonuc.csvBayt) { var b = await T.fs.readFile(hedef); sonuc.csvIlk = new TextDecoder().decode(b).split('\n').slice(0, 2).join(' | ').slice(0, 220); sonuc.adim.push('CSV kaydedildi'); }
      try { // 3B/MPR'nin temeli: hacim yükleme (SharedArrayBuffer yoksa Cornerstone düz ArrayBuffer'a düşer mi?)
        var t0 = Date.now(), cs = window.cornerstone;
        var hacim = await cs.volumeLoader.createAndCacheVolume('cornerstoneStreamingImageVolume:syv-otodene', { imageIds: vp.getImageIds() });
        await new Promise(function (ok, red) { hacim.load(function () { ok(); }); setTimeout(function () { red(new Error('hacim zaman aşımı')); }, 60000); });
        sonuc.hacim = { boyut: hacim.dimensions, sn: (Date.now() - t0) / 1000, sabKullandi: !!(hacim.voxelManager && hacim.voxelManager.getScalarData && typeof SharedArrayBuffer !== 'undefined' && hacim.voxelManager.getScalarData().buffer instanceof SharedArrayBuffer) };
        sonuc.adim.push('hacim yüklendi');
      } catch (e) { hatalar.push('hacim: ' + (e && e.message)); }
    } catch (e) { hatalar.push('akış: ' + (e && e.message)); }
    bitir();
  })();
})();
