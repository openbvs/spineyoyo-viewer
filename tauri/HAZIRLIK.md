# Tauri (masaüstü) hazırlığı — 21 Ara 2026

**Durum (22 Ara 2026, A2): Mac (Apple Silicon) İMZASIZ derlendi ve kendi kendine denendi.** Rust 1.x (rustup, kullanıcı alanı) + tauri-cli 2.13.1.
- Proje: `tauri/src-tauri` (frontendDist `../../app/yayin`). Derleme: `node scripts/hazirla.mjs && node scripts/next-hazirla.mjs && node scripts/yayin-hazirla.mjs && cd tauri/src-tauri && cargo tauri build --bundles app,dmg` → `.app` 15 MB, `.dmg` 12 MB, imza `adhoc` (Apple imzası yok).
- Kendi kendine deneme: `SYV_OTODENE=<demo-veri/BT/20240110> "…/SpineYOYO Viewer.app/Contents/MacOS/spineyoyo-viewer"` → `marka/masa-otodene.js` (main.rs enjekte eder): klasör aç (plugin-fs) → BT 80 kesit → Uzunluk → CSV (plugin-fs ile diske) → hacim yükleme; sonucu `SYV_RAPOR` satırı olarak yazar, pencere kapanır.
- Ölçüm 22 Ara: crossOriginIsolated **true**, WebGL2 var, SharedArrayBuffer **yok** (WKWebView) → Cornerstone hacmi düz ArrayBuffer ile yükledi (256×256×80, hata 0). 3B görüntünün kendisi gözle denenmedi.
- Sentetik fare olayı WKWebView'de ölçüm çizgisi bırakmadı; ölçüm API ile eklenip CSV yolu denendi. Gerçek fareyle çizim elle denenecek.
- Windows: `.github/workflows/masaustu.yml` (macos-latest + windows-latest, imzasız, Release TASLAĞI).

## Hazır olan
- Viewer'ın kendi kodu dosyaya yalnız `marka/dosya.js` (dosya katmanı) üzerinden erişir: `dosyaAc`, `yukle`, `kaydet`, `oku`, `liste`.
- Katman `window.__TAURI__` varsa Tauri bağlayıcısına geçer (plugin-dialog `open`/`save`, plugin-fs `stat`/`readDir`/`readFile`/`writeFile`). Bu bağlayıcı yazıldı ama ÇALIŞTIRILMADI.
- Arayüz statik dosyalardan ibaret (`app/web`, `node scripts/hazirla.mjs` üretir); Tauri bunu `frontendDist` olarak paketler, ayrı sunucu gerekmez.

## Kurulumda yapılacak (Rust gelince)
1. `cargo install tauri-cli` (v2) · `cargo tauri init` → `frontendDist: ../app/web`, `app.withGlobalTauri: true`.
2. Eklentiler: `tauri-plugin-dialog`, `tauri-plugin-fs`; izinler: `dialog:default`, `fs:allow-read-file`, `fs:allow-write-file`, `fs:allow-read-dir`, `fs:allow-stat` (yalnız kullanıcının seçtiği yollar).
3. **Zorunlu başlıklar:** Cornerstone3D SharedArrayBuffer kullanır → `Cross-Origin-Opener-Policy: same-origin` ve `Cross-Origin-Embedder-Policy: require-corp` (Tauri v2 `app.security.headers`). Bunlar olmazsa 3B/MPR çalışmaz.
4. Service worker masaüstünde gereksiz: `marka/sw-kayit.js` Tauri'de kayıt yapmamalı (ortam kontrolü eklenecek).
5. Ölçüm: `tools/dosya-dene.mjs` adımları masaüstü penceresinde elle tekrarlanır (aç → BT → ölç → CSV kaydet).

## Bilinmeyen (denenmedi)
- macOS WKWebView ve Windows WebView2'de WebGL2 + SharedArrayBuffer performansı.
- Büyük klasörde (binlerce DICOM) `readFile` ile belleğe almanın süresi; gerekirse akış (stream) okuma.
