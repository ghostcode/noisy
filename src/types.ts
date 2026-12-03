export type SoundId =
  | 'rain'
  | 'storm'
  | 'wind'
  | 'ocean'
  | 'stream'
  | 'forest'
  | 'birds'
  | 'night'
  | 'fireplace'
  | 'fan'
  | 'white'
  | 'pink'
  | 'brown'
  | 'cafe'
  | 'train'
  | 'keyboard'

export type SoundLevels = Partial<Record<SoundId, number>>

export type SoundGroup = 'nature' | 'noise' | 'urban' | 'indoor'

export type Tone = 'mint' | 'sky' | 'sand' | 'clay' | 'slate'

export interface SoundMeta {
  id: SoundId
  name: string
  en: string
  group: SoundGroup
  tone: Tone
  description: string
  /** 该声音在满音量时的内部增益，用于不同声源之间的响度平衡 */
  baseGain: number
}

export interface Combo {
  id: string
  name: string
  description: string
  levels: SoundLevels
}

export interface Playlist {
  id: string
  name: string
  en: string
  description: string
  color: string
  combos: Combo[]
}

export interface Favorite {
  id: string
  name: string
  levels: SoundLevels
  createdAt: number
}

export type ThemeId = 'sage' | 'dusk' | 'ocean' | 'sand'

export type TimerPhase = 'idle' | 'focus' | 'shortBreak' | 'longBreak'

export interface TimerState {
  phase: TimerPhase
  running: boolean
  endAt: number | null
  remainingMs: number
  focusMinutes: number
  breakMinutes: number
  longBreakMinutes: number
  sessionsBeforeLongBreak: number
  completedSessions: number
  autoStart: boolean
  showInTab: boolean
}

export interface AppState {
  levels: SoundLevels
  masterVolume: number
  isPlaying: boolean
  activePlaylistId: string | null
  activeComboId: string | null
  favorites: Favorite[]
  oscillation: boolean
  theme: ThemeId
  timer: TimerState
  /** 计时结束淡出期间，UI 不再重复下发暂停指令 */
  audioFadeUntil: number
}

export interface AudioSnapshot {
  levels: SoundLevels
  masterVolume: number
  isPlaying: boolean
  oscillation: boolean
}

/** UI -> background */
export type UiMessage =
  | { type: 'BG_AUDIO_SYNC'; payload: AudioSnapshot }
  | { type: 'BG_AUDIO_PLAY' }
  | { type: 'BG_AUDIO_PAUSE' }
  | { type: 'BG_TIMER_SELECT'; phase: Exclude<TimerPhase, 'idle'> }
  | { type: 'BG_TIMER_PAUSE' }
  | { type: 'BG_TIMER_RESUME' }
  | { type: 'BG_TIMER_RESET' }
  | { type: 'BG_TIMER_SKIP' }
  | { type: 'BG_TIMER_UPDATE'; patch: Partial<TimerState> }
  | { type: 'BG_OPEN_OPTIONS' }

/** background -> offscreen */
export type OffscreenMessage =
  | { type: 'OFFSCREEN_SYNC'; payload: AudioSnapshot }
  | { type: 'OFFSCREEN_FADE_OUT'; durationMs: number }
  | { type: 'OFFSCREEN_CHIME' }

export type RuntimeMessage = UiMessage | OffscreenMessage | { type: 'AUDIO_LEVELS'; bands: number[] }
