import { useState } from 'react'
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
  const full = variant === 'full'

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

  if (full) {
    return (
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">混音台</h3>
            <p className="text-[11px] text-[var(--muted)]">点选声音开关，拖动滑块调整比例</p>
          </div>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent)]">
            {Object.keys(levels).length} 层正在混合
          </span>
        </div>
        <div className="space-y-5">
          {SOUND_GROUPS.map((group) => (
            <div key={group}>
              <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{GROUP_LABELS[group]}</h4>
              <div className="grid gap-2 xl:grid-cols-2">
                {SOUNDS.filter((sound) => sound.group === group).map(renderCard)}
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold">混音台</h3>
        <div className="flex gap-1">
          {(['all', ...SOUND_GROUPS] as Array<SoundGroup | 'all'>).map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setFilter(group)}
              className={`rounded-md px-1.5 py-1 text-[10px] transition-colors ${
                filter === group ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {group === 'all' ? '全部' : GROUP_LABELS[group]}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {SOUNDS.filter((sound) => filter === 'all' || sound.group === filter).map(renderCard)}
      </div>
    </section>
  )
}
