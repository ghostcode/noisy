import { useMemo, useState } from 'react'
import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { SOUNDS, SOUND_GROUPS, GROUP_LABELS } from '../data/sounds'
import { useSoundStore } from '../store/useSoundStore'
import type { SoundGroup } from '../types'
import { SoundCard } from './SoundCard'

interface Props {
  variant?: 'compact' | 'full'
}

export function SoundGrid({ variant = 'compact' }: Props) {
  const levels = useSoundStore((state) => state.levels)
  const toggleSound = useSoundStore((state) => state.toggleSound)
  const setLevel = useSoundStore((state) => state.setLevel)
  const [filter, setFilter] = useState<SoundGroup | 'all'>('all')
  const [query, setQuery] = useState('')
  const full = variant === 'full'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SOUNDS.filter((sound) => {
      if (filter !== 'all' && sound.group !== filter) return false
      if (!q) return true
      return sound.name.includes(q) || sound.en.toLowerCase().includes(q) || sound.id.includes(q)
    })
  }, [filter, query])

  const renderCard = (sound: (typeof SOUNDS)[number]) => (
    <SoundCard
      key={sound.id}
      sound={sound}
      level={levels[sound.id] ?? 0}
      variant={full ? 'wide' : 'compact'}
      onToggle={() => toggleSound(sound.id)}
      onLevel={(value) => setLevel(sound.id, value)}
    />
  )

  const searchBox = (
    <div className="relative">
      <MagnifyingGlass size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="搜索声音"
        aria-label="搜索声音"
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-8 pr-7 text-[11px] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          aria-label="清除搜索"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <X size={13} />
        </button>
      )}
    </div>
  )

  if (full) {
    return (
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:rounded-3xl sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div>
            <h3 className="text-sm font-semibold">混音台</h3>
            <p className="text-[11px] text-[var(--muted)]">{SOUNDS.length} 种真实录音 · 点选开关，拖动滑块调整比例</p>
          </div>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent)]">
            {Object.keys(levels).length} 层正在混合
          </span>
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-44">{searchBox}</div>
          <div className="flex flex-wrap gap-1">
            {(['all', ...SOUND_GROUPS] as Array<SoundGroup | 'all'>).map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setFilter(group)}
                className={`rounded-md px-2 py-1 text-[11px] transition-colors ${
                  filter === group ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {group === 'all' ? `全部 ${SOUNDS.length}` : GROUP_LABELS[group]}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-5">
          {SOUND_GROUPS.map((group) => {
            const items = filtered.filter((sound) => sound.group === group)
            if (!items.length) return null
            return (
              <div key={group}>
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                  {GROUP_LABELS[group]} · {items.length}
                </h4>
                <div className="grid gap-2 xl:grid-cols-2">{items.map(renderCard)}</div>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-xs text-[var(--muted)]">没有匹配的声音，试试别的关键词</p>
          )}
        </div>
      </section>
    )
  }

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold">混音台</h3>
        <span className="text-[10px] text-[var(--muted)]">{SOUNDS.length} 种声音</span>
      </div>
      <div className="mb-2">{searchBox}</div>
      <div className="mb-2 flex gap-1 overflow-x-auto pb-1">
        {(['all', ...SOUND_GROUPS] as Array<SoundGroup | 'all'>).map((group) => (
          <button
            key={group}
            type="button"
            onClick={() => setFilter(group)}
            className={`shrink-0 rounded-md px-1.5 py-1 text-[10px] transition-colors ${
              filter === group ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {group === 'all' ? '全部' : GROUP_LABELS[group]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {filtered.map(renderCard)}
      </div>
      {filtered.length === 0 && (
        <p className="py-6 text-center text-[11px] text-[var(--muted)]">没有匹配的声音</p>
      )}
    </section>
  )
}
