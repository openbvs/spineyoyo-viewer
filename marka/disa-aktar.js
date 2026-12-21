/* SpineYOYO Viewer — Dışa aktar menüsü (alt şerit). Her şey tarayıcıda olur, hiçbir veri dışarı gitmez.
   1) Ölçümleri CSV indir  2) Tetkiki kimliksizleştirip ZIP indir  3) Seriyi video (film) olarak kaydet
   Modül kimlikleri hazirla.mjs tarafından window.__syvModul'a yazılır (OHIF sürümü değişirse hazirla durur). */
(function () {
  var TR = window.__syvDil !== 'en';
  var M = {
    menu: TR ? 'Dışa aktar' : 'Export',
    csv: TR ? 'Ölçümleri CSV indir' : 'Download measurements (CSV)',
    anon: TR ? 'Tetkiki kimliksizleştirip indir (ZIP)' : 'De-identify study and download (ZIP)',
    video: TR ? 'Seriyi video olarak kaydet' : 'Record series as video',
    yok: TR ? 'Önce bir görüntü açın.' : 'Open an image first.',
    olcumYok: TR ? 'Ölçüm yok.' : 'No measurements.',
    stack: TR ? 'Video yalnız tek seri görünümünde alınır (MPR/3B değil).' : 'Video works in single-series view only (not MPR/3D).',
    hazir: TR ? 'İndirildi: ' : 'Downloaded: ',
    calisiyor: TR ? 'Hazırlanıyor… ' : 'Working… '
  };
  var ARAC_TR = { Length: 'Uzunluk', Angle: 'Açı', CobbAngle: 'Cobb açısı', Probe: 'Nokta', DragProbe: 'Nokta', EllipticalROI: 'Elips ROI',
    RectangleROI: 'Dikdörtgen ROI', CircleROI: 'Daire ROI', Bidirectional: 'İki yönlü', PlanarFreehandROI: 'Serbest ROI', SplineROI: 'Eğri ROI', ArrowAnnotate: 'Ok' };

  // ---------- OHIF içine erişim ----------
  var req = null;
  function modul(ad) {
    if (!req) (globalThis.rspackChunk_ohif_app ||= []).push([['syv-disa'], {}, function (r) { req = r; }]);
    return req(window.__syvModul[ad]);
  }
  function dcmjs() { return modul('dcmjs'); } // .p = data, .JA = anonymizer
  function etkinGorunum() {
    var cs = window.cornerstone; if (!cs) return null;
    var vps = []; cs.getRenderingEngines().forEach(function (e) { vps = vps.concat(e.getViewports()); });
    var aktif = document.querySelector('[data-cy="viewport-pane"].border-highlight, [data-cy="viewport-pane"][data-is-active="true"]');
    if (aktif) { var v = vps.find(function (x) { return aktif.contains(x.element); }); if (v) return v; }
    return vps[0] || null;
  }

  // ---------- yardımcılar ----------
  function indir(blob, ad) { // dosya katmanı (marka/dosya.js): web'de indirme, masaüstünde kaydet penceresi
    return window.__syvDosya.kaydet(blob, ad).then(function (yer) { durum(yer ? M.hazir + ad : ''); return yer; });
  }
  function zaman() { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); }
  function sayi(v) { if (v === undefined || v === null || isNaN(+v)) return ''; var s = (+v).toFixed(2); return TR ? s.replace('.', ',') : s; }
  function durum(t) { var e = document.getElementById('syv-durum'); if (e) e.textContent = t || ''; }

  // ---------- 1 · CSV ----------
  function csv() {
    var cs = window.cornerstone, ct = window.cornerstoneTools;
    var liste = ct.annotation.state.getAllAnnotations().filter(function (a) { return a.data && a.data.cachedStats && Object.keys(a.data.cachedStats).length; });
    if (!liste.length) return durum(M.olcumYok);
    var bas = TR ? ['Sıra', 'Araç', 'Etiket', 'Tetkik tarihi', 'Seri no', 'Seri', 'Görüntü no', 'Uzunluk', 'Açı (°)', 'Ortalama', 'Std sapma', 'En küçük', 'En büyük', 'Alan', 'Değer', 'Birim', 'Alan birimi']
                 : ['No', 'Tool', 'Label', 'Study date', 'Series no', 'Series', 'Instance no', 'Length', 'Angle (°)', 'Mean', 'Std dev', 'Min', 'Max', 'Area', 'Value', 'Unit', 'Area unit'];
    var ayr = TR ? ';' : ',';
    var kac = function (s) { s = String(s === undefined || s === null ? '' : s); return /[";,\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var satirlar = [bas.map(kac).join(ayr)];
    liste.forEach(function (a, i) {
      var st = Object.values(a.data.cachedStats)[0] || {}, id = a.metadata.referencedImageId;
      var seri = (id && cs.metaData.get('generalSeriesModule', id)) || {}, img = (id && cs.metaData.get('generalImageModule', id)) || {}, tet = (id && cs.metaData.get('generalStudyModule', id)) || {};
      var aci = st.angle !== undefined ? st.angle : (st.arc !== undefined ? st.arc : undefined);
      var deger = st.value;
      satirlar.push([i + 1, TR ? (ARAC_TR[a.metadata.toolName] || a.metadata.toolName) : a.metadata.toolName, a.data.label || a.data.text || '',
        tet.studyDate || '', seri.seriesNumber || '', seri.seriesDescription || '', img.instanceNumber || '',
        sayi(st.length), sayi(aci), sayi(st.mean), sayi(st.stdDev), sayi(st.min), sayi(st.max), sayi(st.area), sayi(deger),
        st.unit || st.modalityUnit || '', st.areaUnit || ''].map(kac).join(ayr));
    });
    // Hasta adı/kimliği CSV'ye BİLEREK yazılmaz.
    indir(new Blob(['\ufeff' + satirlar.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }), (TR ? 'olcumler-' : 'measurements-') + zaman() + '.csv');
    return satirlar.length - 1;
  }

  // ---------- 2 · Kimliksizleştirme + ZIP ----------
  function yeniUID() { var b = new Uint8Array(16); crypto.getRandomValues(b); var n = 0n; b.forEach(function (x) { n = (n << 8n) | BigInt(x); }); return '2.25.' + n.toString(); }
  var UID_ETIKET = ['0020000D', '0020000E', '00080018', '00200052', '00081155', '0020000d', '0020000e'];
  function kimliksizlestir(dict, harita, kod) {
    var D = dcmjs(); D.JA.cleanTags(dict, { '00100010': 'ANON^' + kod, '00100020': kod });
    Object.keys(dict).forEach(function (k) { if (parseInt(k.slice(0, 4), 16) % 2 === 1) delete dict[k]; }); // özel (private) etiketler
    ['00100030', '00100032', '00101040', '00102154', '00080080', '00080081', '00080090', '00081040', '00081010', '00200010', '00080050']
      .forEach(function (k) { if (dict[k]) dict[k].Value = []; }); // doğum tarihi, adres, kurum, hekim, cihaz, tetkik no, erişim no
    (function uid(d) { Object.keys(d).forEach(function (k) { var e = d[k];
      if (e.vr === 'UI' && UID_ETIKET.indexOf(k.toUpperCase()) >= 0 && e.Value && e.Value[0]) e.Value = [harita[e.Value[0]] || (harita[e.Value[0]] = yeniUID())];
      if (e.vr === 'SQ' && e.Value) e.Value.forEach(uid); }); })(dict);
    dict['00120062'] = { vr: 'CS', Value: ['YES'] };
    dict['00120063'] = { vr: 'LO', Value: ['SpineYOYO Viewer yerel: temel liste+ozel+UID'] };
  }
  function crcTablo() { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
  var CRC = null;
  function crc32(u8) { CRC = CRC || crcTablo(); var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(dosyalar) { // sıkıştırmasız (store) ZIP
    var parcalar = [], merkez = [], konum = 0, enc = new TextEncoder();
    dosyalar.forEach(function (f) {
      var ad = enc.encode(f.ad), veri = new Uint8Array(f.veri), c = crc32(veri);
      var y = new DataView(new ArrayBuffer(30)); y.setUint32(0, 0x04034b50, true); y.setUint16(4, 20, true); y.setUint16(6, 0x0800, true);
      y.setUint32(14, c, true); y.setUint32(18, veri.length, true); y.setUint32(22, veri.length, true); y.setUint16(26, ad.length, true);
      parcalar.push(y.buffer, ad, veri);
      var m = new DataView(new ArrayBuffer(46)); m.setUint32(0, 0x02014b50, true); m.setUint16(4, 20, true); m.setUint16(6, 20, true); m.setUint16(8, 0x0800, true);
      m.setUint32(16, c, true); m.setUint32(20, veri.length, true); m.setUint32(24, veri.length, true); m.setUint16(28, ad.length, true); m.setUint32(42, konum, true);
      merkez.push(m.buffer, ad); konum += 30 + ad.length + veri.length;
    });
    var mb = merkez.reduce(function (s, b) { return s + b.byteLength; }, 0);
    var son = new DataView(new ArrayBuffer(22)); son.setUint32(0, 0x06054b50, true); son.setUint16(8, dosyalar.length, true); son.setUint16(10, dosyalar.length, true);
    son.setUint32(12, mb, true); son.setUint32(16, konum, true);
    return new Blob(parcalar.concat(merkez, [son.buffer]), { type: 'application/zip' });
  }
  async function anon() {
    var vp = etkinGorunum(); if (!vp) return durum(M.yok);
    var DS = window.__syvDosya, D = dcmjs().p;
    var ilk = (vp.getCurrentImageId && vp.getCurrentImageId()) || (vp.getImageIds && vp.getImageIds()[0]);
    if (!/^dicomfile:/.test(ilk || '')) return durum(TR ? 'Yalnız yerel dosyalar kimliksizleştirilir.' : 'Only local files can be de-identified.');
    var hedef = D.DicomMessage.readFile(await DS.oku(ilk)).dict['0020000D'].Value[0];
    var harita = {}, kod = 'SYV-' + Math.random().toString(36).slice(2, 8).toUpperCase(), cikti = [], ids = DS.liste();
    for (var i = 0; i < ids.length; i++) {
      var dm = D.DicomMessage.readFile(await DS.oku(ids[i]));
      if (!dm.dict['0020000D'] || dm.dict['0020000D'].Value[0] !== hedef) continue;
      kimliksizlestir(dm.dict, harita, kod);
      var sop = dm.dict['00080018'] && dm.dict['00080018'].Value[0]; if (dm.meta['00020003'] && sop) dm.meta['00020003'].Value = [sop];
      var seri = (dm.dict['00200011'] && dm.dict['00200011'].Value[0]) || 0, no = (dm.dict['00200013'] && dm.dict['00200013'].Value[0]) || cikti.length + 1;
      cikti.push({ ad: kod + '/S' + String(seri).padStart(3, '0') + '/IM' + String(no).padStart(4, '0') + '.dcm', veri: dm.write() });
      if (cikti.length % 10 === 0) durum(M.calisiyor + cikti.length);
    }
    await indir(zip(cikti), kod + '.zip');
    return { kod: kod, dosya: cikti.length };
  }

  // ---------- 3 · Video (film) ----------
  async function video(fps) {
    fps = fps || 10;
    var vp = etkinGorunum(); if (!vp) return durum(M.yok);
    if (!vp.getImageIds || !vp.setImageIdIndex) return durum(M.stack);
    var ids = vp.getImageIds(), eski = vp.getCurrentImageIdIndex(), kaynak = vp.canvas;
    var c = document.createElement('canvas'); c.width = kaynak.width; c.height = kaynak.height; var x = c.getContext('2d');
    var tur = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); });
    if (!tur) return durum(TR ? 'Bu tarayıcı video kaydını desteklemiyor.' : 'This browser cannot record video.');
    var akis = c.captureStream(fps), kayit = new MediaRecorder(akis, { mimeType: tur, videoBitsPerSecond: 8e6 }), par = [];
    kayit.ondataavailable = function (e) { if (e.data.size) par.push(e.data); };
    var bitti = new Promise(function (r) { kayit.onstop = r; });
    kayit.start(250);
    var seri = (window.cornerstone.metaData.get('generalSeriesModule', ids[0]) || {}).seriesDescription || '';
    for (var i = 0; i < ids.length; i++) {
      await vp.setImageIdIndex(i); vp.render();
      await new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
      x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(kaynak, 0, 0);
      x.font = Math.round(c.height / 40) + 'px Inter, system-ui, sans-serif'; x.fillStyle = '#E6EAEE';
      x.fillText(seri + '  ' + (i + 1) + '/' + ids.length, 12, c.height - 14); // hasta adı videoya yazılmaz
      await new Promise(function (r) { setTimeout(r, 1000 / fps); });
      if (i % 10 === 0) durum(M.calisiyor + (i + 1) + '/' + ids.length);
    }
    kayit.stop(); await bitti; await vp.setImageIdIndex(eski);
    var blob = new Blob(par, { type: tur.split(';')[0] });
    await indir(blob, (TR ? 'seri-' : 'series-') + zaman() + (tur.indexOf('mp4') >= 0 ? '.mp4' : '.webm'));
    return { tur: tur, kare: ids.length, bayt: blob.size };
  }

  window.__syvDisa = { csv: csv, anon: anon, video: video };

  // ---------- menü ----------
  function kur() {
    var serit = document.getElementById('syv-etiket'); if (!serit || document.getElementById('syv-disa')) return;
    var k = document.createElement('span'); k.id = 'syv-disa';
    k.innerHTML = '<button type="button" id="syv-disa-dugme" aria-haspopup="menu" aria-expanded="false">' + M.menu + ' ▴</button>' +
      '<span id="syv-disa-menu" role="menu" hidden>' +
      '<button type="button" role="menuitem" data-is="csv">' + M.csv + '</button>' +
      '<button type="button" role="menuitem" data-is="anon">' + M.anon + '</button>' +
      '<button type="button" role="menuitem" data-is="video">' + M.video + '</button></span><span id="syv-durum" aria-live="polite"></span>';
    serit.insertBefore(k, serit.firstChild); // şeridin solunda
    var d = k.querySelector('#syv-disa-dugme'), menu = k.querySelector('#syv-disa-menu');
    var ac = function (v) { menu.hidden = !v; d.setAttribute('aria-expanded', String(v)); };
    d.addEventListener('click', function (e) { e.stopPropagation(); ac(menu.hidden); });
    document.addEventListener('click', function () { ac(false); });
    menu.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ac(false);
      Promise.resolve().then(function () { return window.__syvDisa[b.dataset.is](); }).catch(function (er) { console.warn('syv-disa', er); durum((TR ? 'Hata: ' : 'Error: ') + er.message); }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
