import { isExtension } from './storage'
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
  sendToBackground({ type: 'BG_AUDIO_SYNC', payload: snapshotOf(state) })
}

/** 频谱数据订阅；本地预览时生成一段演示波形 */
export function subscribeMeters(listener: (bands: number[]) => void): () => void {
  const onMessage = typeof chrome === 'undefined' ? undefined : chrome.runtime?.onMessage
  if (isExtension && onMessage && typeof onMessage.addListener === 'function') {
    const handler = (message: RuntimeMessage) => {
      if (message.type === 'AUDIO_LEVELS') listener(message.bands)
    }
    onMessage.addListener(handler)
    return () => onMessage.removeListener(handler)
  }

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
