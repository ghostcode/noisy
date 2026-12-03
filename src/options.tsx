import { createRoot } from 'react-dom/client'
import { OptionsApp } from './components/OptionsApp'
import { initSoundStore } from './store/useSoundStore'
import './styles.css'

void initSoundStore().then(() => {
  createRoot(document.getElementById('root')!).render(<OptionsApp />)
})
