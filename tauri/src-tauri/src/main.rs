// SpineYOYO Viewer · masaüstü kabuğu (Tauri v2). Arayüz app/yayin'den paketlenir, sunucu yok.
// SYV_OTODENE=<demo klasörü> ile açılırsa marka/masa-otodene.js akışı çalışır (aç → BT → ölç → CSV), sonucu yazar ve kapanır.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri_plugin_fs::FsExt;

#[tauri::command]
fn syv_rapor(app: tauri::AppHandle, metin: String) {
    println!("SYV_RAPOR {}", metin);
    if let Ok(yol) = std::env::var("SYV_OTODENE_CIKTI") { let _ = std::fs::write(yol, &metin); }
    app.exit(0);
}

fn main() {
    // otodene: betik her sayfa yüklemesi bitince enjekte edilir (betik kendini bir kez çalıştırır)
    let betik: Option<String> = std::env::var("SYV_OTODENE").ok().map(|dizin| {
        let cikti = std::env::temp_dir().join("syv-otodene");
        let _ = std::fs::create_dir_all(&cikti);
        let ayar = serde_json::json!({ "dizin": dizin, "cikti": cikti.to_string_lossy() });
        format!("window.__syvOtoDene = {};\n{}", ayar, include_str!("../../../marka/masa-otodene.js"))
    });
    let betik_yukle = betik.clone();
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![syv_rapor])
        .on_page_load(move |webview, yuk| {
            if let (Some(b), tauri::webview::PageLoadEvent::Finished) = (betik_yukle.as_ref(), yuk.event()) {
                println!("SYV sayfa yüklendi: {}", yuk.url());
                let _ = webview.eval(b);
            }
        })
        .setup(move |app| {
            if let Ok(dizin) = std::env::var("SYV_OTODENE") {
                let kapsam = app.fs_scope();
                let _ = kapsam.allow_directory(&dizin, true);
                let _ = kapsam.allow_directory(std::env::temp_dir().join("syv-otodene"), true);
                let h = app.handle().clone();
                std::thread::spawn(move || { std::thread::sleep(std::time::Duration::from_secs(150)); println!("SYV_RAPOR {{\"zaman_asimi\":true}}"); h.exit(3); });
            }
            let _ = betik;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("SpineYOYO Viewer açılamadı");
}
