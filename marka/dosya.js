/* SpineYOYO Viewer — DOSYA KATMANI. Viewer'ın kendi kodu dosyaya yalnız buradan erişir.
   Bugün tarayıcı (PWA) bağlayıcısı çalışır. Masaüstü (Tauri) bağlayıcısı aynı dört işi yapar, ama DERLENMEDİ ve DENENMEDİ
   (A2'de ve B1'de Rust yok, 21 Ara 2026). Tauri'ye geçerken yalnız bu dosyanın tauri bölümü doğrulanır; disa-aktar.js değişmez.

   window.__syvDosya:
     ortam                 'web' | 'tauri'
     dosyaAc({klasor})     kullanıcıya dosya/klasör seçtirir → File[]
     yukle(files)          File[]'ı viewer'a açtırır (OHIF yerel yükleme yoluyla)
     kaydet(blob, ad)      dosyayı kullanıcının bilgisayarına yazar (web: indirme, tauri: kaydet penceresi)
     oku(imageId)          açık görüntünün ham DICOM baytları (ArrayBuffer)
     liste()               bu oturumda açılmış yerel dosyaların imageId listesi */
(function () {
  var T = window.__TAURI__; // Tauri v2, app.withGlobalTauri=true ile gelir
  var ortam = T && T.core ? 'tauri' : 'web';

  // ---------- ortak ----------
  var req = null;
  function dosyaYoneticisi() {
    if (!req) (globalThis.rspackChunk_ohif_app ||= []).push([['syv-dosya'], {}, function (r) { req = r; }]);
    var L = req(window.__syvModul.yukleyici); for (var k in L) if (L[k] && L[k].wadouri) return L[k].wadouri.fileManager; return null;
  }
  async function oku(imageId) {
    var m = /^dicomfile:(\d+)/.exec(imageId || ''); if (!m) throw new Error('yerel dosya değil: ' + imageId);
    var f = dosyaYoneticisi().get(+m[1]); if (!f) throw new Error('dosya yok: ' + imageId);
    return f.arrayBuffer();
  }
  function liste() {
    var fm = dosyaYoneticisi(), ids = [], bos = 0;
    for (var i = 0; bos < 50; i++) { if (fm.get(i)) { ids.push('dicomfile:' + i); bos = 0; } else bos++; }
    return ids;
  }
  function bekle(kosul, sn) {
    return new Promise(function (ok, red) { var t0 = Date.now();
      (function d() { if (kosul()) return ok(); if (Date.now() - t0 > sn * 1000) return red(new Error('zaman aşımı')); setTimeout(d, 100); })(); });
  }
  async function yukle(files) {
    files = Array.prototype.slice.call(files || []); if (!files.length) return 0;
    if (yerel && location.pathname === '/studies' && window.__syvOhifYukle) { await ekle(files); return files.length; } // listeye ekle
    if (!window.__syvOhifYukle) { // açılış ekranında değiliz → oraya git, yükleyici hazır olunca ver
      window.history.pushState({}, '', '/'); window.dispatchEvent(new PopStateEvent('popstate'));
      await bekle(function () { return !!window.__syvOhifYukle; }, 15);
    }
    window.__syvOhifYukle(files); return files.length;
  }

  // ---------- tarayıcı (PWA) ----------
  var web = {
    dosyaAc: function (o) {
      return new Promise(function (ok) {
        var g = document.createElement('input'); g.type = 'file'; g.multiple = true; g.style.display = 'none';
        if (o && o.klasor) g.setAttribute('webkitdirectory', '');
        if (o && o.zip) g.accept = '.zip,application/zip,application/x-zip-compressed';
        g.addEventListener('change', function () { ok(Array.prototype.slice.call(g.files || [])); g.remove(); });
        g.addEventListener('cancel', function () { ok([]); g.remove(); });
        document.body.appendChild(g); g.click();
      });
    },
    kaydet: async function (blob, ad) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); return ad;
    }
  };

  // ---------- masaüstü (Tauri v2: plugin-dialog + plugin-fs) — DERLENMEDİ ----------
  var tauri = {
    dosyaAc: async function (o) {
      var secim = await T.dialog.open({ multiple: true, directory: !!(o && o.klasor) });
      if (!secim) return [];
      var yollar = [].concat(secim), dosyalar = [];
      async function ekle(yol) {
        var bilgi = await T.fs.stat(yol);
        if (bilgi.isDirectory) { for (const e of await T.fs.readDir(yol)) await ekle(yol + '/' + e.name); return; }
        var bayt = await T.fs.readFile(yol); dosyalar.push(new File([bayt], yol.split(/[\\/]/).pop()));
      }
      for (const y of yollar) await ekle(y);
      return dosyalar;
    },
    kaydet: async function (blob, ad) {
      var yol = await T.dialog.save({ defaultPath: ad }); if (!yol) return null;
      await T.fs.writeFile(yol, new Uint8Array(await blob.arrayBuffer())); return yol;
    }
  };

  var b = ortam === 'tauri' ? tauri : web;
  // ---------- ADRESLER (Hocam kararı 21 Ara 2026) ----------
  //   /  ana giriş (yükleme) · /studies  tetkik listesi · /viewer/…  görüntüleyici
  var yerel = window.config && window.config.defaultDataSourceName === 'dicomlocal';
  var TRd = window.__syvDil !== 'en';
  function git(adres, ekle) { if (ekle) window.history.pushState({}, '', adres); else window.history.replaceState({}, '', adres); window.dispatchEvent(new PopStateEvent('popstate')); }
  function filmSayisi() { try { return liste().length; } catch (e) { return 0; } }
  function notYaz(t, kez) { var e = document.getElementById('syv-durum'); if (e) e.textContent = t; else if ((kez || 0) < 40) setTimeout(function () { notYaz(t, (kez || 0) + 1); }, 250); } // şerit sonra kurulabilir
  var notVerildi = false;
  function adresBak() {
    var p = location.pathname;
    if (p === '/local' || p === '/local/') return git('/' + location.search);              // eski adres
    if (!yerel) { if (p === '/') git('/studies' + location.search); return; }               // PACS kipi: ana sayfa = liste
    if ((p === '/studies' || p.indexOf('/viewer') === 0) && !filmSayisi()) {                 // yenilenince filmler gider
      git('/');
      if (!notVerildi) { notVerildi = true; notYaz(TRd ? 'Sayfa yenilendiği için filmler kapandı. Filmleri yeniden seçin.' : 'The page was reloaded, so the images were closed. Please select them again.'); setTimeout(function () { notYaz(''); }, 8000); }
    }
  }
  adresBak(); setInterval(adresBak, 500);

  // Logo (<a href="/">) sayfayı baştan yüklüyor, filmler kayboluyordu: film varsa listeye, yoksa ana girişe yenilemeden gider
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    git(yerel && !filmSayisi() ? '/' : '/studies?datasources=' + (yerel ? 'dicomlocal' : ''), true);
  }, true);

  // ---------- Tetkik listesinde "+ Film ekle" ve sürükle-bırak ----------
  async function ekle(files) {
    files = Array.prototype.slice.call(files || []); if (!files.length) return;
    if (!window.__syvOhifYukle) { notYaz(TRd ? 'Yükleyici hazır değil, ana girişten deneyin.' : 'Loader not ready.'); return; }
    window.__syvEkle = true; window.__syvOhifYukle(files);
    try { await bekle(function () { return window.__syvEkle === false; }, 300); } catch (e) { window.__syvEkle = false; return; }
    git('/'); setTimeout(function () { git('/studies?datasources=dicomlocal', true); }, 50); // liste yeniden kurulur, yeni film görünür
  }
  async function girdiTopla(items) { // sürüklenen klasörlerin içi (emaryolla-pro deseni: webkitGetAsEntry + iç içe gezme)
    var cikti = [];
    async function gez(g) {
      if (!g) return;
      if (g.isFile) { await new Promise(function (ok) { g.file(function (f) { cikti.push(f); ok(); }, function () { ok(); }); }); return; }
      if (g.isDirectory) { var r = g.createReader(), parca;
        do { parca = await new Promise(function (ok) { r.readEntries(ok, function () { ok([]); }); }); for (var i = 0; i < parca.length; i++) await gez(parca[i]); } while (parca.length); }
    }
    var girdiler = []; for (var i = 0; i < items.length; i++) if (items[i].kind === 'file') girdiler.push(items[i].webkitGetAsEntry ? items[i].webkitGetAsEntry() : null);
    for (var k = 0; k < girdiler.length; k++) await gez(girdiler[k]);
    return cikti;
  }
  window.__syvGirdiTopla = girdiTopla;
  var ME = TRd ? { ekle: '+ Film ekle', dosya: 'Dosya ya da zip seç', klasor: 'Klasör seç', cd: 'CD\u2019den aç', birak: 'Filmi buraya bırakın' }
               : { ekle: '+ Add images', dosya: 'Select files or zip', klasor: 'Select folder', cd: 'Open CD', birak: 'Drop images here' };
  // Düğme logonun hemen sağına oturur; ortadaki başlık dar ekranda gizlenir (tema.css .syv-baslik), çakışma olmaz
  function yerlestir(k) {
    var logo = document.querySelector('a[href="/"]');
    if (logo) { var r = logo.getBoundingClientRect(); if (r.width) { k.style.left = Math.round(r.right + 12) + 'px'; k.style.top = Math.max(4, Math.round(r.top + r.height / 2 - 16)) + 'px'; } }
    var bas = Array.prototype.find.call(document.querySelectorAll('div,span,p,h1,h2'), function (e) { return e.childElementCount === 0 && /^(Tetkik listesi|Study [Ll]ist)$/.test(e.textContent.trim()); });
    if (bas && !bas.classList.contains('syv-baslik')) bas.classList.add('syv-baslik');
  }
  window.addEventListener('resize', function () { var k = document.getElementById('syv-ekle'); if (k && !k.hidden) yerlestir(k); });
  function sayfaIsaretle() { var y = location.pathname; document.documentElement.setAttribute('data-syv-sayfa', y.indexOf('/viewer') === 0 ? 'viewer' : y === '/studies' ? 'studies' : 'giris'); }
  // Telefonda görüntüleyicinin üst satırı iki kata ayrılır (tema.css): üstte geri ok · geri al · Hasta · ayar, altta kaydırılabilir araç çubuğu
  function ustIsaretle() {
    var arac = document.querySelector('[data-cy="Length-btn"]') || document.querySelector('[data-cy="WindowLevel-btn"]'); if (!arac) return;
    var e = arac; while (e && !(e.parentElement && /\bh-\[48px\]/.test(e.parentElement.className))) e = e.parentElement;
    if (!e) return; var ic = e.parentElement;
    if (ic.classList.contains('syv-ust-ic')) return;
    ic.classList.add('syv-ust-ic'); e.classList.add('syv-arac-kap');
    Array.prototype.forEach.call(ic.children, function (c) { if (c === e) return; if (/\bleft-0\b/.test(c.className)) c.classList.add('syv-ust-sol'); if (/\bright-0\b/.test(c.className)) c.classList.add('syv-ust-sag'); });
  }
  // Ana girişte kartın altına Hakkında · Yardım · Gizlilik (Next.js sayfaları)
  function bilgiBaglari() {
    var var_ = document.getElementById('syv-bilgi'), cd = document.getElementById('syv-cd-dugme');
    if (location.pathname !== '/' || !cd) { if (var_) var_.hidden = true; return; }
    if (var_) { var_.hidden = false; return; }
    var kart = cd.closest('.border-dashed'); if (!kart) return;
    var en = window.__syvDil === 'en', n = document.createElement('nav'); n.id = 'syv-bilgi'; n.setAttribute('aria-label', en ? 'Information' : 'Bilgi');
    n.innerHTML = '<a href="/about">' + (en ? 'About' : 'Hakkında') + '</a><a href="/help">' + (en ? 'Help' : 'Yardım') + '</a><a href="/privacy">' + (en ? 'Privacy' : 'Gizlilik') + '</a>';
    kart.appendChild(n);
  }
  // SpineYOYO aile menüsü (spineyoyo.com ile aynı, seyir D12162): Ana Sayfa · Viewer (bulunulan, bağlantı değil) · ZIMM (spineyoyo.com/zimm/).
  // Yalnız ana girişte; tetkik listesinde ve görüntüleyicide ekran görüntüye kalır, logo ana girişe döner.
  function aileMenu() {
    var var_ = document.getElementById('syv-aile'), goster = location.pathname === '/' && !!document.getElementById('syv-cd-dugme');
    document.documentElement.toggleAttribute('data-syv-aile', goster);
    if (!goster) { if (var_) var_.hidden = true; return; }
    if (var_) { var_.hidden = false; return; }
    var en = window.__syvDil === 'en', n = document.createElement('nav'); n.id = 'syv-aile'; n.setAttribute('aria-label', 'SpineYOYO');
    n.innerHTML = '<a href="https://spineyoyo.com/' + (en ? 'en/' : '') + '">' + (en ? 'Home' : 'Ana Sayfa') + '</a><span aria-current="page">Viewer</span><a href="https://spineyoyo.com/' + (en ? 'en/' : '') + 'zimm/">ZIMM</a>';
    document.body.appendChild(n);
  }
  setInterval(function () { sayfaIsaretle(); ustIsaretle(); bilgiBaglari(); aileMenu(); }, 300); sayfaIsaretle();
  function dugmeKur() {
    var var_ = document.getElementById('syv-ekle');
    var listede = yerel && location.pathname === '/studies';
    if (!listede) { if (var_) var_.hidden = true; return; }
    if (var_) { var_.hidden = false; yerlestir(var_); return; }
    var k = document.createElement('div'); k.id = 'syv-ekle';
    k.innerHTML = '<button type="button" id="syv-ekle-dugme" aria-haspopup="true" aria-expanded="false">' + ME.ekle + '</button>' +
      '<div id="syv-ekle-menu" role="menu" hidden><button type="button" role="menuitem" data-is="dosya">' + ME.dosya + '</button>' +
      '<button type="button" role="menuitem" data-is="klasor">' + ME.klasor + '</button><button type="button" role="menuitem" data-is="cd">' + ME.cd + '</button></div>';
    document.body.appendChild(k); yerlestir(k);
    var d = k.querySelector('#syv-ekle-dugme'), m = k.querySelector('#syv-ekle-menu');
    var kapat = function () { m.hidden = true; d.setAttribute('aria-expanded', 'false'); };
    d.onclick = function (e) { e.stopPropagation(); m.hidden = !m.hidden; d.setAttribute('aria-expanded', String(!m.hidden)); };
    document.addEventListener('click', function (e) { if (!k.contains(e.target)) kapat(); });
    m.onclick = async function (e) {
      var is = e.target.dataset && e.target.dataset.is; if (!is) return; kapat();
      if (is === 'cd') { window.__syvCdAc && window.__syvCdAc(); return; }
      ekle(await b.dosyaAc({ klasor: is === 'klasor' }));
    };
  }
  setInterval(dugmeKur, 500); dugmeKur();
  var perde = null;
  function perdeGoster(v) {
    if (!perde) { perde = document.createElement('div'); perde.id = 'syv-birak'; perde.textContent = ME.birak; document.body.appendChild(perde); }
    perde.hidden = !v;
  }
  window.addEventListener('dragover', function (e) { if (!(yerel && location.pathname === '/studies')) return; e.preventDefault(); perdeGoster(true); });
  window.addEventListener('dragleave', function (e) { if (e.relatedTarget === null && perde) perdeGoster(false); });
  window.addEventListener('drop', async function (e) {
    if (!(yerel && location.pathname === '/studies')) return; e.preventDefault(); perdeGoster(false);
    var dt = e.dataTransfer; var files = dt.items && dt.items.length && dt.items[0].webkitGetAsEntry ? await girdiTopla(dt.items) : dt.files;
    if (!files.length && dt.files.length) files = dt.files; // sanal DataTransfer (girdi yok)
    ekle(files);
  });

  window.__syvDosya = { ortam: ortam, dosyaAc: b.dosyaAc, kaydet: b.kaydet, yukle: yukle, oku: oku, liste: liste };
})();
