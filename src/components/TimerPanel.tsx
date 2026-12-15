import { useEffect } from 'react'
import { ArrowCounterClockwise, Pause, Play, SkipForward } from '@phosphor-icons/react'
import { useCountdown } from '../hooks/useCountdown'
import { isExtension } from '../lib/storage'
import { useSoundStore } from '../store/useSoundStore'
import type { TimerPhase } from '../types'

const PHASES: Array<{ id: Exclude<TimerPhase, 'idle'>; label: string }> = [
  { id: 'focus', label: '专注' },
  { id: 'shortBreak', label: '短休' },
  { id: 'longBreak', label: '长休' },
]

interface Props {
  variant?: 'compact' | 'full'
}

export function TimerPanel({ variant = 'compact' }: Props) {
  const timer = useSoundStore((state) => state.timer)
  const selectTimer = useSoundStore((state) => state.selectTimer)
  const pauseTimer = useSoundStore((state) => state.pauseTimer)
  const resumeTimer = useSoundStore((state) => state.resumeTimer)
  const resetTimer = useSoundStore((state) => state.resetTimer)
  const skipTimer = useSoundStore((state) => state.skipTimer)
  const updateTimer = useSoundStore((state) => state.updateTimer)
  const pauseAudio = useSoundStore((state) => state.pause)

  const { label, remaining } = useCountdown(timer.endAt, timer.running, timer.remainingMs)
  const durationMs = (timer.phase === 'focus'
    ? timer.focusMinutes
    : timer.phase === 'shortBreak'
      ? timer.breakMinutes
      : timer.longBreakMinutes) * 60_000
  const progress = durationMs > 0 ? 1 - Math.min(1, remaining / durationMs) : 0
  const circumference = 2 * Math.PI * 42
  const full = variant === 'full'
  const fresh = !timer.running && Math.abs(remaining - durationMs) < 1000

  // 网页版没有 background 的 alarms 与通知：到点就地停止计时并暂停声音
  useEffect(() => {
    if (isExtension || !timer.running || remaining > 0) return
    pauseTimer()
    pauseAudio()
  }, [isExtension, timer.running, remaining, pauseTimer, pauseAudio])

  return (
    <section className={full ? 'rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:rounded-3xl sm:p-5' : ''}>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">专注计时</h3>
          <p className="text-[11px] text-[var(--muted)]">结束时声音会缓缓淡出</p>
        </div>
        {full && <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--muted)]">今日完成 {timer.completedSessions} 轮</span>}
      </div>

      <div className="flex gap-1.5 rounded-xl bg-[var(--surface-2)] p-1">
        {PHASES.map((phase) => {
          const selected = timer.phase === phase.id
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => selectTimer(phase.id)}
              className={`flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-all ${
                selected ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {phase.label}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-col items-center">
        <div className="relative h-[104px] w-[104px] shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--track)" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-[stroke-dashoffset] duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular text-[21px] font-semibold tracking-tight">{label}</span>
            <span className="text-[10px] text-[var(--muted)]">
              {timer.running ? '进行中' : fresh ? '准备开始' : '已暂停'}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => (timer.running ? pauseTimer() : resumeTimer())}
            className="flex h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-medium text-white transition-transform active:scale-95"
            aria-label={timer.running ? '暂停计时' : '继续计时'}
          >
            {timer.running ? <Pause size={15} weight="fill" /> : <Play size={15} weight="fill" />}
            {timer.running ? '暂停' : fresh ? '开始' : '继续'}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
            aria-label="重置计时"
            title="重置计时"
          >
            <ArrowCounterClockwise size={15} />
          </button>
        </div>
      </div>

      {full && (
        <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
          <div className="grid grid-cols-3 gap-2">
            {([
              ['focusMinutes', '专注'],
              ['breakMinutes', '短休'],
              ['longBreakMinutes', '长休'],
            ] as const).map(([key, labelText]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-[11px] text-[var(--muted)]">{labelText} / 分钟</span>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={timer[key]}
                  onChange={(event) => updateTimer({ [key]: Math.max(1, Math.min(180, Number(event.target.value) || 1)) })}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--app-bg)] px-2 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
                />
              </label>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--muted)]">自动进入下一阶段</span>
            <button
              type="button"
              role="switch"
              aria-checked={timer.autoStart}
              onClick={() => updateTimer({ autoStart: !timer.autoStart })}
              className={`relative h-5 w-9 rounded-full transition-colors ${timer.autoStart ? 'bg-[var(--accent)]' : 'bg-[var(--track)]'}`}
            >
              <span className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${timer.autoStart ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {isExtension && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[var(--muted)]">在工具栏图标显示剩余时间</span>
              <button
                type="button"
                role="switch"
                aria-checked={timer.showInTab}
                onClick={() => updateTimer({ showInTab: !timer.showInTab })}
                className={`relative h-5 w-9 rounded-full transition-colors ${timer.showInTab ? 'bg-[var(--accent)]' : 'bg-[var(--track)]'}`}
              >
                <span className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${timer.showInTab ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={skipTimer}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] py-2 text-xs font-medium transition-colors hover:bg-[var(--surface-2)]"
          >
            <SkipForward size={14} /> 跳到下一阶段
          </button>
        </div>
      )}
    </section>
  )
}
