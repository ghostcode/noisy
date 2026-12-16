/**
 * 桌面端（Tauri）专用：把窗口标题设为带版本号的名称，与页头版本徽章一致。
 * 非 Tauri 环境（网页版 / 扩展）直接返回，不做任何事。
 */
export function syncDesktopWindowTitle() {
  if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return
  void import('@tauri-apps/api/window')
    .then(({ getCurrentWindow }) => getCurrentWindow().setTitle(`Noisy v${__APP_VERSION__} - 白噪音混音室`))
    .catch(() => {})
}
