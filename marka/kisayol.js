/* P ve Shift kısayolları (CD-318/009, Hocam onayı D12191).
   P            → etkin görüntüde oynat / durdur (OHIF cineService; __syvCine yaması hazirla.mjs'te)
   Shift basılı → sol üstte hasta bilgisi; bırakınca kaybolur. Varsayılan gizli: ekran görüntüsünde ve videoda ad çıkmaz.
   Telefon/tablet (dokunmalı) → aynı iki iş görüntünün sol altındaki iki düğmeyle. */
(function () {
  var EN = window.__syvDil === 'en';
  var M = EN ? { oynat: 'Play / pause', p: 'play / pause', shift: 'hold: patient info', hasta: 'Patient info', yok: 'No image', dogum: 'Born', kimlik: 'ID', tek: 'Single image: nothing to play' }
             : { oynat: 'Oynat / durdur', p: 'oynat / durdur', shift: 'basılı tut: hasta bilgisi', hasta: 'Hasta bilgisi', yok: 'Görüntü yok', dogum: 'Doğum', kimlik: 'ID', tek: 'Tek görüntü: oynatılacak kesit yok' };
  var dokunmali = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  function viewerde() { return location.pathname.indexOf('/viewer') === 0; }
  function yaziAlani(e) { var t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function etkinVp() {
    var C = window.__syvCine, cs = window.cornerstone; if (!C || !cs || !viewerde()) return null;
    try {
      var id = C.vg.getActiveViewportId ? C.vg.getActiveViewportId() : C.vg.getState().activeViewportId;
      var re = cs.getRenderingEngines && cs.getRenderingEngines()[0]; var vp = re && id && re.getViewport(id);
      return vp ? { id: id, vp: vp } : null;
    } catch (x) { return null; }
  }
  var durum;
  function bildir(m) { if (!durum) return; durum.textContent = m; durum.hidden = false; clearTimeout(durum._t); durum._t = setTimeout(function () { durum.hidden = true; }, 1800); }
  function oynat() {
    var C = window.__syvCine, e = etkinVp(); if (!C || !e) return;
    var ids = e.vp.getImageIds ? e.vp.getImageIds() : []; if (ids.length < 2) { bildir(M.tek); return; }
    var st; try { st = C.cs.getState(); } catch (x) { return; } if (!st.isCineEnabled) C.cs.setIsCineEnabled(true);
    var simdi = st.cines && st.cines[e.id]; var cal = !(simdi && simdi.isPlaying);
    C.cs.setCine({ id: e.id, isPlaying: cal, frameRate: (simdi && simdi.frameRate) || 24 });
    bildir((cal ? '▶ ' : '⏸ ') + M.oynat);
  }
  // Hasta bilgisi kutusu
  var kutu;
  function ad(v) { if (!v) return ''; if (typeof v === 'object') v = v.Alphabetic || v[0] && v[0].Alphabetic || ''; return String(v).replace(/\^+/g, ', ').replace(/,\s*$/, ''); }
  function tarih(v) { v = String(v || ''); return /^\d{8}$/.test(v) ? v.slice(6, 8) + '.' + v.slice(4, 6) + '.' + v.slice(0, 4) : v; }
  function goster(ac) {
    if (!kutu) return;
    if (!ac) { kutu.hidden = true; kutu.textContent = ''; return; }
    var e = etkinVp(), md = window.cornerstone && window.cornerstone.metaData; var im = e && e.vp.getCurrentImageId && e.vp.getCurrentImageId();
    if (!im || !md) { kutu.textContent = M.yok; kutu.hidden = false; return; }
    var p = md.get('patientModule', im) || {}, s = md.get('generalStudyModule', im) || {}, r = md.get('generalSeriesModule', im) || {};
    kutu.innerHTML = '';
    var b = document.createElement('b'); b.textContent = ad(p.patientName) || '—'; kutu.appendChild(b);
    var satir = function (t) { if (!t) return; var d = document.createElement('span'); d.textContent = t; kutu.appendChild(d); };
    satir([p.patientBirthDate ? M.dogum + ': ' + tarih(p.patientBirthDate) : '', p.patientId ? M.kimlik + ' ' + p.patientId : ''].filter(Boolean).join(' · '));
    satir([tarih(s.studyDate), r.modality, s.studyDescription || r.seriesDescription].filter(Boolean).join(' · '));
    // kutuyu etkin görüntünün sol üstüne koy
    var el = e.vp.element, k = el && el.getBoundingClientRect();
    if (k) { kutu.style.left = (k.left + 12) + 'px'; kutu.style.top = (k.top + 44) + 'px'; }
    kutu.hidden = false;
  }
  var shiftBasili = false;
  document.addEventListener('keydown', function (e) {
    if (!viewerde() || yaziAlani(e)) return;
    if (e.key === 'Shift' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { shiftBasili = true; goster(true); return; }
    if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); oynat(); }
  }, true);
  document.addEventListener('keyup', function (e) { if (e.key === 'Shift' && shiftBasili) { shiftBasili = false; goster(false); } }, true);
  window.addEventListener('blur', function () { if (shiftBasili) { shiftBasili = false; goster(false); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) goster(false); });
  // İpucu şeridi + dokunmalı düğmeler
  var serit, ipucuSay = 0;
  function kur() {
    kutu = document.createElement('div'); kutu.id = 'syv-hasta-kutu'; kutu.hidden = true; kutu.setAttribute('role', 'status'); document.body.appendChild(kutu);
    durum = document.createElement('div'); durum.id = 'syv-kisa-durum'; durum.hidden = true; durum.setAttribute('aria-live', 'polite'); document.body.appendChild(durum);
    serit = document.createElement('div'); serit.id = 'syv-kisayol'; serit.hidden = true;
    if (dokunmali) {
      serit.innerHTML = '<button type="button" data-is="oynat"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l11-7z"/></svg>' + M.oynat + '</button>' +
        '<button type="button" data-is="hasta" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' + M.hasta + '</button>';
      serit.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.is === 'oynat') oynat();
        else { var ac = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(ac)); goster(ac); }
      });
    } else {
      serit.innerHTML = '<span><kbd>P</kbd>' + M.p + '</span><span><kbd>Shift</kbd>' + M.shift + '</span>';
      serit.setAttribute('aria-hidden', 'true');
    }
    document.body.appendChild(serit);
  }
  var oncekiViewer = false;
  function guncelle() {
    if (!document.body) return; if (!serit) kur();
    var v = viewerde();
    if (v && !oncekiViewer) { // görüntüleyiciye girildi: klavyede ipucu ilk 2 açılışta 8 sn
      try { ipucuSay = +localStorage.getItem('syv-ipucu-say') || 0; localStorage.setItem('syv-ipucu-say', ipucuSay + 1); } catch (x) {}
      if (!dokunmali) { serit.dataset.goster = ipucuSay < 2 ? '1' : ''; clearTimeout(serit._t); serit._t = setTimeout(function () { serit.dataset.goster = ''; }, 8000); }
    }
    if (!v && oncekiViewer) { goster(false); var hb = serit.querySelector('[data-is=hasta]'); if (hb) hb.setAttribute('aria-pressed', 'false'); }
    oncekiViewer = v; serit.hidden = !v;
    // oynat düğmesinin ipucu
    var cine = document.querySelector('[data-cy="Cine-btn"]');
    if (cine && !cine.dataset.syvP) { cine.dataset.syvP = '1'; cine.setAttribute('title', M.oynat + ' (P)'); cine.setAttribute('aria-keyshortcuts', 'P'); }
    var e = etkinVp(); // ipucu şeridini etkin görüntünün sol altına koy
    if (e && e.vp.element) { var k = e.vp.element.getBoundingClientRect(); serit.style.left = (k.left + 12) + 'px'; serit.style.top = (k.bottom - 48 - (dokunmali ? 8 : 0)) + 'px'; }
  }
  setInterval(guncelle, 400);
  window.__syvKisayol = { oynat: oynat, hasta: goster };
})();
