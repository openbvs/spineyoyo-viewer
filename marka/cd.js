/* SpineYOYO Viewer — Radyoloji CD'si açma + DICOM ayıklama (emaryolla-pro "Radyoloji CD'si Yükle" akışından uyarlandı).
   1) window.__syvDicomAyikla(files): her yüklemede (zip dahil: OsiriX/PACS indirmesi açılmadan okunur) (sürükle-bırak, Dosya seç, Klasör seç, CD) çalışır. CD'deki görüntüleme
      programı, rapor, resim gibi DICOM olmayan dosyaları ve DICOMDIR dizinini ayıklar; yalnız görüntü dosyalarını viewer'a verir.
      Ölçüt: dosyanın 128. baytında "DICM" imzası (içerik). İmzasız eski CD dosyaları için emaryolla'nın ad kalıpları.
   2) window.__syvCdAc(): adım adım CD penceresi → klasör seçici (Chrome/Edge: showDirectoryPicker, diğerleri: klasör girişi). */
(function () {
  var TR = window.__syvDil !== 'en';
  var ATLA = /\.(exe|dll|inf|ini|pdf|txt|html?|xml|js|css|json|jar|class|bat|cmd|sys|msi|cab|ico|png|jpe?g|gif|bmp|zip|lnk|chm|hlp|ocx|manifest|plist|app|dylib|so|cfg|log|rtf|docx?|xlsx?|mp4|avi|wmv|swf|ttf|otf|woff2?)$/i;
  var AD_KALIBI = function (ad) {
    return /\.(dcm|dicom|ima|img)$/i.test(ad) || /^[0-9]+(\.[0-9]+)+$/.test(ad) || /^[0-9]+$/.test(ad) || /^(im|mr|ct|i|e|s)[0-9]+$/i.test(ad) || !/\./.test(ad);
  };
  function durum(t) { var e = document.getElementById('syv-durum'); if (e) e.textContent = t || ''; }

  async function dicomMu(f) {
    var ad = (f.name || '').toLowerCase();
    if (ad === 'dicomdir') return 'dizin';
    if (ATLA.test(ad) || f.size <= 1024) return false;
    var b = new Uint8Array(await f.slice(128, 132).arrayBuffer());
    if (b[0] === 68 && b[1] === 73 && b[2] === 67 && b[3] === 77) return true; // DICM
    return AD_KALIBI(ad) ? 'imzasiz' : false;
  }


  // ---------- Zip (OsiriX / PACS indirmesi) ----------
  // Zip açılmadan tanınır: yalnız merkez dizin ve her girdinin kendi baytları okunur (dosya bütünüyle belleğe alınmaz).
  // Sıkıştırma: yok (0) ya da deflate (8) — tarayıcının kendi DecompressionStream'i. Zip64 desteklenir. Şifreli girdi atlanır.
  function zipMi(f) { return /\.zip$/i.test(f.name || ''); }
  async function oku(f, a, b) { return new DataView(await f.slice(a, b).arrayBuffer()); }
  async function zipAc(f, ozet) {
    var son = Math.max(0, f.size - 65557), dv = await oku(f, son, f.size), eocd = -1;
    for (var i = dv.byteLength - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('zip sonu bulunamadı');
    var adet = dv.getUint16(eocd + 10, true), cdBoy = dv.getUint32(eocd + 12, true), cdYer = dv.getUint32(eocd + 16, true);
    if (adet === 0xffff || cdBoy === 0xffffffff || cdYer === 0xffffffff) { // Zip64
      var loc = eocd - 20; if (loc < 0 || dv.getUint32(loc, true) !== 0x07064b50) throw new Error('zip64 bulunamadı');
      var z64 = Number(dv.getBigUint64(loc + 8, true)), d64 = await oku(f, z64, z64 + 56);
      adet = Number(d64.getBigUint64(32, true)); cdBoy = Number(d64.getBigUint64(40, true)); cdYer = Number(d64.getBigUint64(48, true));
    }
    var cd = await oku(f, cdYer, cdYer + cdBoy), girdiler = [], o = 0, ad8 = new TextDecoder('utf-8');
    for (var n = 0; n < adet && o + 46 <= cd.byteLength; n++) {
      if (cd.getUint32(o, true) !== 0x02014b50) break;
      var bayrak = cd.getUint16(o + 8, true), yontem = cd.getUint16(o + 10, true), sikBoy = cd.getUint32(o + 20, true), boy = cd.getUint32(o + 24, true);
      var adUz = cd.getUint16(o + 28, true), ekUz = cd.getUint16(o + 30, true), yorumUz = cd.getUint16(o + 32, true), yer = cd.getUint32(o + 42, true);
      var ad = ad8.decode(new Uint8Array(cd.buffer, cd.byteOffset + o + 46, adUz));
      var e = o + 46 + adUz, eSon = e + ekUz;
      while (e + 4 <= eSon) { // zip64 ek alanı: yalnız 0xFFFFFFFF olan değerler sırayla burada
        var kim = cd.getUint16(e, true), uz = cd.getUint16(e + 2, true), k = e + 4;
        if (kim === 1) {
          if (boy === 0xffffffff) { boy = Number(cd.getBigUint64(k, true)); k += 8; }
          if (sikBoy === 0xffffffff) { sikBoy = Number(cd.getBigUint64(k, true)); k += 8; }
          if (yer === 0xffffffff) { yer = Number(cd.getBigUint64(k, true)); }
        }
        e += 4 + uz;
      }
      o = eSon + yorumUz;
      if (/\/$/.test(ad) || /(^|\/)(__MACOSX\/|\._)/.test(ad)) continue;              // klasör, Mac çöpü
      if (bayrak & 1 || (yontem !== 0 && yontem !== 8)) { ozet.zipAtlanan++; continue; } // şifreli / desteklenmeyen
      girdiler.push({ ad: ad, yontem: yontem, sikBoy: sikBoy, yer: yer });
    }
    var cikti = [];
    for (var j = 0; j < girdiler.length; j++) {
      var g = girdiler[j], yb = await oku(f, g.yer, g.yer + 30);
      if (yb.getUint32(0, true) !== 0x04034b50) { ozet.zipAtlanan++; continue; }
      var bas = g.yer + 30 + yb.getUint16(26, true) + yb.getUint16(28, true), ham = f.slice(bas, bas + g.sikBoy);
      var veri = g.yontem === 0 ? ham : await new Response(ham.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      cikti.push(new File([veri], g.ad.split('/').pop(), { lastModified: f.lastModified }));
      if (girdiler.length > 200 && j % 100 === 0) durum((TR ? 'Zip açılıyor… ' : 'Unzipping… ') + j + '/' + girdiler.length);
    }
    return cikti;
  }
  async function zipleriAc(files, ozet, derinlik) {
    var cikti = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!zipMi(f)) { cikti.push(f); continue; }
      ozet.zip++;
      try { var ic = await zipAc(f, ozet); cikti = cikti.concat(derinlik < 2 ? await zipleriAc(ic, ozet, derinlik + 1) : ic); }
      catch (x) { ozet.zipHata++; console.warn('[syv] zip açılamadı', f.name, x && x.message); }
    }
    return cikti;
  }

  async function ayikla(files) {
    files = Array.prototype.slice.call(files || []);
    var t0 = Date.now(), zo = { zip: 0, zipAtlanan: 0, zipHata: 0 };
    if (files.some(zipMi)) { durum(TR ? 'Zip açılıyor…' : 'Unzipping…'); files = await zipleriAc(files, zo, 0); }
    if (files.length < 2 && !zo.zip) return files; // tek dosya: kullanıcı ne seçtiyse
    var dicom = [], imzasiz = [], atlanan = 0, dizin = 0;
    for (var i = 0; i < files.length; i += 64) {
      var parca = files.slice(i, i + 64), sonuc = await Promise.all(parca.map(dicomMu));
      sonuc.forEach(function (s, k) { if (s === true) dicom.push(parca[k]); else if (s === 'imzasiz') imzasiz.push(parca[k]); else if (s === 'dizin') dizin++; else atlanan++; });
      if (files.length > 300) durum((TR ? 'CD taranıyor… ' : 'Scanning… ') + Math.min(i + 64, files.length) + '/' + files.length);
    }
    var secilen = dicom.length ? dicom : imzasiz; // imzalı DICOM varsa imzasız dosyalar (README vb.) alınmaz
    var ozet = { toplam: files.length, dicom: dicom.length, imzasiz: imzasiz.length, atlanan: atlanan, dicomdir: dizin, zip: zo.zip, zipAtlanan: zo.zipAtlanan, zipHata: zo.zipHata, sn: +((Date.now() - t0) / 1000).toFixed(1) };
    window.__syvSonAyiklama = ozet;
    durum(TR ? (secilen.length + ' görüntü dosyası açılıyor · ' + (atlanan + dizin) + ' program/dizin dosyası atlandı')
             : (secilen.length + ' image files opening · ' + (atlanan + dizin) + ' program/index files skipped'));
    var acilisNotu = document.getElementById('syv-durum'); acilisNotu = acilisNotu && acilisNotu.textContent;
    if (secilen.length) setTimeout(function () { var e = document.getElementById('syv-durum'); if (e && e.textContent === acilisNotu) e.textContent = ''; }, 8000); // not ekranda takılı kalmasın
    if (zo.zipHata && !secilen.length) { durum(TR ? 'Zip dosyası açılamadı. Dosya bozuk ya da şifreli olabilir.' : 'Could not open the zip file (damaged or encrypted).'); return secilen; }
    if (!secilen.length) { durum(TR ? 'Bu klasörde DICOM görüntüsü bulunamadı. CD sürücüsünün kendisini seçin.' : 'No DICOM images found. Select the CD drive itself.'); }
    return secilen;
  }
  window.__syvDicomAyikla = ayikla;

  // ---------- CD penceresi ----------
  var M = TR ? {
    baslik: 'Radyoloji CD\u2019si açma', alt: 'MR, BT, röntgen, mamografi CD\u2019leri. Görüntüler bilgisayarınızda kalır.',
    giris: 'Açılan pencerede:', a1: 'CD/DVD sürücünüzü bulun', a1b: 'Mac: Finder kenar çubuğu, Konumlar · Windows: Bu Bilgisayar (genellikle D: ya da E:)',
    a2: 'CD\u2019nin kendisini seçin, içine girmeyin', a2b: 'İçindeki görüntüleme programını viewer kendisi ayıklar',
    a3: '"Seç" / "Yükle" düğmesine basın', a3b: 'Tarayıcı izin sorarsa "Görüntüle" deyin', vazgec: 'Vazgeç', devam: 'CD\u2019yi seç'
  } : {
    baslik: 'Open a radiology CD', alt: 'MRI, CT, X-ray, mammography CDs. Images stay on your computer.',
    giris: 'In the window that opens:', a1: 'Find your CD/DVD drive', a1b: 'Mac: Finder sidebar, Locations · Windows: This PC (usually D: or E:)',
    a2: 'Select the CD itself, do not open it', a2b: 'The viewer skips the CD\u2019s own viewer program',
    a3: 'Click "Select" / "Upload"', a3b: 'If the browser asks for permission, allow viewing', vazgec: 'Cancel', devam: 'Select CD'
  };

  async function klasorOku(kok) { // showDirectoryPicker tutamacı → File[]
    var cikti = [];
    async function gez(d) { for await (const e of d.values()) { if (e.kind === 'file') { try { cikti.push(await e.getFile()); } catch (x) {} } else await gez(e); } }
    await gez(kok); return cikti;
  }

  function sec() {
    if (window.showDirectoryPicker) {
      return window.showDirectoryPicker({ mode: 'read', id: 'syv-cd' }).then(klasorOku, function (e) { if (e.name === 'AbortError') return []; throw e; });
    }
    return window.__syvDosya.dosyaAc({ klasor: true });
  }

  function pencere() {
    var p = document.createElement('div'); p.id = 'syv-cd-pencere'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'syv-cd-baslik');
    var adim = function (n, a, b) { return '<li><span class="syv-cd-no">' + n + '</span><div><b>' + a + '</b><small>' + b + '</small></div></li>'; };
    p.innerHTML = '<div class="syv-cd-kutu"><h2 id="syv-cd-baslik">💿 ' + M.baslik + '</h2><p>' + M.alt + '</p><p class="syv-cd-giris">' + M.giris + '</p><ol>' +
      adim(1, M.a1, M.a1b) + adim(2, M.a2, M.a2b) + adim(3, M.a3, M.a3b) +
      '</ol><div class="syv-cd-dugmeler"><button type="button" data-is="vazgec">' + M.vazgec + '</button><button type="button" data-is="devam" class="syv-cd-ana">' + M.devam + '</button></div></div>';
    document.body.appendChild(p);
    var kapat = function () { p.remove(); document.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') kapat(); };
    document.addEventListener('keydown', esc);
    p.addEventListener('click', function (e) { if (e.target === p) kapat(); });
    p.querySelector('[data-is="vazgec"]').onclick = kapat;
    p.querySelector('[data-is="devam"]').onclick = function () {
      kapat(); durum(TR ? 'CD okunuyor…' : 'Reading CD…');
      sec().then(function (files) { if (files && files.length) return window.__syvDosya.yukle(files); durum(''); })
        .catch(function (e) { console.warn('syv-cd', e); durum((TR ? 'CD okunamadı: ' : 'Could not read CD: ') + e.message); });
    };
    p.querySelector('.syv-cd-ana').focus();
  }
  window.__syvCdAc = pencere;
})();
