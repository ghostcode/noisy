import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pause, Play } from '@phosphor-icons/react'
import { PLAYLISTS } from '../data/playlists'
import { useSoundStore } from '../store/useSoundStore'
import type { Combo } from '../types'

function LevelBars({ levels, active = false }: { levels: Combo['levels']; active?: boolean }) {
  const entries = Object.entries(levels).slice(0, 5)
  const barRefs = useRef<Array<HTMLSpanElement | null>>([])

  // 用 rAF 直接驱动 transform：不依赖 CSS animation 的循环，也不受系统
  // “减少动态效果”或样式重算影响，激活期间会一直跳动。
  useEffect(() => {
    if (!active) {
      barRefs.current.forEach((el) => {
        if (el) el.style.transform = 'scaleY(1)'
      })
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = (now - start) / 1000
      barRefs.current.forEach((el, index) => {
        if (!el) return
        const speed = 0.72 + index * 0.13
        const phase = (t / speed + index * 0.19) % 1
        const wave = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2)
        el.style.transform = `scaleY(${(0.45 + wave * 0.55).toFixed(3)})`
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, entries.length])

  return (
    <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
      {entries.map(([id, value], index) => (
        <span
          key={id}
          ref={(el) => { barRefs.current[index] = el }}
          className="w-[3px] origin-bottom rounded-full bg-[var(--accent)]/55"
          style={{
            height: `${Math.max(3, (value / 100) * 15)}px`,
            ...(active ? { backgroundColor: 'var(--accent)' } : {}),
          }}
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
  const isPlaying = useSoundStore((state) => state.isPlaying)
  const applyCombo = useSoundStore((state) => state.applyCombo)
  const clearMix = useSoundStore((state) => state.clearMix)
  const play = useSoundStore((state) => state.play)
  const full = variant === 'full'
  // 初始不选中任何播放列表；只有真正应用了场景才出现选中态
  const [selectedId, setSelectedId] = useState<string | null>(activePlaylistId ?? null)

  useEffect(() => {
    setSelectedId(activePlaylistId)
  }, [activePlaylistId])

  const playlist = (selectedId && PLAYLISTS.find((item) => item.id === selectedId)) || PLAYLISTS[0]

  return (
    <section>
      <div className="mb-2.5 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">场景播放列表</h3>
        <span className="text-[10px] text-[var(--muted)]">点选播放，再点关闭</span>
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

      <p className="mb-2 mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
        {selectedId ? playlist.description : '选择一个分类查看预设场景，或直接在混音台叠加声音'}
      </p>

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
              onClick={() => {
                if (!active) {
                  applyCombo(combo, playlist.id)
                  return
                }
                // 播放中再点 = 关闭场景（清空混音与选中态，回到初始）
                // 暂停中再点 = 恢复播放
                if (isPlaying) clearMix()
                else play()
              }}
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
                    <LevelBars levels={combo.levels} active={active && isPlaying} />
                    {active && isPlaying ? (
                      <Pause size={13} weight="fill" className="text-[var(--accent)]" aria-label="正在播放" />
                    ) : (
                      <Play size={13} className="text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
                    )}
                  </span>
                </>
              ) : (
                <span className="mt-1.5 flex justify-center"><LevelBars levels={combo.levels} active={active && isPlaying} /></span>
              )}
            </motion.button>
          )
        })}
      </div>
    </section>
  )
}
