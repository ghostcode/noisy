import { DEFAULT_STATE, LEGACY_STORAGE_KEY, STORAGE_KEY } from '../store/defaults'
import type { AppState } from '../types'

type Listener = (state: AppState) => void

const runtime = typeof chrome !== 'undefined' ? chrome.runtime : undefined
export const isExtension = Boolean(runtime?.id)

function storageArea(): chrome.storage.StorageArea | undefined {
  // 某些上下文（例如未授予 storage 权限的页面或被其他脚本改写的 chrome 对象）
  // 虽然有 runtime.id，但没有 storage，这里必须再判断一次，避免抛出
  // "Cannot read properties of undefined (reading 'local')"。
  if (typeof chrome === 'undefined' || !chrome.storage) return undefined
  return chrome.storage.local
}

/** 旧版本只迁移用户设置；声音层级、场景选中态与计时运行态一律不恢复。 */
function legacySettings(state: Partial<AppState>): Partial<AppState> {
  const patch: Partial<AppState> = {}
  if (state.favorites !== undefined) patch.favorites = state.favorites
  if (state.theme !== undefined) patch.theme = state.theme
  if (state.masterVolume !== undefined) patch.masterVolume = state.masterVolume
  if (state.oscillation !== undefined) patch.oscillation = state.oscillation
  if (state.timer !== undefined) {
    const t = state.timer
    // 只保留用户可配置的时长/开关；阶段、运行状态、剩余时间一律用默认值，
    // 否则旧版的 idle 阶段会覆盖「默认选中专注」。
    patch.timer = {
      ...structuredClone(DEFAULT_STATE.timer),
      focusMinutes: t.focusMinutes ?? DEFAULT_STATE.timer.focusMinutes,
      breakMinutes: t.breakMinutes ?? DEFAULT_STATE.timer.breakMinutes,
      longBreakMinutes: t.longBreakMinutes ?? DEFAULT_STATE.timer.longBreakMinutes,
      sessionsBeforeLongBreak: t.sessionsBeforeLongBreak ?? DEFAULT_STATE.timer.sessionsBeforeLongBreak,
      completedSessions: t.completedSessions ?? DEFAULT_STATE.timer.completedSessions,
      autoStart: t.autoStart ?? DEFAULT_STATE.timer.autoStart,
      showInTab: t.showInTab ?? DEFAULT_STATE.timer.showInTab,
    }
  }
  return patch
}

/**
 * 把历史数据里残留的 idle 阶段统一校正为默认的「专注」。
 * 所有读取入口都经过这里，后台 service worker 与 UI 拿到的一定是合法阶段。
 */
export function normalizeTimer(state: AppState): AppState {
  const timer = state.timer
  const valid = timer?.phase === 'focus' || timer?.phase === 'shortBreak' || timer?.phase === 'longBreak'
  if (valid) return state
  return {
    ...state,
    timer: {
      ...structuredClone(DEFAULT_STATE.timer),
      ...(timer ?? {}),
      phase: 'focus',
      running: false,
      endAt: null,
      remainingMs: (timer?.focusMinutes ?? DEFAULT_STATE.timer.focusMinutes) * 60_000,
    },
  }
}

/**
 * 统一存储层：扩展内用 chrome.storage.local（跨 popup / options / service worker），
 * 普通浏览器或 API 不可用时降级到 localStorage。
 */
export async function readState(): Promise<AppState> {
  const area = storageArea()
  let state = structuredClone(DEFAULT_STATE)
  if (area) {
    const data = await area.get([STORAGE_KEY, LEGACY_STORAGE_KEY])
    const stored = data[STORAGE_KEY] as Partial<AppState> | undefined
    const legacy = data[LEGACY_STORAGE_KEY] as Partial<AppState> | undefined
    if (stored) state = { ...DEFAULT_STATE, ...stored }
    else if (legacy) state = { ...DEFAULT_STATE, ...legacySettings(legacy) }
  } else {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        state = { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<AppState>) }
      } else {
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY)
        if (legacyRaw) state = { ...DEFAULT_STATE, ...legacySettings(JSON.parse(legacyRaw) as Partial<AppState>) }
      }
    } catch { /* 忽略损坏的本地数据，回退到默认状态 */ }
  }
  return normalizeTimer(state)
}

export async function writeState(state: AppState): Promise<void> {
  const area = storageArea()
  if (area) {
    await area.set({ [STORAGE_KEY]: state })
    return
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch { /* 隐私模式下可能不可写 */ }
}

export async function patchPersisted(patch: Partial<AppState>): Promise<AppState> {
  const current = await readState()
  const next = { ...current, ...patch }
  await writeState(next)
  return next
}

export function subscribeStorage(listener: Listener): () => void {
  const changed = typeof chrome === 'undefined' ? undefined : chrome.storage?.onChanged
  if (changed) {
    const handler = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes[STORAGE_KEY]?.newValue) {
        listener({ ...DEFAULT_STATE, ...(changes[STORAGE_KEY].newValue as Partial<AppState>) })
      }
    }
    changed.addListener(handler)
    return () => changed.removeListener(handler)
  }
  const handler = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return
    try {
      listener({ ...DEFAULT_STATE, ...(JSON.parse(event.newValue) as Partial<AppState>) })
    } catch { /* 忽略 */ }
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
