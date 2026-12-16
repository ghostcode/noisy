use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // 窗口标题带版本号（来自 Cargo.toml），与应用内版本徽章保持一致
            let title = format!("Noisy v{} - 白噪音混音室", env!("CARGO_PKG_VERSION"));
            for window in app.webview_windows().values() {
                let _ = window.set_title(&title);
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running noisy application");
}
