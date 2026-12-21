/* Giriş ekranının altında beğeni + görüş kutusu (Hocam kararı 21 Ara 2026: "Beğeni + yorum").
   Yazma yalnız Supabase edge function urun-bildirim-syv üzerinden (service_role sunucuda; tarayıcıda anahtar yok).
   Kayıt: xsp_0595_urun_bildirim_kayit (urun_kod M125). E-posta yalnız kutu işaretlenirse xsp_0984_urun_haber_izin_kayit.
   Yorumlar Hocam onaylayınca (yayin_onay_at) burada görünür. Görüntü/hasta verisi gönderilmez. */
(function () {
  var UC = 'https://xoqlrhccdonnkqyiqusf.supabase.co/functions/v1/urun-bildirim-syv';
  var EN = window.__syvDil === 'en';
  var M = EN ? {
    ust: 'FEEDBACK', baslik: 'Did you like SpineYOYO Viewer?', begen: 'I like it', begendi: 'You liked it', kisi: function (n) { return n === 1 ? '1 like' : n + ' likes'; },
    yildizEtiket: 'Your rating', yildiz: ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'], yorum: 'Your comment (optional)', yorumIpucu: 'What worked, what was missing?',
    haber: 'Email me when there is something new', eposta: 'Email address', izin: 'Your email is used only to tell you about SpineYOYO Viewer updates. You can unsubscribe at any time. Details: Privacy.',
    gizlilik: 'Privacy', gonder: 'Send', gonderiliyor: 'Sending…', tesekkur: function (no) { return 'Thank you, your feedback was received (' + no + '). Approved comments appear on this page.'; },
    yildizSec: 'Please choose a rating.', epostaHata: 'Please write a valid email address.', hata: 'It could not be sent. Please try again.', cok: 'Too many messages in a short time. Please try again later.',
    yorumlar: 'What users say', not: 'Do not write patient names or ID numbers. Images are never sent.'
  } : {
    ust: 'GÖRÜŞÜNÜZ', baslik: 'SpineYOYO Viewer\u2019ı beğendiniz mi?', begen: 'Beğendim', begendi: 'Beğendiniz', kisi: function (n) { return n + ' beğeni'; },
    yildizEtiket: 'Puanınız', yildiz: ['1 yıldız', '2 yıldız', '3 yıldız', '4 yıldız', '5 yıldız'], yorum: 'Yorumunuz (isteğe bağlı)', yorumIpucu: 'Ne işe yaradı, ne eksik kaldı?',
    haber: 'Yenilikleri e-postayla haber verin', eposta: 'E-posta adresi', izin: 'E-postanız yalnız SpineYOYO Viewer yeniliklerini bildirmek için kullanılır. İstediğiniz an listeden çıkabilirsiniz. Ayrıntı: Gizlilik.',
    gizlilik: 'Gizlilik', gonder: 'Gönder', gonderiliyor: 'Gönderiliyor…', tesekkur: function (no) { return 'Teşekkürler, görüşünüz alındı (' + no + '). Onaylanan yorumlar bu sayfada görünür.'; },
    yildizSec: 'Lütfen puan seçin.', epostaHata: 'Lütfen geçerli bir e-posta adresi yazın.', hata: 'Gönderilemedi. Lütfen yeniden deneyin.', cok: 'Kısa sürede çok mesaj geldi. Lütfen biraz sonra deneyin.',
    yorumlar: 'Kullananlar ne diyor', not: 'Hasta adı ya da kimlik numarası yazmayın. Görüntüler gönderilmez.'
  };
  function ref() {
    try { var r = localStorage.getItem('syv-ref'); if (!r) { r = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2)); localStorage.setItem('syv-ref', r); } return r; }
    catch (e) { return 'oturum-' + Math.random().toString(36).slice(2, 14); }
  }
  function begendiMi() { try { return localStorage.getItem('syv-begendi') === '1'; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var kalp = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  var yildizSvg = '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
  var bolum, sayi, dugme;

  function kur(giris) {
    bolum = document.createElement('section'); bolum.className = 'syv-gb'; bolum.setAttribute('aria-labelledby', 'syv-gb-baslik');
    bolum.innerHTML =
      '<div class="syv-gb-bas"><p class="syv-anl-ust">' + M.ust + '</p><h2 id="syv-gb-baslik">' + M.baslik + '</h2></div>' +
      '<div class="syv-gb-govde">' +
        '<div class="syv-gb-begeni"><button type="button" class="syv-gb-kalp" aria-pressed="false">' + kalp + '<span>' + M.begen + '</span></button><p class="syv-gb-sayi" aria-live="polite"></p></div>' +
        '<form class="syv-gb-form" novalidate>' +
          '<fieldset class="syv-gb-yildiz"><legend>' + M.yildizEtiket + '</legend>' + [1, 2, 3, 4, 5].map(function (i) {
            return '<label><input type="radio" name="yildiz" value="' + i + '"><span title="' + M.yildiz[i - 1] + '">' + yildizSvg + '</span><b class="syv-gizli">' + M.yildiz[i - 1] + '</b></label>'; }).join('') + '</fieldset>' +
          '<label class="syv-gb-alan"><span>' + M.yorum + '</span><textarea name="yorum" rows="3" maxlength="1500" placeholder="' + M.yorumIpucu + '"></textarea></label>' +
          '<label class="syv-gb-kutu"><input type="checkbox" name="haber"><span>' + M.haber + '</span></label>' +
          '<div class="syv-gb-eposta" hidden><label class="syv-gb-alan"><span>' + M.eposta + '</span><input type="email" name="eposta" autocomplete="email" inputmode="email" maxlength="160"></label>' +
            '<p class="syv-gb-izin">' + M.izin.replace(M.gizlilik + '.', '<a href="/privacy#geri-bildirim" target="_blank" rel="noopener">' + M.gizlilik + '</a>.') + '</p></div>' +
          '<input type="text" name="web" tabindex="-1" autocomplete="off" class="syv-gizli" aria-hidden="true">' +
          '<div class="syv-gb-alt"><button type="submit" class="syv-gb-gonder">' + M.gonder + '</button><p class="syv-gb-durum" role="status" aria-live="polite"></p></div>' +
          '<p class="syv-gb-not">' + M.not + '</p>' +
        '</form>' +
      '</div>' +
      '<div class="syv-gb-yorumlar" hidden><h3>' + M.yorumlar + '</h3><ul></ul></div>';
    var alt = giris.querySelector('.syv-g-alt-serit'); giris.insertBefore(bolum, alt);
    sayi = bolum.querySelector('.syv-gb-sayi'); dugme = bolum.querySelector('.syv-gb-kalp');
    if (begendiMi()) isaretle();
    dugme.addEventListener('click', begen);
    var f = bolum.querySelector('form');
    f.haber.addEventListener('change', function () { bolum.querySelector('.syv-gb-eposta').hidden = !f.haber.checked; if (f.haber.checked) f.eposta.focus(); });
    f.addEventListener('submit', gonder);
    fetch(UC).then(function (r) { return r.json(); }).then(goster).catch(function () {});
  }
  function isaretle() { dugme.setAttribute('aria-pressed', 'true'); dugme.disabled = true; dugme.querySelector('span').textContent = M.begendi; }
  function goster(d) {
    if (!d) return;
    if (typeof d.begeni === 'number' && d.begeni > 0) sayi.textContent = M.kisi(d.begeni);
    if (d.yorumlar && d.yorumlar.length) {
      var k = bolum.querySelector('.syv-gb-yorumlar'); k.hidden = false;
      k.querySelector('ul').innerHTML = d.yorumlar.map(function (y) { return '<li><span class="syv-gb-yp" aria-label="' + M.yildiz[y.yildiz - 1] + '">' + '★★★★★'.slice(0, y.yildiz) + '<i>' + '★★★★★'.slice(y.yildiz) + '</i></span>' + (y.yorum ? '<p>' + esc(y.yorum) + '</p>' : '') + '</li>'; }).join('');
    }
  }
  function gonderJson(veri) {
    veri.ref = ref(); veri.dil = EN ? 'en' : 'tr'; veri.sayfa = location.pathname;
    return fetch(UC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(veri) }).then(function (r) { return r.json().then(function (j) { j._durum = r.status; return j; }); });
  }
  function begen() {
    if (begendiMi()) return;
    isaretle(); try { localStorage.setItem('syv-begendi', '1'); } catch (e) {}
    gonderJson({ tur: 'begeni' }).then(goster).catch(function () {});
  }
  function gonder(e) {
    e.preventDefault();
    var f = e.target, durum = bolum.querySelector('.syv-gb-durum'), b = f.querySelector('.syv-gb-gonder');
    var y = f.querySelector('input[name=yildiz]:checked');
    if (!y) { durum.textContent = M.yildizSec; durum.className = 'syv-gb-durum hata'; f.querySelector('input[name=yildiz]').focus(); return; }
    if (f.haber.checked && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.eposta.value.trim())) { durum.textContent = M.epostaHata; durum.className = 'syv-gb-durum hata'; f.eposta.focus(); return; }
    b.disabled = true; b.textContent = M.gonderiliyor; durum.textContent = ''; durum.className = 'syv-gb-durum';
    gonderJson({ tur: 'gorus', yildiz: +y.value, yorum: f.yorum.value, haber: f.haber.checked, eposta: f.haber.checked ? f.eposta.value : '', izin_metni: f.haber.checked ? M.izin : '', web: f.web.value })
      .then(function (j) {
        if (j.tamam) { f.reset(); bolum.querySelector('.syv-gb-eposta').hidden = true; durum.textContent = M.tesekkur(j.no || ''); durum.className = 'syv-gb-durum tamam'; }
        else { durum.textContent = j._durum === 429 ? M.cok : M.hata; durum.className = 'syv-gb-durum hata'; }
      })
      .catch(function () { durum.textContent = M.hata; durum.className = 'syv-gb-durum hata'; })
      .then(function () { b.disabled = false; b.textContent = M.gonder; });
  }
  var t = setInterval(function () { var g = document.getElementById('syv-giris'); if (g && g.querySelector('.syv-g-alt-serit') && g.querySelector('.syv-anl')) { clearInterval(t); kur(g); } }, 300);
  window.__syvGeriBildirim = { ref: ref };
})();
