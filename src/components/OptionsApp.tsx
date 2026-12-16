import { ArrowSquareOut, Keyboard } from '@phosphor-icons/react'
import { BrandMark } from './BrandMark'
import { FavoritesPanel } from './FavoritesPanel'
import { MasterBar } from './MasterBar'
import { PlaylistPanel } from './PlaylistPanel'
import { SoundGrid } from './SoundGrid'
import { ThemeSwitcher } from './ThemeSwitcher'
import { TimerPanel } from './TimerPanel'
import { Visualizer } from './Visualizer'
import { PLAYLISTS, findCombo } from '../data/playlists'
import { isExtension } from '../lib/storage'
import { useSoundStore } from '../store/useSoundStore'

export function OptionsApp() {
  const theme = useSoundStore((state) => state.theme)
  const activeComboId = useSoundStore((state) => state.activeComboId)
  const applyCombo = useSoundStore((state) => state.applyCombo)
  const levels = useSoundStore((state) => state.levels)
  const current = findCombo(activeComboId)
  const activeCount = Object.keys(levels).length

  return (
    <div data-theme={theme} data-view="web" className="app-shell min-h-dvh">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/70 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandMark size={34} />
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate text-base font-semibold tracking-tight">noisy <span className="font-normal text-[var(--muted)]">/ 混音室</span></h1>
                <span
                  className="shrink-0 rounded-full border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-medium leading-none text-[var(--muted)]"
                  title="当前版本"
                >
                  v{__APP_VERSION__}
                </span>
              </div>
              <p className="truncate text-[11px] text-[var(--muted)]">把注意力交给你选择的声景</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <ThemeSwitcher showLabel />
            {isExtension && (
              <a
                href="popup.html"
                className="flex items-center gap-1 rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                打开弹出层 <ArrowSquareOut size={13} />
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-4 px-4 py-4 sm:gap-5 sm:px-5 lg:grid-cols-[220px_minmax(0,1fr)_300px] lg:px-6 lg:py-6">
        <aside className="order-3 space-y-4 lg:order-1">
          <div>
            <h2 className="mb-2 hidden px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] lg:block">快速进入</h2>
            <nav className="soft-scroll flex gap-1.5 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
              {PLAYLISTS.map((playlist) => (
                <button
                  key={playlist.id}
                  type="button"
                  onClick={() => applyCombo(playlist.combos[0], playlist.id)}
                  className="group flex shrink-0 items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[var(--surface)] lg:w-full"
                >
                  <span className="h-7 w-1 rounded-full" style={{ backgroundColor: playlist.color }} />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium">{playlist.name}</span>
                    <span className="block truncate text-[10px] text-[var(--muted)]">{playlist.en}</span>
                  </span>
                </button>
              ))}
            </nav>
          </div>

          {isExtension && (
            <div className="hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:block">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                <Keyboard size={15} /> 快捷键
              </div>
              <dl className="space-y-1.5 text-[11px] text-[var(--muted)]">
                <div className="flex justify-between"><dt>打开混音室</dt><dd>Ctrl/⌘ + Shift + Y</dd></div>
                <div className="flex justify-between"><dt>播放 / 暂停</dt><dd>Ctrl/⌘ + Shift + P</dd></div>
              </dl>
            </div>
          )}
        </aside>

        <main className="order-1 min-w-0 space-y-4 sm:space-y-5 lg:order-2">
          <section className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:rounded-3xl sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">Now playing</p>
                <h2 className="mt-1.5 truncate text-xl font-semibold tracking-tight sm:text-2xl">
                  {current?.combo.name ?? (activeCount ? '自由混音' : '选择一组声音开始')}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {current ? `${current.playlist.name} · ${current.combo.description}` : '从下方播放列表选择场景，或自行叠加声音'}
                </p>
              </div>
              <MasterBar variant="full" />
            </div>
            <Visualizer className="mt-4 h-20 w-full sm:h-24" barWidth={4} gap={4} />
          </section>

          <PlaylistPanel variant="full" />
          <SoundGrid variant="full" />
        </main>

        <aside className="order-2 space-y-4 sm:space-y-5 lg:order-3">
          <TimerPanel variant="full" />
          <FavoritesPanel />
        </aside>
      </div>
    </div>
  )
}
