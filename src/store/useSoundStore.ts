import { create } from 'zustand'
import { SOUNDS } from '../data/sounds'
import { DEFAULT_STATE } from './defaults'
import { normalizeTimer, readState, subscribeStorage, writeState } from '../lib/storage'
import { sendToBackground, syncAudio } from '../lib/messaging'
import type { AppState, Combo, Favorite, SoundId, SoundLevels, TimerState, ThemeId } from '../types'

interface Actions {
  toggleSound: (id: SoundId) => void
  setLevel: (id: SoundId, level: number) => void
  applyLevels: (levels: SoundLevels, meta?: { playlistId?: string | null; comboId?: string | null }) => void
  applyCombo: (combo: Combo, playlistId: string) => void
  clearMix: () => void
  setMaster: (volume: number) => void
  play: () => void
  pause: () => void
  togglePlayback: () => void
  toggleOscillation: () => void
  setTheme: (theme: ThemeId) => void
  saveFavorite: (name: string) => void
  removeFavorite: (id: string) => void
  applyFavorite: (favorite: Favorite) => void
  updateTimer: (patch: Partial<TimerState>) => void
  selectTimer: (phase: Exclude<TimerState['phase'], 'idle'>) => void
  pauseTimer: () => void
  resumeTimer: () => void
  resetTimer: () => void
  skipTimer: () => void
}

export type SoundStore = AppState & Actions

const PERSIST_KEYS = Object.keys(DEFAULT_STATE) as Array<keyof AppState>

function pickState(state: SoundStore): AppState {
  const result = {} as AppState
  PERSIST_KEYS.forEach((key) => {
    // 类型层面的联合键赋值在这里是安全的：值来自同一个 store
    ;(result as unknown as Record<string, unknown>)[key] = state[key]
  })
  return result
}

function audioSignature(state: AppState) {
  return JSON.stringify({
    levels: state.levels,
    masterVolume: state.masterVolume,
    isPlaying: state.isPlaying,
    oscillation: state.oscillation,
  })
}

/**
 * 总播放状态跟随声音开关：
 * - 没有任何声音开启 → 自动关闭总播放
 * - 打开声音（opening）→ 自动开启总播放
 * - 其余情况保留当前状态（手动暂停后不会被意外唤醒）
 */
function resolvePlaying(levels: SoundLevels, current: boolean, opening: boolean): boolean {
  if (Object.keys(levels).length === 0) return false
  return opening || current
}

/** 校正来自存储/其它上下文的遗留状态：阶段合法（默认专注）+ 空混音不应处于播放中 */
function normalizeState(state: AppState): AppState {
  let next = normalizeTimer(state)
  if (Object.keys(next.levels ?? {}).length === 0 && next.isPlaying) next = { ...next, isPlaying: false }
  return next
}

/** 当前阶段的完整时长（毫秒） */
function durationFor(timer: TimerState): number {
  const minutes = timer.phase === 'shortBreak'
    ? timer.breakMinutes
    : timer.phase === 'longBreak'
      ? timer.longBreakMinutes
      : timer.focusMinutes
  return minutes * 60_000
}

/** 从全部真实录音中随机挑一种：用于计时启动、空混音时打开总播放 */
function randomLevels(): SoundLevels {
  const sound = SOUNDS[Math.floor(Math.random() * SOUNDS.length)]
  return { [sound.id]: 60 } as SoundLevels
}

/**
 * 主动「打开总播放」时的状态补丁：
 * 已有声音 → 直接恢复播放；一层声音都没有 → 随机开一种再播放。
 */
function openPlaybackPatch(state: AppState): Partial<AppState> {
  if (Object.keys(state.levels ?? {}).length > 0) return { isPlaying: true }
  return {
    levels: randomLevels(),
    activeComboId: null,
    activePlaylistId: null,
    isPlaying: true,
  }
}

export const useSoundStore = create<SoundStore>((set, get) => ({
  ...structuredClone(DEFAULT_STATE),

  toggleSound: (id) => {
    const state = get()
    const levels = { ...state.levels }
    const wasActive = (levels[id] ?? 0) > 0
    if (wasActive) delete levels[id]
    else levels[id] = 60
    // 打开时自动播放；关到一层不剩时自动停止
    set({
      levels,
      activeComboId: null,
      activePlaylistId: null,
      isPlaying: resolvePlaying(levels, state.isPlaying, !wasActive),
    })
  },

  setLevel: (id, level) => {
    const state = get()
    const levels = { ...state.levels }
    const value = Math.max(0, Math.min(100, Math.round(level)))
    const wasActive = (levels[id] ?? 0) > 0
    if (value === 0) delete levels[id]
    else levels[id] = value
    // 从 0 调到正数算打开；归零且无剩余声音时自动停止
    set({
      levels,
      activeComboId: null,
      activePlaylistId: null,
      isPlaying: resolvePlaying(levels, state.isPlaying, !wasActive && value > 0),
    })
  },

  applyLevels: (levels, meta) => {
    const next = { ...levels }
    set({
      levels: next,
      activeComboId: meta?.comboId ?? null,
      activePlaylistId: meta?.playlistId ?? null,
      isPlaying: resolvePlaying(next, get().isPlaying, false),
    })
  },

  applyCombo: (combo, playlistId) => {
    const next = { ...combo.levels }
    set({
      levels: next,
      activeComboId: combo.id,
      activePlaylistId: playlistId,
      isPlaying: resolvePlaying(next, false, true),
    })
  },

  clearMix: () => set({ levels: {}, activeComboId: null, activePlaylistId: null, isPlaying: false }),

  setMaster: (volume) => set({ masterVolume: Math.max(0, Math.min(100, Math.round(volume))) }),

  play: () => set(openPlaybackPatch(get())),
  pause: () => set({ isPlaying: false }),
  togglePlayback: () => {
    const state = get()
    if (state.isPlaying) {
      set({ isPlaying: false })
      return
    }
    // 从停止态打开总播放：无声音时随机开一种，不再空放
    set(openPlaybackPatch(state))
  },
  toggleOscillation: () => set({ oscillation: !get().oscillation }),
  setTheme: (theme) => set({ theme }),

  saveFavorite: (name) => {
    const favorite: Favorite = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
      name: name.trim() || '未命名声景',
      levels: { ...get().levels },
      createdAt: Date.now(),
    }
    set({ favorites: [favorite, ...get().favorites].slice(0, 12) })
  },

  removeFavorite: (id) => set({ favorites: get().favorites.filter((item) => item.id !== id) }),

  applyFavorite: (favorite) => {
    const next = { ...favorite.levels }
    set({ levels: next, activeComboId: null, activePlaylistId: null, isPlaying: resolvePlaying(next, false, true) })
  },

  updateTimer: (patch) => {
    const state = get()
    // 当前阶段对应的时长键
    const phaseKey = state.timer.phase === 'shortBreak'
      ? 'breakMinutes'
      : state.timer.phase === 'longBreak'
        ? 'longBreakMinutes'
        : 'focusMinutes'
    // 只有修改「当前阶段」的时长才重置倒计时圆环；
    // 修改其它阶段的时长只是改配置，不打断正在进行的计时。
    if (Object.prototype.hasOwnProperty.call(patch, phaseKey)) {
      const minutes = Math.max(1, Math.min(180, Number(patch[phaseKey]) || 1))
      const timer: TimerState = {
        ...state.timer,
        ...patch,
        [phaseKey]: minutes,
        running: false,
        endAt: null,
        remainingMs: minutes * 60_000,
      }
      set({ timer })
      sendToBackground({ type: 'BG_TIMER_UPDATE', patch: timer, resetCountdown: true })
      return
    }
    set({ timer: { ...state.timer, ...patch } })
    sendToBackground({ type: 'BG_TIMER_UPDATE', patch })
  },

  selectTimer: (phase) => {
    const state = get()
    const minutes = phase === 'focus' ? state.timer.focusMinutes : phase === 'shortBreak' ? state.timer.breakMinutes : state.timer.longBreakMinutes
    set({ timer: { ...state.timer, phase, running: false, endAt: null, remainingMs: minutes * 60_000 } })
    sendToBackground({ type: 'BG_TIMER_SELECT', phase })
  },
  pauseTimer: () => {
    const state = get()
    const remainingMs = state.timer.endAt
      ? Math.max(0, state.timer.endAt - Date.now())
      : state.timer.remainingMs
    set({ timer: { ...state.timer, running: false, endAt: null, remainingMs } })
    sendToBackground({ type: 'BG_TIMER_PAUSE' })
  },
  resumeTimer: () => {
    const state = get()
    const fullMs = durationFor(state.timer)
    const durationMs = state.timer.remainingMs > 0 ? state.timer.remainingMs : fullMs
    // 只有「开始」（满时长或已结束）才算开启模式，随机开一种声音；
    // 暂停后的「继续」保留当前混音，避免声音被突然换掉
    const isFresh = state.timer.remainingMs <= 0 || Math.abs(state.timer.remainingMs - fullMs) < 1000
    const levels = isFresh ? randomLevels() : state.levels
    const endAt = Date.now() + durationMs
    set({
      levels,
      isPlaying: true,
      ...(isFresh ? { activeComboId: null, activePlaylistId: null } : {}),
      timer: { ...state.timer, running: true, endAt, remainingMs: durationMs },
    })
    sendToBackground({ type: 'BG_TIMER_RESUME', audio: isFresh ? { levels } : undefined })
  },
  resetTimer: () => {
    const state = get()
    // 只把当前阶段的倒计时归零到该阶段时长，不切回专注、不改动其它阶段设置
    const durationMs = durationFor(state.timer)
    set({ timer: { ...state.timer, running: false, endAt: null, remainingMs: durationMs } })
    sendToBackground({ type: 'BG_TIMER_RESET' })
  },
  skipTimer: () => sendToBackground({ type: 'BG_TIMER_SKIP' }),
}))

let initialized = false
let applyingRemote = false
let lastSignature = ''

/** 在渲染前调用：读取持久化状态并建立跨上下文同步 */
export async function initSoundStore(): Promise<void> {
  if (initialized) return
  initialized = true

  const stored = normalizeState(await readState())
  applyingRemote = true
  useSoundStore.setState(stored as Partial<SoundStore>)
  applyingRemote = false
  lastSignature = audioSignature(useSoundStore.getState())

  subscribeStorage((incoming) => {
    const state = normalizeState(incoming)
    applyingRemote = true
    useSoundStore.setState(state as Partial<SoundStore>)
    applyingRemote = false
    lastSignature = audioSignature(state)
  })

  useSoundStore.subscribe((state) => {
    if (applyingRemote) return
    void writeState(pickState(state))
    const signature = audioSignature(state)
    if (signature !== lastSignature && Date.now() >= state.audioFadeUntil) {
      lastSignature = signature
      syncAudio(state)
    }
  })

  // popup / options 打开时恢复后台正在播放的声景
  syncAudio(useSoundStore.getState())
}
