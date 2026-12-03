import { create } from 'zustand'
import { DEFAULT_STATE } from './defaults'
import { readState, subscribeStorage, writeState } from '../lib/storage'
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

export const useSoundStore = create<SoundStore>((set, get) => ({
  ...structuredClone(DEFAULT_STATE),

  toggleSound: (id) => {
    const levels = { ...get().levels }
    if ((levels[id] ?? 0) > 0) delete levels[id]
    else levels[id] = 60
    set({ levels, activeComboId: null, activePlaylistId: null })
  },

  setLevel: (id, level) => {
    const levels = { ...get().levels }
    const value = Math.max(0, Math.min(100, Math.round(level)))
    if (value === 0) delete levels[id]
    else levels[id] = value
    set({ levels, activeComboId: null, activePlaylistId: null })
  },

  applyLevels: (levels, meta) => {
    set({
      levels: { ...levels },
      activeComboId: meta?.comboId ?? null,
      activePlaylistId: meta?.playlistId ?? null,
    })
  },

  applyCombo: (combo, playlistId) => {
    set({
      levels: { ...combo.levels },
      activeComboId: combo.id,
      activePlaylistId: playlistId,
      isPlaying: true,
    })
  },

  clearMix: () => set({ levels: {}, activeComboId: null, activePlaylistId: null }),

  setMaster: (volume) => set({ masterVolume: Math.max(0, Math.min(100, Math.round(volume))) }),

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlayback: () => set({ isPlaying: !get().isPlaying }),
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

  applyFavorite: (favorite) => set({ levels: { ...favorite.levels }, activeComboId: null, activePlaylistId: null, isPlaying: true }),

  updateTimer: (patch) => set({ timer: { ...get().timer, ...patch } }),

  selectTimer: (phase) => {
    const state = get()
    const minutes = phase === 'focus' ? state.timer.focusMinutes : phase === 'shortBreak' ? state.timer.breakMinutes : state.timer.longBreakMinutes
    set({ timer: { ...state.timer, phase, running: false, endAt: null, remainingMs: minutes * 60_000 } })
    sendToBackground({ type: 'BG_TIMER_SELECT', phase })
  },
  pauseTimer: () => sendToBackground({ type: 'BG_TIMER_PAUSE' }),
  resumeTimer: () => sendToBackground({ type: 'BG_TIMER_RESUME' }),
  resetTimer: () => sendToBackground({ type: 'BG_TIMER_RESET' }),
  skipTimer: () => sendToBackground({ type: 'BG_TIMER_SKIP' }),
}))

let initialized = false
let applyingRemote = false
let lastSignature = ''

/** 在渲染前调用：读取持久化状态并建立跨上下文同步 */
export async function initSoundStore(): Promise<void> {
  if (initialized) return
  initialized = true

  const stored = await readState()
  applyingRemote = true
  useSoundStore.setState(stored as Partial<SoundStore>)
  applyingRemote = false
  lastSignature = audioSignature(useSoundStore.getState())

  subscribeStorage((state) => {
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
