// SpineYOYO Viewer — derleme hazırlığı (bağımlılık yok).
// app/dist (OHIF 3.14.0, dokunulmaz) → app/web (marka + Türkçe + yamalar). serve.mjs app/web'i sunar.
// Kullanım: node scripts/hazirla.mjs
// Her yama "kaç kez bulunmalı" sayısıyla yazılır; OHIF sürümü değişip metin tutmazsa betik DURUR, sessiz geçmez.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'app', 'dist'), web = path.join(root, 'app', 'web'), marka = path.join(root, 'marka');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('app/dist yok: önce vendor/ohif-app-3.14.0.tgz açılmalı (README-BVS.md)'); process.exit(1); }

// Kullanılmayan büyük parçalar pakete ALINMAZ (dist'te durur, silinmez): ort/ = yapay zekâ segmentasyon motoru (136 MB),
// dicom-microscopy-viewer/ = patoloji mikroskobu (23 MB), .map = geliştirici haritaları, OHIF'in kendi service worker'ları.
const PAKET_DISI = /^(ort|dicom-microscopy-viewer)(\/|$)|\.map$|^(sw\.js|init-service-worker\.js)$/;
fs.cpSync(dist, web, { recursive: true, force: true, filter: k => !PAKET_DISI.test(path.relative(dist, k).split(path.sep).join('/')) });
for (const k of ['ort', 'dicom-microscopy-viewer']) if (fs.existsSync(path.join(web, k))) { console.error(`app/web/${k} eski derlemeden kalmış: app/web'i ARŞİV'e taşıyıp yeniden çalıştırın`); process.exit(1); }
fs.cpSync(marka, path.join(web, 'marka'), { recursive: true, force: true });

const hata = [];
function yamala(dosyaDeseni, yamalar) {
  const dosyalar = fs.readdirSync(web).filter(f => dosyaDeseni.test(f));
  const icerik = Object.fromEntries(dosyalar.map(f => [f, fs.readFileSync(path.join(web, f), 'utf8')]));
  for (const [bul, koy, beklenen] of yamalar) {
    let say = 0;
    for (const f of dosyalar) { const parca = icerik[f].split(bul); say += parca.length - 1; icerik[f] = parca.join(koy); }
    if (say !== beklenen) hata.push(`yama tutmadı (${say}/${beklenen}): ${bul.slice(0, 70).replace(/\n/g, '⏎')}`);
  }
  for (const f of dosyalar) fs.writeFileSync(path.join(web, f), icerik[f]);
}

// 0 · shepherd.js 15.3.0 (AGPL-3.0) çıkarılır: OHIF'in ilk kullanım turu, ölçümle ilgisi yok. MIT dağıtımla uyumsuz.
//     Modül 70464 boş Tour sınıfı veren bir taslakla, CSS bloğu hiçbir şeyle değişir. (Hocam "Evet, çıkarsın", 21 Ara 2026, D12265)
function aralikDegistir(desen, bas, son, koy, ad) {
  const dosyalar = fs.readdirSync(web).filter(f => desen.test(f));
  let say = 0;
  for (const f of dosyalar) {
    const yol = path.join(web, f); const s = fs.readFileSync(yol, 'utf8');
    const a = s.indexOf(bas); if (a < 0) continue; const b = s.indexOf(son, a + bas.length); if (b < 0) continue;
    fs.writeFileSync(yol, s.slice(0, a) + koy + s.slice(b)); say++;
  }
  if (say !== 1) hata.push(`${ad} tutmadı (${say}/1)`);
}
aralikDegistir(/\.bundle\.[0-9a-f]+\.js$/, '\n70464(__unused_rspack___webpack_module__, __webpack_exports__, __webpack_require__) {\n"use strict";\n/*! shepherd.js', '\n91582(',
  '\n70464(__unused_rspack___webpack_module__, __webpack_exports__, __webpack_require__) {\n"use strict";\n/* SpineYOYO: tur kütüphanesi çıkarıldı (lisans) */\nclass SyvTur { constructor(){ this.steps=[]; } addStep(){ return this; } addSteps(){ return this; } on(){ return this; } off(){ return this; } once(){ return this; } start(){} show(){} next(){} back(){} complete(){} cancel(){} hide(){} isActive(){ return false; } getCurrentStep(){ return null; } }\nconst pe = { Tour: SyvTur, activeTour: null, on(){}, off(){} };\n__webpack_require__.d(__webpack_exports__, {\n  A: () => (pe)\n});\n\n},', 'shepherd modülü');
aralikDegistir(/^app\.bundle\.css$/, '\n.shepherd-button {', '\n.theme-orchid {', '\n', 'shepherd CSS');

// 1 · Koda gömülü İngilizce metinler → __syvT(...) (marka/syv.js çevirir; EN seçiliyse aynen döner)
const T = s => `__syvT(${JSON.stringify(s)})`;
yamala(/\.js$/, [
  ['"Drag and drop your DICOM files & folders here ",', T('Drag and drop your DICOM files & folders here ') + ',', 1],
  ['"to load them locally."', T('to load them locally.'), 1],
  ['"Note: Your data remains locally within your browser",', T('Note: Your data remains locally within your browser') + ',', 1],
  ['" and is never uploaded to any server."', T(' and is never uploaded to any server.'), 1],
  ['getLoadButton(onDrop, "Load files", false)', `getLoadButton(onDrop, ${T('Load files')}, false)`, 1],
  ['getLoadButton(onDrop, "Load folders", true)', `getLoadButton(onDrop, ${T('Load folders')}, true)`, 1],
  ['title: "Study List",', `title: ${T('Study List')},`, 1],
  ['children: "Return to Study List"', `children: ${T('Return to Study List')}`, 1],
  ['patientName ?? "Select a study"', `patientName ?? ${T('Select a study')}`, 1],
  ['children: "Launch workflow"', `children: ${T('Launch workflow')}`, 1],
  // Tetkik listesi sütunları ve düğmeleri
  ...['Patient','MRN','Study Date','Modalities','Description','Accession','Instances'].map(x => [`label: '${x}',`, `label: ${T(x)},`, 1]),
  ['children: "Reset"', `children: ${T('Reset')}`, 2],
  ['"View" : t1', `${T('View')} : t1`, 1],
  ['`${start}-${end} of ${total}`', '`${start}-${end}${__syvT(" of ")}${total}`', 1],
  // Açılış ekranı: OHIF logosu yerine bizim logo; "görüntüler tarayıcıda kalır" notu büyük
  ['(0,jsx_runtime.jsx)(ui_next_src.Icons.OHIFLogoColorDarkBackground, {\n                                    className: "h-18"',
   '(0,jsx_runtime.jsx)("img", {\n                                    src: "/marka/logo-yatay.svg", alt: "SpineYOYO Viewer", style: { height: 48 }, className: "mx-auto"', 1],
  ['className: "text-muted-foreground text-base",\n                                            children: [\n                                                __syvT("Note',
   'className: "text-lg font-semibold",\n                                            style: { color: "#7FD4C8" },\n                                            children: [\n                                                __syvT("Note', 1],
]);

// 1b · (Aynı commandName iki kez yazılırsa OHIF sonuncuyu tutar; commandOptions farklı olunca ikisi de bağlanır.)
// Ölçüm silme: measurementService'i görünür Sil düğmesine aç; Delete tuşu ve Mac ⌘Z/⌘⇧Z da çalışsın (D12173)
yamala(/\.js$/, [
  ['deleteActiveAnnotation: ()=>{\n            const activeAnnotationsUID', 'deleteActiveAnnotation: (window.__syvMS = measurementService, ()=>{\n            const activeAnnotationsUID', 1],
  ['                measurementService.remove(activeAnnotationUID);\n            });\n        },\n        setDisplaySetsForViewports', '                measurementService.remove(activeAnnotationUID);\n            });\n        }),\n        setDisplaySetsForViewports', 1],
  ["label: 'Delete Annotation',\n        keys: [\n            'backspace'\n        ]\n    },", "label: 'Delete Annotation',\n        keys: [\n            'backspace'\n        ]\n    },\n    { commandName: 'deleteActiveAnnotation', commandOptions: { syv: 'del' }, label: 'Delete Annotation (Del)', keys: [ 'del' ] },\n    { commandName: 'undo', commandOptions: { syv: 'mac' }, label: 'Undo (Mac)', keys: [ 'command+z' ], isEditable: true },\n    { commandName: 'redo', commandOptions: { syv: 'mac' }, label: 'Redo (Mac)', keys: [ 'command+shift+z' ], isEditable: true },", 1],
  ['        toggleCine: ()=>{\n            const { viewports } = viewportGridService.getState();', '        toggleCine: (window.__syvCine = { cs: cineService, vg: viewportGridService }, ()=>{\n            const { viewports } = viewportGridService.getState();', 1],
  ['                }));\n        },\n        setViewportWindowLevel (', '                }));\n        }),\n        setViewportWindowLevel (', 1],
  ["label: i18next[\"default\"].t('Buttons:Cine'),\n            tooltip: i18next[\"default\"].t('Buttons:Cine'),", "label: i18next[\"default\"].t('Buttons:Cine') + ' (P)',\n            tooltip: i18next[\"default\"].t('Buttons:Cine') + ' (P)',", 3],
]);

// 2 · i18next modülünün kimliğini bul, Türkçe çeviriyi gömülü olarak ekle
const app = fs.readdirSync(web).find(f => /^app\.bundle\.[0-9a-f]+\.js$/.test(f));
const appSrc = fs.readFileSync(path.join(web, app), 'utf8');
const m = appSrc.match(/\n(\d+)\(__unused_rspack_module, __webpack_exports__, __webpack_require__\) \{\n"use strict";\n\/\/ ESM COMPAT FLAG\n__webpack_require__\.r\(__webpack_exports__\);\n\n\/\/ EXPORTS\n__webpack_require__\.d\(__webpack_exports__, \{\n  "default": \(\) => \(\/\* binding \*\/ src\)\n\}\);\n\n\/\/ EXTERNAL MODULE: \.\.\/\.\.\/node_modules\/i18next\//);
if (!m) hata.push('i18next modül kimliği bulunamadı');
const tr = fs.readFileSync(path.join(marka, 'tr-TR.json'), 'utf8');
fs.writeFileSync(path.join(web, 'marka', 'syv-sonra.js'),
`/* SpineYOYO Viewer — Türkçe çeviriyi OHIF'in i18next'ine ekler (hazirla.mjs üretir, elle düzenleme). */
(globalThis["rspackChunk_ohif_app"] ||= []).push([["syv-tr"], {}, function (req) {
  try {
    var i18n = req(${m ? m[1] : 'null'})["default"];
    i18n.initializing.then(function () {
      i18n.addLocales(${tr.trim()});
      if (window.__syvDil === 'tr' && i18n.language !== 'tr-TR') i18n.changeLanguage('tr-TR');
    });
  } catch (e) { console.warn('syv-tr', e); }
}]);
`);

// 1b · Dosya katmanı için kanca: OHIF açılış ekranının yükleyicisi window.__syvOhifYukle olarak dışarı açılır (marka/dosya.js kullanır)
yamala(/^app\.bundle\.[0-9a-f]+\.js$/, [
  ['            onDrop(acceptedFiles_0);\n        };\n        $[8] = onDrop;\n        $[9] = t6;\n    } else {\n        t6 = $[9];\n    }\n',
   '            onDrop(acceptedFiles_0);\n        };\n        $[8] = onDrop;\n        $[9] = t6;\n    } else {\n        t6 = $[9];\n    }\n    window.__syvOhifYukle = t6;\n', 1],
  // her yükleme yolu (sürükle-bırak, Dosya seç, Klasör seç, CD) DICOM ayıklamasından geçer (marka/cd.js)
  ['const studies = await filesToStudies(acceptedFiles, dataSource);',
   'const studies = await filesToStudies(window.__syvDicomAyikla ? await window.__syvDicomAyikla(acceptedFiles) : acceptedFiles, dataSource);', 1],
  // açılış ekranına üçüncü düğme: CD'den aç
  ['getLoadButton(onDrop, __syvT("Load folders"), true)\n',
   'getLoadButton(onDrop, __syvT("Load folders"), true),\n                                    /*#__PURE__*/ (0,jsx_runtime.jsx)(ui_next_src.Button, { variant: "default", className: "w-28", id: "syv-cd-dugme", onClick: ()=>window.__syvCdAc && window.__syvCdAc(), children: __syvT("Open CD") })\n', 1],
]);

// 1c · ADRESLER (Hocam kararı 21 Ara 2026: İngilizce, dünyadaki görüntüleyicilerin adları)
//   /         ana giriş: Dosya seç · Klasör seç · Zip · CD'den aç (OHIF'te /local idi)
//   /studies  tetkik listesi (OHIF'te / idi)
//   /viewer/… görüntüleyici (OHIF'in kendi adı, değişmedi)
// Listeye dönen her yer /studies'e çevrildi; eski /local adresini marka/dosya.js ana girişe yönlendirir.
yamala(/^app\.bundle\.[0-9a-f]+\.js$/, [
  ["const WorkListRoute = {\n        path: '/',", "const WorkListRoute = {\n        path: '/studies',", 1],
  ["path: `/local`,\n        children: Local_Local.bind(null, {\n            modePath: ''\n        })",
   "path: `/`,\n        children: Local_Local.bind(null, {\n            modePath: 'studies'\n        })", 1],
  ['onClick: ()=>navigate("/"),', 'onClick: ()=>navigate("/studies"),', 1],
  ['const route = `${mode.routeName}${dataPath || ""}?${query.toString()}`;', 'const route = `/${mode.routeName}${dataPath || ""}?${query.toString()}`;', 1],
  // tek tetkik yüklendiyse doğrudan görüntüleyici; "+ Film ekle" ile eklenen film listeye döner (window.__syvEkle)
  ['let targetModePath = modePath;', "let targetModePath = modePath;\n            if (modePath === 'studies' && window.__syvEkle) { window.__syvEkle = false; return; } // listeyi marka/dosya.js yeniler\n            if (modePath === 'studies' && studies.length === 1) targetModePath = 'viewer/dicomlocal';", 1],
]);
yamala(/^347\.bundle\.[0-9a-f]+\.js$/, [ // tetkik listesi süzgeçleri adrese yazılırken
  // listeden görüntüleyiciye bağlantı göreliydi (/studies/viewer olurdu) → kökten
  ["to: `${mode.routeName}${dataPath || ''}?${query.toString()}`,", "to: `/${mode.routeName}${dataPath || ''}?${query.toString()}`,", 1],
  ["        navigate({\n            pathname: '/',\n            search: search ? `?${search}` : undefined", "        navigate({\n            pathname: '/studies',\n            search: search ? `?${search}` : undefined", 1],
]);
yamala(/^924\.bundle\.[0-9a-f]+\.js$/, [
  // indirilen görüntüye basılan uyarı ve üst satırdaki hasta düğmesi (Hocam, 21 Ara 2026)
  ["value: 'Not For Diagnostic Use'", "value: __syvT('Not For Diagnostic Use')", 1],
  ['children: isMixedPatients ? "Multiple Patients" : "Patient"', 'children: isMixedPatients ? __syvT("Multiple Patients") : __syvT("Patient")', 1], // görüntüleyiciden listeye dönüş + veri kaynağı seçici
  ['            navigate({\n                pathname: "/",\n                search: decodeURIComponent(searchQuery.toString())', '            navigate({\n                pathname: "/studies",\n                search: decodeURIComponent(searchQuery.toString())', 1],
  ['                                navigate({\n                                    pathname: "/",\n                                    search: `datasources=${ds.sourceName}`', '                                navigate({\n                                    pathname: "/studies",\n                                    search: `datasources=${ds.sourceName}`', 1],
]);

// 2b · Dışa aktar menüsünün kullandığı modüller (dcmjs, DICOM görüntü yükleyici): kimlikleri kaynaktan bul
function modulKimligi(isaret) {
  for (const f of fs.readdirSync(web).filter(f => /\.bundle\.[0-9a-f]+\.js$/.test(f))) {
    const src = fs.readFileSync(path.join(web, f), 'utf8'); const i = src.indexOf(isaret); if (i < 0) continue;
    const once = src.slice(0, i).match(/\n(\d+)\((?:__unused_rspack_[A-Za-z_]*module__|__unused_rspack_module|module), __webpack_exports__, __webpack_require__\) \{/g);
    if (once) return once[once.length - 1].match(/\d+/)[0];
  }
  return null;
}
const modul = { dcmjs: modulKimligi('dcmjs_shared_BtK4IMm6_DICOMWEB'), yukleyici: modulKimligi('imageLoader/wadouri/fileManager.js') };
if (!modul.dcmjs || !modul.yukleyici) hata.push('dışa aktar modülleri bulunamadı: ' + JSON.stringify(modul));
fs.writeFileSync(path.join(web, 'marka', 'syv-modul.js'), '/* hazirla.mjs üretir */ window.__syvModul = ' + JSON.stringify(modul) + ';\n');

// 3 · index.html: ad, sekme başlığı, simge, dil, betikler, alt şerit
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const etiket = fs.readFileSync(path.join(marka, 'etiket.html'), 'utf8');
const ih = [
  ['<html lang="en">', '<html lang="tr">', 1],
  ['<title>OHIF Viewer</title>', '<title>SpineYOYO Viewer</title>', 1],
  ['content="OHIF Viewer"', 'content="SpineYOYO Viewer"', 1],
  ['content="@ohif/app"', 'content="SpineYOYO Viewer"', 1],
  ['content="#000000"', 'content="#0E1216"', 1],
  ['href="/assets/favicon.ico"', 'href="/marka/simge.svg" type="image/svg+xml"', 1],
  ['href="/manifest.json"', 'href="/marka/manifest.webmanifest"', 1],
  ['content="/assets/mstile-144x144.png"', 'content="/marka/simgeler/simge-192.png"', 1],
  ['content="#fff"', 'content="#0E1216"', 1],
  ['src="/init-service-worker.js"', 'src="/marka/sw-kayit.js"', 1],
  ['type="module"\n      src="/marka/sw-kayit.js"', 'src="/marka/sw-kayit.js"', 1],
  ['<script type="text/javascript">\n      console.time', '<script src="/marka/syv.js"></script>\n    <script type="text/javascript">\n      console.time', 1],
  ['<link href="/app.bundle.css" rel="stylesheet"></head>', '<script defer src="/marka/syv-sonra.js"></script><script defer src="/marka/syv-modul.js"></script><script defer src="/marka/dosya.js"></script><script defer src="/marka/giris.js"></script><script defer src="/marka/koruma.js"></script><script defer src="/marka/kisayol.js"></script><script defer src="/marka/anlatim.js"></script><script defer src="/marka/geri-bildirim.js"></script><script defer src="/marka/cd.js"></script><script defer src="/marka/disa-aktar.js"></script><script defer src="/marka/olcum-sil.js"></script><link href="/app.bundle.css" rel="stylesheet"><link href="/marka/tema.css" rel="stylesheet"></head>', 1],
  ['</body>', etiket + '</body>', 1],
];
for (const [bul, koy, b] of ih) { const n = html.split(bul).length - 1; if (n !== b) hata.push(`index.html yama tutmadı (${n}/${b}): ${bul.slice(0, 50)}`); html = html.split(bul).join(koy); }
// OHIF PNG simge bağlantıları → kaldır, yerine bizimkiler
html = html.replace(/\s*<link\s+rel="(?:icon|apple-touch-icon(?:-precomposed)?)"\s+(?:type="image\/png"\s+)?sizes="[^"]*"[^>]*\/>/g, '');
html = html.replace(/\s*<link\s+rel="apple-touch-startup-image"[^>]*\/>/g, '');
html = html.replace('<link\n      rel="shortcut icon"', '<link rel="icon" type="image/png" sizes="32x32" href="/marka/simgeler/favicon-32.png" />\n    <link rel="apple-touch-icon" sizes="180x180" href="/marka/simgeler/apple-touch-180.png" />\n    <link\n      rel="shortcut icon"');
html = html.replace(/\s*<link\s+rel="yandex-tableau-widget"[^>]*\/>/g, '').replace(/\s*<meta\s+name="msapplication-config"[^>]*\/>/g, '');
if (/assets\/(android|apple|favicon|mstile|yandex|browserconfig)/.test(html)) hata.push('index.html içinde OHIF simgesi kaldı');
fs.writeFileSync(path.join(web, 'index.html'), html);

// 4 · Service worker: önbellek listesi (ort/ yapay zekâ motoru, mikroskop, .map, OHIF simgeleri HARİÇ)
const disla = /^(ort|dicom-microscopy-viewer|assets)\//;
const liste = [];
(function gez(d, on) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const g = on + e.name;
  if (e.isDirectory()) { if (!disla.test(g + '/')) gez(path.join(d, e.name), g + '/'); continue; }
  if (disla.test(g) || /\.(map|jsonc|br|gz)$/.test(g) || /^(sw\.js|init-service-worker\.js|manifest\.json|_redirects|syv-sw\.js)$/.test(g)) continue;
  if (/\.html$/.test(g) && g !== 'index.html') continue;
  if (!/\.(js|css|wasm|html|json|webmanifest|woff2|svg|png)$/.test(g)) continue;
  liste.push('/' + g); } })(web, '');
{ const i = liste.indexOf('/index.html'); if (i >= 0) liste[i] = '/'; } // sayfa '/' adıyla saklanır (Cloudflare /index.html'i / adresine yönlendirir)
if (!liste.includes('/app-config.js')) liste.push('/app-config.js'); // serve.mjs kendi ayarını verir
const ozet = crypto.createHash('sha256'); let bayt = 0;
for (const u of liste) { if (u === '/app-config.js') continue; const b = fs.readFileSync(path.join(web, u === '/' ? 'index.html' : u)); bayt += b.length; ozet.update(u).update(b); }
const surum = ozet.digest('hex').slice(0, 12);
fs.writeFileSync(path.join(web, 'syv-sw.js'), fs.readFileSync(path.join(marka, 'sw-sablon.js'), 'utf8')
  .replace('__SURUM__', surum).replace('__LISTE__', JSON.stringify(liste)));
console.log(`service worker ${surum} · önbellek ${liste.length} dosya · ${(bayt / 1048576).toFixed(1)} MB`);

// 5 · Önceden sıkıştır (.br + .gz): sunucu tarayıcı destekliyorsa bunları verir
let ham = 0, br = 0, gz = 0; const t0 = Date.now();
(function sik(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
  if (e.isDirectory()) { sik(f); continue; }
  if (!/\.(js|css|wasm|html|json|svg|webmanifest)$/.test(e.name)) continue;
  const b = fs.readFileSync(f); if (b.length < 1024) continue;
  const b1 = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } });
  const g1 = zlib.gzipSync(b, { level: 9 });
  fs.writeFileSync(f + '.br', b1); fs.writeFileSync(f + '.gz', g1); ham += b.length; br += b1.length; gz += g1.length; } })(web);
console.log(`sıkıştırma ${(ham / 1048576).toFixed(1)} MB → br ${(br / 1048576).toFixed(1)} MB · gz ${(gz / 1048576).toFixed(1)} MB (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);

if (hata.length) { console.error('HAZIRLAMA DURDU:\n - ' + hata.join('\n - ')); process.exit(2); }
console.log(`app/web hazır · i18n modülü ${m[1]} · dcmjs ${modul.dcmjs} · yükleyici ${modul.yukleyici} · Türkçe ${Object.values(JSON.parse(tr)['tr-TR']).reduce((a, n) => a + Object.keys(n).length, 0)} metin`);
