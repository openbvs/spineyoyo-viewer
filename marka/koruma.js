/* Çalışma sayfası koruması (Hocam, seyir D12189): film açıkken sayfa onaysız kapanmaz, ölçümler kaybolmaz.
   1) Tetkik listesi ve görüntüleyici üst çubuğunda "Ana Sayfa" → spineyoyo.com yeni sekmede.
   2) Film yüklüyken sekme kapatma / yenileme / dışarı gitme tarayıcının kendi onay iletisini açar (metin tarayıcınındır).
   3) Film yüklüyken dışarı giden her bağlantı (Hakkında, Yardım, Gizlilik dahil) yeni sekmede açılır; liste ↔ görüntüleyici geçişi onay sormaz. */
(function () {
  var EN = window.__syvDil === 'en';
  var EV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
  function filmVar() {
    if (location.pathname.indexOf('/viewer') === 0) return true;
    try { var D = window.__syvDosya; return !!(D && D.liste && D.liste().length); } catch (e) { return false; }
  }
  window.addEventListener('beforeunload', function (e) {
    if (window.__syvIzinliCikis || !filmVar()) return;
    e.preventDefault(); e.returnValue = ''; return '';
  });
  // Dışarı giden bağlantılar: film varken yeni sekme
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download') || !filmVar()) return;
    if (/^(blob|data|mailto|tel|javascript):/i.test(a.getAttribute('href'))) return; // indirme ve uygulama içi bağlantılar dokunulmaz
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    var icerde = u.origin === location.origin && (u.pathname === '/' || u.pathname === '/studies' || u.pathname.indexOf('/viewer') === 0);
    if (icerde) return;
    e.preventDefault(); e.stopPropagation(); window.open(u.href, '_blank', 'noopener');
  }, true);
  function evKur() {
    var y = location.pathname; if (!(y === '/studies' || y.indexOf('/viewer') === 0)) return;
    if (document.getElementById('syv-ev')) return;
    var sag = Array.prototype.find.call(document.querySelectorAll('div'), function (d) { return /\babsolute\b/.test(d.className) && /\bright-0\b/.test(d.className) && d.getBoundingClientRect().top < 60 && d.getBoundingClientRect().width > 0; });
    if (!sag) return;
    var a = document.createElement('a'); a.id = 'syv-ev'; a.href = 'https://spineyoyo.com/' + (EN ? 'en/' : ''); a.target = '_blank'; a.rel = 'noopener';
    a.title = EN ? 'SpineYOYO home (opens in a new tab)' : 'SpineYOYO ana sayfa (yeni sekmede açılır)';
    a.innerHTML = EV + '<span>' + (EN ? 'Home' : 'Ana Sayfa') + '</span>';
    sag.insertBefore(a, sag.firstChild);
  }
  setInterval(evKur, 500);
})();
