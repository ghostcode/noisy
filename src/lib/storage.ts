import { DEFAULT_STATE, STORAGE_KEY } from '../store/defaults'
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

/**
 * 统一存储层：扩展内用 chrome.storage.local（跨 popup / options / service worker），
 * 普通浏览器或 API 不可用时降级到 localStorage。
 */
export async function readState(): Promise<AppState> {
  const area = storageArea()
  if (area) {
    const data = await area.get(STORAGE_KEY)
    return { ...DEFAULT_STATE, ...(data[STORAGE_KEY] as Partial<AppState> | undefined) }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<AppState>) }
  } catch { /* 忽略损坏的本地数据 */ }
  return structuredClone(DEFAULT_STATE)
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
