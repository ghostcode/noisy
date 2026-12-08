import { isExtension } from './storage'
import { localEngine, syncLocalAudio } from './audioBridge'
import type { AppState, AudioSnapshot, RuntimeMessage, UiMessage } from '../types'

function canSendMessage(): boolean {
  return (
    isExtension &&
    typeof chrome !== 'undefined' &&
    typeof chrome.runtime?.sendMessage === 'function'
  )
}

export function sendToBackground(message: UiMessage) {
  if (!canSendMessage()) return
  void chrome.runtime.sendMessage(message).catch(() => undefined)
}

export function snapshotOf(state: AppState): AudioSnapshot {
  return {
    levels: state.levels,
    masterVolume: state.masterVolume,
    isPlaying: state.isPlaying,
    oscillation: state.oscillation,
  }
}

export function syncAudio(state: AppState) {
  const snapshot = snapshotOf(state)
  // 网页版没有 background / offscreen，直接驱动主线程引擎
  if (!isExtension) {
    syncLocalAudio(snapshot)
    return
  }
  sendToBackground({ type: 'BG_AUDIO_SYNC', payload: snapshot })
}

/** 频谱数据订阅：扩展走消息，网页版直接订阅主线程引擎 */
export function subscribeMeters(listener: (bands: number[]) => void): () => void {
  const onMessage = typeof chrome === 'undefined' ? undefined : chrome.runtime?.onMessage
  if (isExtension && onMessage && typeof onMessage.addListener === 'function') {
    const handler = (message: RuntimeMessage) => {
      if (message.type === 'AUDIO_LEVELS') listener(message.bands)
    }
    onMessage.addListener(handler)
    return () => onMessage.removeListener(handler)
  }

  const engine = localEngine()
  if (engine) {
    engine.setBandListener(listener)
    return () => engine.setBandListener(null)
  }

  // 兜底：无法创建引擎时给一段演示波形，避免可视化空白
  let frame = 0
  let tick = 0
  const draw = () => {
    tick += 0.05
    const bands = Array.from({ length: 32 }, (_, i) =>
      Math.max(0.02, (0.18 + 0.16 * Math.sin(tick * 1.3 + i * 0.38)) * Math.exp(-i / 44)),
    )
    listener(bands)
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}
