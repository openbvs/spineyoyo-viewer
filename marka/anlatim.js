/* Giriş ekranının altında "Nasıl çalışır" kayan anlatımı (CD-318/007-008, Hocam onayı D12191).
   Görseller viewer'ın gerçek ekranlarıdır; film sentetiktir (demo-veri), hasta verisi yoktur.
   Bilgisayarda: büyük görsel + sağda 5 adım listesi + oklar. Telefonda: parmakla kaydırılan kartlar + noktalar.
   5 sn'de bir kendiliğinden ilerler; fare üstündeyken, odak içindeyken ya da hareket azaltma açıkken durur. */
(function () {
  var EN = window.__syvDil === 'en', d = EN ? 'en' : 'tr';
  var M = EN ? { ust: 'HOW IT WORKS', baslik: 'Five steps: choose, open, measure, delete', onceki: 'Previous step', sonraki: 'Next step', adim: 'Step', kaydir: 'Swipe left and right',
    not: 'These are real viewer screens; the images are synthetic, no patient data.',
    a: [['Choose your files', 'File, folder, zip or CD: one of the large squares'], ['Chosen', 'The study list opens; click the image row'], ['Opened', 'The image is on screen; scroll slices with the wheel'], ['Measured', 'Measure with the length, angle or Cobb tool'], ['Measurement deleted', 'Select the measurement and press Delete (tap on a phone)']] }
   : { ust: 'NASIL ÇALIŞIR', baslik: 'Beş adımda: seç, aç, ölç, sil', onceki: 'Önceki adım', sonraki: 'Sonraki adım', adim: 'Adım', kaydir: 'Parmağınızla sağa-sola kaydırın',
    not: 'Görüntüler viewer\u2019ın gerçek ekranlarıdır; film sentetiktir, hasta verisi yoktur.',
    a: [['Dosyayı seçin', 'Dosya, klasör, zip ya da CD: kocaman karelerden biri'], ['Seçtim', 'Tetkik listesi açılır; filmin satırına tıklayın'], ['Açıldı', 'Görüntü ekranda; kesitleri tekerlekle kaydırın'], ['Ölçtüm', 'Uzunluk, açı ya da Cobb aracıyla ölçün'], ['Ölçümü sildim', 'Ölçümü seçip Sil\u2019e basın (telefonda dokunun)']] };
  var ok = function (y) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + y + '"/></svg>'; };
  var aktif = 0, zaman, durgun = false, bolum, serit;
  var azHareket = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function kur(giris) {
    bolum = document.createElement('section'); bolum.className = 'syv-anl'; bolum.setAttribute('aria-roledescription', EN ? 'carousel' : 'kayan anlatım'); bolum.setAttribute('aria-labelledby', 'syv-anl-baslik');
    bolum.innerHTML = '<div class="syv-anl-bas"><div><p class="syv-anl-ust">' + M.ust + '</p><h2 id="syv-anl-baslik">' + M.baslik + '</h2></div>' +
      '<div class="syv-anl-oklar"><button type="button" data-yon="-1" aria-label="' + M.onceki + '">' + ok('M15 18l-6-6 6-6') + '</button><button type="button" data-yon="1" aria-label="' + M.sonraki + '">' + ok('M9 6l6 6-6 6') + '</button></div></div>' +
      '<div class="syv-anl-govde"><div class="syv-anl-serit" tabindex="-1">' + M.a.map(function (a, i) {
        return '<figure class="syv-anl-kart" role="group" aria-roledescription="' + M.adim + '" aria-label="' + M.adim + ' ' + (i + 1) + ' / 5: ' + a[0] + '">' +
          '<img src="/marka/anlatim/' + (i + 1) + '-' + d + '.webp" alt="' + a[0] + ' · ' + a[1] + '" loading="lazy" decoding="async" width="1280" height="800">' +
          '<figcaption><span>' + (i + 1) + '</span><span><b>' + a[0] + '</b><small>' + a[1] + '</small></span></figcaption></figure>';
      }).join('') + '</div>' +
      '<ol class="syv-anl-liste">' + M.a.map(function (a, i) { return '<li><button type="button" data-i="' + i + '"><span>' + (i + 1) + '</span><span><b>' + a[0] + '</b><small>' + a[1] + '</small></span></button></li>'; }).join('') + '</ol></div>' +
      '<div class="syv-anl-nokta" aria-hidden="true">' + M.a.map(function (_, i) { return '<span data-i="' + i + '"></span>'; }).join('') + '</div>' +
      '<p class="syv-anl-kaydir">' + M.kaydir + '</p><p class="syv-anl-not">' + M.not + '</p>';
    var alt = giris.querySelector('.syv-g-alt-serit'); giris.insertBefore(bolum, alt);
    serit = bolum.querySelector('.syv-anl-serit');
    bolum.addEventListener('click', function (e) {
      var y = e.target.closest('[data-yon]'), l = e.target.closest('.syv-anl-liste button');
      if (y) git(aktif + (+y.dataset.yon), true); else if (l) git(+l.dataset.i, true);
    });
    var kaydirmaZaman; serit.addEventListener('scroll', function () { clearTimeout(kaydirmaZaman); kaydirmaZaman = setTimeout(function () { var i = Math.round(serit.scrollLeft / serit.clientWidth); if (i !== aktif) { aktif = Math.max(0, Math.min(4, i)); isaretle(); } }, 120); }, { passive: true });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (o) { bolum.addEventListener(o, function () { durgun = true; }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (o) { bolum.addEventListener(o, function () { durgun = false; }); });
    isaretle(); zaman = setInterval(function () { if (!durgun && !azHareket && !bolum.closest('[hidden]') && gorunur()) git((aktif + 1) % 5, false); }, 5000);
  }
  function gorunur() { var k = bolum.getBoundingClientRect(); return k.top < innerHeight && k.bottom > 0; }
  function git(i, kullanici) {
    aktif = (i + 5) % 5; serit.scrollTo({ left: aktif * serit.clientWidth, behavior: azHareket || !kullanici && false ? 'auto' : 'smooth' }); isaretle();
  }
  function isaretle() {
    Array.prototype.forEach.call(bolum.querySelectorAll('.syv-anl-liste button'), function (b, i) { b.setAttribute('aria-current', i === aktif ? 'step' : 'false'); });
    Array.prototype.forEach.call(bolum.querySelectorAll('.syv-anl-nokta span'), function (s, i) { s.classList.toggle('on', i === aktif); });
  }
  var t = setInterval(function () { var g = document.getElementById('syv-giris'); if (g && g.querySelector('.syv-g-alt-serit')) { clearInterval(t); kur(g); } }, 300);
  window.__syvAnlatim = { git: function (i) { git(i, true); }, aktif: function () { return aktif; } };
})();
