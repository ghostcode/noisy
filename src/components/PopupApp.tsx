import { BrandMark } from './BrandMark'
import { MasterBar } from './MasterBar'
import { PlaylistPanel } from './PlaylistPanel'
import { SoundGrid } from './SoundGrid'
import { ThemeSwitcher } from './ThemeSwitcher'
import { TimerPanel } from './TimerPanel'
import { Visualizer } from './Visualizer'
import { findCombo } from '../data/playlists'
import { useSoundStore } from '../store/useSoundStore'

export function PopupApp() {
  const levels = useSoundStore((state) => state.levels)
  const theme = useSoundStore((state) => state.theme)
  const activeComboId = useSoundStore((state) => state.activeComboId)
  const clearMix = useSoundStore((state) => state.clearMix)
  const current = findCombo(activeComboId)
  const activeCount = Object.keys(levels).length

  return (
    <div data-theme={theme} data-view="popup" className="app-shell flex h-[600px] w-[400px] flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between px-4 pb-2.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <div>
            <h1 className="text-[15px] font-semibold leading-none tracking-tight">noisy</h1>
            <p className="mt-1 text-[10px] text-[var(--muted)]">白噪音混音室</p>
          </div>
        </div>
        <ThemeSwitcher />
      </header>

      <main className="soft-scroll flex-1 space-y-4 overflow-y-auto px-4 pb-4">
        <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">Now playing</p>
              <h2 className="mt-1 truncate text-sm font-semibold">{current?.combo.name ?? (activeCount ? '自由混音' : '等待你的第一段声音')}</h2>
              <p className="mt-0.5 truncate text-[10px] text-[var(--muted)]">
                {current ? `${current.playlist.name} · ${current.combo.description}` : `${activeCount} 层声音 · 随时开始`}
              </p>
            </div>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearMix}
                className="shrink-0 rounded-lg px-2 py-1 text-[10px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              >
                清空
              </button>
            )}
          </div>
          <Visualizer className="mt-2 h-11 w-full" barWidth={3} gap={3} />
        </section>

        <PlaylistPanel variant="compact" />
        <SoundGrid variant="compact" />
        <TimerPanel variant="compact" />
      </main>

      <footer className="shrink-0 border-t border-[var(--border)] bg-[var(--surface)]/90 px-3 py-2.5 backdrop-blur">
        <MasterBar variant="compact" />
      </footer>
    </div>
  )
}
