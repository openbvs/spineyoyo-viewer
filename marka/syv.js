/* SpineYOYO Viewer — dil seçimi ve gömülü metin çevirisi (OHIF paketinden ÖNCE yüklenir). */
(function () {
  var KEY = 'syv-dil';
  var dil = null;
  try { dil = localStorage.getItem(KEY); } catch (e) {}
  if (dil !== 'tr' && dil !== 'en') dil = 'tr'; // varsayılan Türkçe
  var lng = dil === 'tr' ? 'tr-TR' : 'en-US';
  try { localStorage.setItem(KEY, dil); localStorage.setItem('i18nextLng', lng); } catch (e) {}
  document.cookie = 'i18next=' + lng + ';path=/;SameSite=Lax';
  document.documentElement.lang = dil;
  // OHIF'in koda gömülü (çeviri sistemine bağlı olmayan) metinleri — hazirla.mjs bunları __syvT(...) ile sarar.
  var SOZ = {
    'Drag and drop your DICOM files & folders here ': 'Dosya ya da klasörü buraya bırakın',
    'to load them locally.': 'DICOM dosyası, klasör, zip ya da CD',
    'Note: Your data remains locally within your browser': 'Görüntüler tarayıcınızda kalır.',
    ' and is never uploaded to any server.': 'Hiçbir dosya sunucuya gönderilmez.',
    'Load files': 'Dosya seç',
    'Load folders': 'Klasör seç', 'Open CD': 'CD\u2019den aç',
    'Study List': 'Tetkik listesi',
    'Return to Study List': 'Tetkik listesine dön',
    'Select a study': 'Bir tetkik seçin',
    'Launch workflow': 'Görüntüleme modunu seçin',
    'Patient': 'Hasta', 'MRN': 'Protokol no', 'Study Date': 'Tetkik tarihi', 'Modalities': 'Yöntem',
    'Description': 'Açıklama', 'Accession': 'Erişim no', 'Instances': 'Görüntü', 'Reset': 'Sıfırla',
    'View': 'Görünüm', ' of ': ' / ',
    'Not For Diagnostic Use': 'Tanı için değildir', 'Multiple Patients': 'Birden çok hasta'
  };
  window.__syvDil = dil;
  window.__syvT = function (s) { return dil === 'tr' && Object.prototype.hasOwnProperty.call(SOZ, s) ? SOZ[s] : s; };
  window.__syvDilDegistir = function (yeni) {
    try { localStorage.setItem(KEY, yeni); } catch (e) {}
    location.reload();
  };
})();
