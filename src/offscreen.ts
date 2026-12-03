import { AmbientEngine } from './audio/engine'
import { readState } from './lib/storage'
import { snapshotOf } from './lib/messaging'
import type { OffscreenMessage, RuntimeMessage } from './types'

const engine = new AmbientEngine()

chrome.runtime?.onMessage?.addListener((message: RuntimeMessage) => {
  if (!message.type.startsWith('OFFSCREEN_')) return
  const audioMessage = message as OffscreenMessage
  switch (audioMessage.type) {
    case 'OFFSCREEN_SYNC':
      engine.sync(audioMessage.payload)
      break
    case 'OFFSCREEN_FADE_OUT':
      engine.fadeOut(audioMessage.durationMs)
      break
    case 'OFFSCREEN_CHIME':
      engine.chime()
      break
  }
})

// 浏览器重启后若仍处于播放状态，尝试恢复声景
void readState().then((state) => {
  if (state.isPlaying) engine.sync(snapshotOf(state))
})
