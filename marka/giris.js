/* SpineYOYO Viewer — ana giriş ekranı (CD-318 A · Yan yana; Hocam seçimi, seyir D12174/D12177).
   OHIF'in yerel yükleme kartı açık kalır (yükleyici ona bağlı) ama görünmez; üstüne büyük, anlaşılır giriş kurulur.
   Düğmeler dosya katmanını kullanır: __syvDosya.dosyaAc / yukle (zip dahil) ve __syvCdAc (CD penceresi). */
(function () {
  var EN = window.__syvDil === 'en';
  var M = EN ? {
    baslik: 'Open your spine images in the browser, <em>and measure.</em>',
    alt: 'No sign-up, nothing to install. X-ray, CT and MR series; Cobb, angle and length measurement.',
    birak: 'Drop your files here', birakAlt: 'or choose below', sec: 'Choose how to open',
    dosya: ['File', 'one or many DICOM files'], klasor: ['Folder', 'a whole study folder'], zip: ['Zip', 'OsiriX, PACS download'], cd: ['CD', 'patient CD / DVD'],
    gizli: 'Images stay on your computer and are never uploaded.', gizliTel: 'Images stay on your device and are never uploaded.',
    tani: 'Not for diagnosis · for education, research and measurement.',
    adim: [['Drop', 'File, folder, zip or CD'], ['Choose', 'Open the series from the study list'], ['Review, measure', 'Scroll slices, measure Cobb and angles']],
    video: 'SpineYOYO Viewer intro animation: files are dropped, the list opens, Cobb is measured', yukleniyor: 'Opening the images…',
    bilgi: ['About', 'Help', 'Privacy'], nav: 'Information'
  } : {
    baslik: 'Omurga filmini tarayıcıda açın, <em>ölçün.</em>',
    alt: 'Kayıt yok, kurulum yok. Röntgen, BT ve MR serileri; Cobb, açı ve uzunluk ölçümü.',
    birak: 'Dosyaları buraya bırakın', birakAlt: 'ya da aşağıdan seçin', sec: 'Nasıl açılsın',
    dosya: ['Dosya', 'tek ya da çok DICOM'], klasor: ['Klasör', 'bütün tetkik klasörü'], zip: ['Zip', 'OsiriX, PACS indirmesi'], cd: ['CD', 'hasta CD’si, DVD'],
    gizli: 'Görüntüler bilgisayarınızda kalır, sunucuya gönderilmez.', gizliTel: 'Görüntüler cihazınızda kalır, sunucuya gönderilmez.',
    tani: 'Tanı için değildir · eğitim, araştırma ve ölçüm içindir.',
    adim: [['Bırakın', 'Dosya, klasör, zip ya da CD'], ['Seçin', 'Tetkik listesinden filmi açın'], ['İnceleyin, ölçün', 'Kesitleri kaydırın, Cobb ve açı ölçün']],
    video: 'SpineYOYO Viewer tanıtım canlandırması: dosya bırakılır, liste açılır, Cobb ölçülür', yukleniyor: 'Görüntüler açılıyor…',
    bilgi: ['Hakkında', 'Yardım', 'Gizlilik'], nav: 'Bilgi'
  };
  var S = function (yol, k) { return '<svg width="' + k + '" height="' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + yol + '</svg>'; };
  var IK = {
    dosya: '<path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5"/>',
    klasor: '<path d="M3 6h6l2 2h10v11H3z"/>',
    zip: '<path d="M6 3h9l5 5v13H6z"/><path d="M15 3v5h5"/><path d="M11 5h2M11 8h2M11 11h2"/><rect x="10" y="14" width="4" height="4" rx="1"/>',
    cd: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9"/>',
    yukari: '<path d="M12 16V4M6 10l6-6 6 6"/><path d="M4 20h16"/>',
    kilit: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  var kok;
  function kare(is) { var m = M[is]; return '<button type="button" class="syv-kare" data-is="' + is + '" aria-label="' + m[0] + ' · ' + m[1] + '">' + S(IK[is], 72) + '<b>' + m[0] + '</b><small>' + m[1] + '</small></button>'; }
  function kur() {
    kok = document.createElement('main'); kok.id = 'syv-giris'; kok.hidden = true; kok.setAttribute('aria-labelledby', 'syv-giris-baslik');
    var v = EN ? '-en' : '';
    kok.innerHTML =
      '<div class="syv-g-ic">' +
      '<header class="syv-g-bas"><h1 id="syv-giris-baslik">' + M.baslik + '</h1><p class="syv-g-alt">' + M.alt + '</p></header>' +
      '<section class="syv-g-sol">' +
        '<div class="syv-g-birak" id="syv-g-birak">' +
          '<div class="syv-g-birak-bas">' + S(IK.yukari, 40) + '<span><b>' + M.birak + '</b><small>' + M.birakAlt + '</small></span></div>' +
          '<div class="syv-g-kareler" role="group" aria-label="' + M.sec + '">' + kare('dosya') + kare('klasor') + kare('zip') + kare('cd') + '</div>' +
          '<p class="syv-g-gizli">' + S(IK.kilit, 18) + '<span class="syv-g-masa">' + M.gizli + '</span><span class="syv-g-tel">' + M.gizliTel + '</span></p>' +
          '<p class="syv-g-durum" id="syv-g-durum" aria-live="polite"></p>' +
        '</div>' +
      '</section>' +
      '<section class="syv-g-sag">' +
        '<figure><video autoplay muted loop playsinline preload="metadata" poster="/marka/tanitim/masa' + v + '.png" aria-label="' + M.video + '"><source src="/marka/tanitim/masa' + v + '.mp4" type="video/mp4"></video></figure>' +
        '<ol class="syv-g-adim">' + M.adim.map(function (a, i) { return '<li><span>' + (i + 1) + '</span><div><b>' + a[0] + '</b><small>' + a[1] + '</small></div></li>'; }).join('') + '</ol>' +
      '</section></div>' +
      '<footer class="syv-g-alt-serit"><nav aria-label="' + M.nav + '"><a href="/about" target="_blank" rel="noopener">' + M.bilgi[0] + '</a><a href="/help" target="_blank" rel="noopener">' + M.bilgi[1] + '</a><a href="/privacy" target="_blank" rel="noopener">' + M.bilgi[2] + '</a></nav></footer>';
    document.body.appendChild(kok);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) Array.prototype.forEach.call(kok.querySelectorAll('video'), function (x) { x.removeAttribute('autoplay'); x.pause(); });
    kok.addEventListener('click', async function (e) {
      var b = e.target.closest('.syv-kare'); if (!b) return; var is = b.dataset.is, D = window.__syvDosya;
      if (is === 'cd') { window.__syvCdAc && window.__syvCdAc(); return; }
      var files = await D.dosyaAc({ klasor: is === 'klasor', zip: is === 'zip' });
      ac(files);
    });
    var alan = kok; // bütün giriş ekranı bırakma alanıdır
    alan.addEventListener('dragover', function (e) { e.preventDefault(); kok.classList.add('syv-g-uzerinde'); });
    alan.addEventListener('dragleave', function (e) { if (!kok.contains(e.relatedTarget)) kok.classList.remove('syv-g-uzerinde'); });
    alan.addEventListener('drop', async function (e) {
      e.preventDefault(); kok.classList.remove('syv-g-uzerinde');
      var files = window.__syvGirdiTopla ? await window.__syvGirdiTopla(e.dataTransfer.items) : Array.prototype.slice.call(e.dataTransfer.files || []);
      if (!files.length) files = Array.prototype.slice.call(e.dataTransfer.files || []);
      ac(files);
    });
  }
  function ac(files) {
    if (!files || !files.length) return;
    document.getElementById('syv-g-durum').textContent = M.yukleniyor;
    Promise.resolve(window.__syvDosya.yukle(files)).catch(function (er) { document.getElementById('syv-g-durum').textContent = er.message; });
  }
  function guncelle() {
    var goster = location.pathname === '/' && !!document.getElementById('syv-cd-dugme');
    if (goster && !kok && document.body) kur();
    if (!kok) return;
    if (kok.hidden === goster) { kok.hidden = !goster; document.documentElement.toggleAttribute('data-syv-giris', goster); if (goster) document.getElementById('syv-g-durum').textContent = ''; }
    Array.prototype.forEach.call(kok.querySelectorAll('video'), function (x) { if (!goster) x.pause(); });
  }
  setInterval(guncelle, 300);
})();
