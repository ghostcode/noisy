import { DEFAULT_LEVELS } from '../data/playlists'
import type { AppState } from '../types'

export const STORAGE_KEY = 'noisy-state-v1'

export const DEFAULT_STATE: AppState = {
  levels: { ...DEFAULT_LEVELS },
  masterVolume: 78,
  isPlaying: false,
  activePlaylistId: 'deep-work',
  activeComboId: null,
  favorites: [],
  oscillation: true,
  theme: 'sage',
  timer: {
    phase: 'idle',
    running: false,
    endAt: null,
    remainingMs: 25 * 60_000,
    focusMinutes: 25,
    breakMinutes: 5,
    longBreakMinutes: 15,
    sessionsBeforeLongBreak: 4,
    completedSessions: 0,
    autoStart: false,
    showInTab: true,
  },
  /** 计时结束淡出期间，UI 不再重复下发暂停指令 */
  audioFadeUntil: 0,
}
