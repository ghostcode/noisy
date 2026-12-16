import { createRoot } from 'react-dom/client'
import { OptionsApp } from './components/OptionsApp'
import { syncDesktopWindowTitle } from './lib/desktop'
import { initSoundStore } from './store/useSoundStore'
import './styles.css'

// 桌面端：窗口标题带上版本号（网页 / 扩展环境自动跳过）
syncDesktopWindowTitle()

// 网页版入口：不依赖扩展 API；音频由 audioBridge 在主线程驱动
void initSoundStore().then(() => {
  createRoot(document.getElementById('root')!).render(<OptionsApp />)
})
