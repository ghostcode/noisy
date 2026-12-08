import { AmbientEngine } from '../audio/engine'
import { isExtension } from './storage'
import type { AudioSnapshot } from '../types'

let engine: AmbientEngine | null = null

/**
 * 网页版在主线程直接运行混音引擎；扩展里音频跑在 offscreen 文档，
 * 页面上下文不创建引擎，避免与后台播放重复出声。
 */
export function localEngine(): AmbientEngine | null {
  if (isExtension) return null
  if (!engine) engine = new AmbientEngine()
  return engine
}

export function syncLocalAudio(snapshot: AudioSnapshot) {
  localEngine()?.sync(snapshot)
}
