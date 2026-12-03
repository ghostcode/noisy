import { createRoot } from 'react-dom/client'
import { OptionsApp } from './components/OptionsApp'
import { initSoundStore } from './store/useSoundStore'
import './styles.css'

// 纯浏览器预览入口：不请求扩展 API，仅用于查看完整版界面。
void initSoundStore().then(() => {
  createRoot(document.getElementById('root')!).render(<OptionsApp />)
})
