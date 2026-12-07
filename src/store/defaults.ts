import type { AppState } from '../types'

// v2：初始状态不再预置混音，也不预选任何播放列表/场景；计时默认停在「专注」阶段。
export const STORAGE_KEY = 'noisy-state-v2'
export const LEGACY_STORAGE_KEY = 'noisy-state-v1'

export const DEFAULT_STATE: AppState = {
  levels: {},
  masterVolume: 78,
  isPlaying: false,
  activePlaylistId: null,
  activeComboId: null,
  favorites: [],
  oscillation: true,
  theme: 'sage',
  timer: {
    phase: 'focus',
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
