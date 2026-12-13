import { AnimatePresence, motion } from 'framer-motion'
import { SoundIcon } from './SoundIcon'
import type { SoundMeta } from '../types'

interface Props {
  sound: SoundMeta
  level: number
  variant?: 'compact' | 'wide'
  onToggle: () => void
  onLevel: (level: number) => void
}

export function SoundCard({ sound, level, variant = 'compact', onToggle, onLevel }: Props) {
  const active = level > 0
  const compact = variant === 'compact'

  return (
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className={`tone-${sound.tone} group relative select-none rounded-2xl border transition-colors duration-200 ${
        active ? 'border-[var(--accent)]/35 bg-[var(--surface)] shadow-[0_6px_18px_rgba(32,55,45,0.06)]' : 'border-[var(--border)] bg-[var(--surface)]/70 hover:bg-[var(--surface)]'
      } ${compact ? 'p-2.5' : 'flex flex-col items-stretch gap-2 p-3 sm:flex-row sm:items-center sm:gap-3'}`}
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={active}
        aria-label={`${active ? '关闭' : '开启'}${sound.name}`}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onToggle()
          }
        }}
        className={`flex cursor-pointer items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${compact ? 'w-full flex-col gap-1.5' : 'flex min-w-0 flex-1 items-center gap-2 text-left sm:gap-4'}`}
      >
        <span
          className={`flex items-center justify-center rounded-xl transition-all duration-200 ${compact ? 'h-9 w-9' : 'h-10 w-10 shrink-0'} ${
            active ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'bg-[var(--tone-bg)] text-[var(--tone-ink)]'
          }`}
        >
          <SoundIcon id={sound.id} size={compact ? 19 : 21} />
        </span>
        <span className={`min-w-0 ${compact ? 'text-center' : ''}`}>
          <span className={`block truncate font-medium ${compact ? 'text-[11px]' : 'text-sm'}`}>{sound.name}</span>
          {!compact && <span className="block truncate text-[11px] text-[var(--muted)]">{sound.description}</span>}
        </span>
      </div>

      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={compact ? 'overflow-hidden' : 'w-full shrink-0 overflow-hidden sm:w-32'}
          >
            <div className={`flex items-center gap-2 ${compact ? 'mt-2' : 'pl-2'}`}>
              <input
                className="noisy-range"
                type="range"
                min={1}
                max={100}
                value={level}
                aria-label={`${sound.name}音量`}
                style={{ ['--fill' as string]: `${level}%` }}
                onClick={(event) => event.stopPropagation()}
                onChange={(event) => onLevel(Number(event.target.value))}
              />
              {!compact && <span className="tabular w-7 text-right text-[11px] text-[var(--muted)]">{level}</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
