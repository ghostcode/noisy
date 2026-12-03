import { createRoot } from 'react-dom/client'
import { PopupApp } from './components/PopupApp'
import { initSoundStore } from './store/useSoundStore'
import './styles.css'

void initSoundStore().then(() => {
  createRoot(document.getElementById('root')!).render(<PopupApp />)
})
