import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Play } from '@phosphor-icons/react'
import { PLAYLISTS } from '../data/playlists'
import { useSoundStore } from '../store/useSoundStore'
import type { Combo } from '../types'

function LevelBars({ levels }: { levels: Combo['levels'] }) {
  const entries = Object.entries(levels).slice(0, 5)
  return (
    <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
      {entries.map(([id, value]) => (
        <span
          key={id}
          className="w-[3px] rounded-full bg-[var(--accent)]/55"
          style={{ height: `${Math.max(3, (value / 100) * 15)}px` }}
        />
      ))}
    </span>
  )
}

interface Props {
  variant?: 'compact' | 'full'
}

export function PlaylistPanel({ variant = 'compact' }: Props) {
  const activePlaylistId = useSoundStore((state) => state.activePlaylistId)
  const activeComboId = useSoundStore((state) => state.activeComboId)
  const applyCombo = useSoundStore((state) => state.applyCombo)
  const [selectedId, setSelectedId] = useState(activePlaylistId ?? PLAYLISTS[0].id)
  const full = variant === 'full'

  useEffect(() => {
    if (activePlaylistId) setSelectedId(activePlaylistId)
  }, [activePlaylistId])

  const playlist = PLAYLISTS.find((item) => item.id === selectedId) ?? PLAYLISTS[0]

  return (
    <section>
      <div className="mb-2.5 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">场景播放列表</h3>
        <span className="text-[10px] text-[var(--muted)]">点选即可替换当前混音</span>
      </div>

      <div className="soft-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2">
        {PLAYLISTS.map((item) => {
          const selected = item.id === selectedId
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all ${
                selected
                  ? 'border-transparent bg-[var(--ink)] text-[var(--surface)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {item.name}
            </button>
          )
        })}
      </div>

      <p className="mb-2 mt-1 text-[11px] leading-relaxed text-[var(--muted)]">{playlist.description}</p>

      <div className={full ? 'grid gap-2.5 sm:grid-cols-2' : 'grid grid-cols-3 gap-1.5'}>
        {playlist.combos.map((combo, index) => {
          const active = combo.id === activeComboId
          return (
            <motion.button
              key={combo.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.035 }}
              onClick={() => applyCombo(combo, playlist.id)}
              className={`group relative overflow-hidden rounded-xl border text-left transition-all active:scale-[0.98] ${
                active ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/50'
              } ${full ? 'p-3' : 'px-2 py-2'}`}
            >
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: playlist.color }} />
                <span className={`truncate font-medium ${full ? 'text-sm' : 'text-[11px]'}`}>{combo.name}</span>
              </span>
              {full ? (
                <>
                  <span className="mt-1 block truncate text-[11px] text-[var(--muted)]">{combo.description}</span>
                  <span className="mt-2 flex items-center justify-between">
                    <LevelBars levels={combo.levels} />
                    <Play size={13} className="text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
                  </span>
                </>
              ) : (
                <span className="mt-1.5 flex justify-center"><LevelBars levels={combo.levels} /></span>
              )}
            </motion.button>
          )
        })}
      </div>
    </section>
  )
}
