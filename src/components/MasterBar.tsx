import { Gear, Pause, Play, Shuffle, Sparkle } from '@phosphor-icons/react'
import { PLAYLISTS } from '../data/playlists'
import { sendToBackground } from '../lib/messaging'
import { useSoundStore } from '../store/useSoundStore'

interface Props {
  variant?: 'compact' | 'full'
}

export function MasterBar({ variant = 'compact' }: Props) {
  const isPlaying = useSoundStore((state) => state.isPlaying)
  const masterVolume = useSoundStore((state) => state.masterVolume)
  const oscillation = useSoundStore((state) => state.oscillation)
  const activeComboId = useSoundStore((state) => state.activeComboId)
  const activePlaylistId = useSoundStore((state) => state.activePlaylistId)
  const togglePlayback = useSoundStore((state) => state.togglePlayback)
  const setMaster = useSoundStore((state) => state.setMaster)
  const toggleOscillation = useSoundStore((state) => state.toggleOscillation)
  const applyCombo = useSoundStore((state) => state.applyCombo)

  const shuffle = () => {
    const playlist = PLAYLISTS.find((item) => item.id === activePlaylistId)
    if (!playlist) return
    const others = playlist.combos.filter((combo) => combo.id !== activeComboId)
    const next = others[Math.floor(Math.random() * others.length)]
    if (next) applyCombo(next, playlist.id)
  }

  return (
    <div className={`flex items-center gap-3 ${variant === 'compact' ? 'rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5' : 'w-full flex-wrap sm:w-auto'}`}>
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? '暂停全部声音' : '播放声音'}
        className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-[0_5px_14px_rgba(47,125,110,0.22)] transition-transform active:scale-95 ${variant === 'compact' ? 'h-11 w-11' : 'h-10 w-10'}`}
      >
        {isPlaying ? <Pause size={19} weight="fill" /> : <Play size={19} weight="fill" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--muted)]">
          <span>总音量</span>
          <span className="tabular">{masterVolume}%</span>
        </div>
        <input
          className="noisy-range"
          type="range"
          min={0}
          max={100}
          value={masterVolume}
          aria-label="总音量"
          style={{ ['--fill' as string]: `${masterVolume}%` }}
          onChange={(event) => setMaster(Number(event.target.value))}
        />
      </div>

      <button
        type="button"
        onClick={toggleOscillation}
        aria-pressed={oscillation}
        title="声音缓慢起伏"
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${oscillation ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--muted)] hover:bg-[var(--surface-2)]'}`}
      >
        <Sparkle size={17} />
      </button>

      <button
        type="button"
        onClick={shuffle}
        disabled={!activePlaylistId}
        title="换一组"
        aria-label="在当前播放列表中换一组"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] disabled:opacity-35"
      >
        <Shuffle size={17} />
      </button>

      {variant === 'compact' && (
        <button
          type="button"
          onClick={() => sendToBackground({ type: 'BG_OPEN_OPTIONS' })}
          title="打开完整版"
          aria-label="打开完整版"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)]"
        >
          <Gear size={17} />
        </button>
      )}
    </div>
  )
}
