// Ölçüm silme: görünür "Sil" (seçili ölçüm, yoksa son ölçüm) + "Tümünü sil" (onay sorar). Dokunmatikte de çalışır.
// OHIF'in measurementService'i hazirla.mjs yamasıyla window.__syvMS olarak açılır (deleteActiveAnnotation ile aynı yol).
(function () {
  var TR = window.__syvDil !== 'en';
  var M = {
    sil: TR ? 'Sil' : 'Delete', silAc: TR ? 'Seçili ölçümü sil' : 'Delete selected measurement',
    sonAc: TR ? 'Son ölçümü sil' : 'Delete last measurement',
    tumu: TR ? 'Tümünü sil' : 'Delete all', tumuAc: TR ? 'Tüm ölçümleri sil' : 'Delete all measurements',
    onay: function (n) { return TR ? n + ' ölçümün hepsi silinsin mi? Bu işlem geri alınamaz.' : 'Delete all ' + n + ' measurements? This cannot be undone.'; },
    silindi: TR ? 'Ölçüm silindi' : 'Measurement deleted', hepsi: TR ? 'Tüm ölçümler silindi' : 'All measurements deleted'
  };
  var COP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  function ms() { return window.__syvMS; }
  function olcumler() { var s = ms(); try { return s ? s.getMeasurements() : []; } catch (e) { return []; } }
  function secili() { var ct = window.cornerstoneTools; try { return ct ? ct.annotation.selection.getAnnotationsSelected() : []; } catch (e) { return []; } }
  function duyur(t) { var d = document.getElementById('syv-sil-durum'); if (d) { d.textContent = ''; setTimeout(function () { d.textContent = t; }, 30); } }
  function sil() {
    var s = ms(); if (!s) return; var hepsi = olcumler(), uid = secili().filter(function (u) { return hepsi.some(function (m) { return m.uid === u; }); });
    if (!uid.length && hepsi.length) uid = [hepsi[hepsi.length - 1].uid];
    uid.forEach(function (u) { s.remove(u); }); if (uid.length) duyur(M.silindi); guncelle();
  }
  function tumu() {
    var s = ms(), n = olcumler().length; if (!s || !n) return;
    if (!window.confirm(M.onay(n))) return;
    s.clearMeasurements(); duyur(M.hepsi); guncelle();
  }
  var kutu;
  function kur() {
    if (kutu || !document.body) return;
    kutu = document.createElement('div'); kutu.id = 'syv-sil'; kutu.hidden = true;
    kutu.setAttribute('role', 'toolbar'); kutu.setAttribute('aria-label', TR ? 'Ölçüm silme' : 'Delete measurements');
    kutu.innerHTML = '<button type="button" id="syv-olcum-sil">' + COP + '<span>' + M.sil + '</span></button>' +
      '<button type="button" id="syv-olcum-tumu">' + M.tumu + '</button><span id="syv-sil-durum" class="syv-gizli" aria-live="polite"></span>';
    document.body.appendChild(kutu);
    // pointerdown: görüntü seçimi düşmeden önce yakala (dokunmatikte de)
    kutu.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    kutu.querySelector('#syv-olcum-sil').addEventListener('click', function (e) { e.stopPropagation(); sil(); });
    kutu.querySelector('#syv-olcum-tumu').addEventListener('click', function (e) { e.stopPropagation(); tumu(); });
  }
  function guncelle() {
    kur(); if (!kutu) return;
    var n = location.pathname.indexOf('/viewer') === 0 ? olcumler().length : 0;
    kutu.hidden = !n;
    var b = kutu.querySelector('#syv-olcum-sil'), sec = secili().length > 0;
    var ad = sec ? M.silAc : M.sonAc; b.title = ad; b.setAttribute('aria-label', ad);
    kutu.querySelector('#syv-olcum-tumu').title = M.tumuAc; kutu.querySelector('#syv-olcum-tumu').setAttribute('aria-label', M.tumuAc + ' (' + n + ')');
  }
  setInterval(guncelle, 400);
  window.__syvOlcumSil = { sil: sil, tumu: tumu };
})();
