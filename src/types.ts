export type SoundId =
  | 'river' | 'waves' | 'campfire' | 'wind'
  | 'howling-wind' | 'wind-in-trees' | 'waterfall' | 'walk-in-snow'
  | 'walk-on-leaves' | 'walk-on-gravel' | 'droplets' | 'jungle'
  | 'field' | 'lake' | 'light-rain' | 'heavy-rain'
  | 'rain-on-car-roof' | 'rain-on-umbrella' | 'rain-on-tent' | 'rain-on-leaves'
  | 'rain-on-raincoat' | 'rain-on-windowsill' | 'rain-on-wooden-house' | 'thunderstorm'
  | 'rain-while-driving' | 'rain-on-empty-street' | 'drizzle' | 'rain-on-eaves'
  | 'heavy-rain-on-glass' | 'birds' | 'seagulls' | 'crickets'
  | 'wolf' | 'owl' | 'frog' | 'dog-barking'
  | 'horse-gallop' | 'cat-purring' | 'crows' | 'whale'
  | 'beehive' | 'woodpecker' | 'chickens' | 'cows'
  | 'sheep' | 'highway' | 'road' | 'ambulance-siren'
  | 'busy-street' | 'crowd' | 'traffic' | 'fireworks'
  | 'cafe' | 'airport' | 'church' | 'temple'
  | 'construction-site' | 'underwater' | 'crowded-bar' | 'night-village'
  | 'subway-station' | 'office' | 'supermarket' | 'carousel'
  | 'laboratory' | 'laundry-room' | 'restaurant' | 'library'
  | 'kitchen' | 'train' | 'inside-a-train' | 'airplane'
  | 'submarine' | 'sailboat' | 'rowing-boat' | 'keyboard'
  | 'typewriter' | 'paper' | 'clock' | 'wind-chimes'
  | 'singing-bowl' | 'ceiling-fan' | 'dryer' | 'slide-projector'
  | 'boiling-water' | 'bubbles' | 'tuning-radio' | 'morse-code'
  | 'washing-machine' | 'vinyl-effect' | 'windshield-wipers' | 'ear-cleaning-1'
  | 'ear-cleaning-2' | 'guitar' | 'light-piano' | 'guzheng'
  | 'elegant-piano' | 'meditation-harp' | 'daydream' | 'fan'
  | 'white-noise' | 'pink-noise' | 'brown-noise' | 'study'
  | 'eating-chips' | 'piano' | 'summer-night-insects' | 'rain-on-awning'
  | 'light-rain-with-wind' | 'streaming-rain' | 'bright-rain' | 'rain-on-ceiling'
  | 'dripping-eaves'

export type SoundLevels = Partial<Record<SoundId, number>>

export type SoundGroup = 'nature' | 'rain' | 'animals' | 'urban' | 'places' | 'transport' | 'things' | 'noise'

export type Tone = 'mint' | 'sky' | 'sand' | 'clay' | 'slate'

export interface SoundMeta {
  id: SoundId
  name: string
  en: string
  group: SoundGroup
  tone: Tone
  description: string
  /** 本地音频路径（ogg） */
  src: string
  /** 响度归一化增益 */
  baseGain: number
  /** 是否无缝循环 */
  seamless: boolean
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
  | { type: 'BG_TIMER_RESUME'; audio?: { levels: SoundLevels } }
  | { type: 'BG_TIMER_RESET' }
  | { type: 'BG_TIMER_SKIP' }
  | { type: 'BG_TIMER_UPDATE'; patch: Partial<TimerState>; resetCountdown?: boolean }
  | { type: 'BG_OPEN_OPTIONS' }

/** background -> offscreen */
export type OffscreenMessage =
  | { type: 'OFFSCREEN_SYNC'; payload: AudioSnapshot }
  | { type: 'OFFSCREEN_FADE_OUT'; durationMs: number }
  | { type: 'OFFSCREEN_CHIME' }

export type RuntimeMessage = UiMessage | OffscreenMessage | { type: 'AUDIO_LEVELS'; bands: number[] }
