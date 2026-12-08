import { createRoot } from 'react-dom/client'
import { OptionsApp } from './components/OptionsApp'
import { initSoundStore } from './store/useSoundStore'
import './styles.css'

// 网页版入口：不依赖扩展 API；音频由 audioBridge 在主线程驱动
void initSoundStore().then(() => {
  createRoot(document.getElementById('root')!).render(<OptionsApp />)
})
