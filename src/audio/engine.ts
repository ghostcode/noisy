import { SOUND_MAP, SOUNDS } from '../data/sounds'
import type { AudioSnapshot, SoundId } from '../types'

interface Layer {
  id: SoundId
  element: HTMLAudioElement
  source: MediaElementAudioSourceNode
  output: GainNode
  base: number
  phase: number
  disposed: boolean
}

const BAND_COUNT = 32

/** 网页版可把音频托管到 CDN：指向 audio 目录本身，例如 https://cdn.example.com/noisy/audio */
const AUDIO_BASE = (import.meta.env.VITE_AUDIO_BASE ?? '').replace(/\/+$/, '')

/** 把声音元信息里的路径转成当前运行环境可加载的 URL */
function resolveAudioUrl(src: string): string {
  // 扩展内走 chrome-extension:// 绝对地址
  if (typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
    return chrome.runtime.getURL(src.replace(/^\//, ''))
  }
  // 网页版可指定外部音频根目录，src 形如 /audio/nature/river.ogg
  if (AUDIO_BASE) return `${AUDIO_BASE}/${src.replace(/^\/?audio\//, '')}`
  return src
}

/**
 * 真实录音混音引擎。
 * 每个声音用一个 HTMLAudioElement 循环播放，经 MediaElementSource 接入 Web Audio 图，
 * 支持独立音量、渐入渐出、Oscillation、频谱上报与后台 offscreen 播放。
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private compressor: DynamicsCompressorNode | null = null
  private analyser: AnalyserNode | null = null
  private readonly layers = new Map<SoundId, Layer>()
  private snapshot: AudioSnapshot = {
    levels: {},
    masterVolume: 78,
    isPlaying: false,
    oscillation: true,
  }
  private meterTimer: number | null = null
  private oscillationTimer: number | null = null
  private suspendTimer: number | null = null
  private meterData = new Uint8Array(64)
  private bandListener: ((bands: number[]) => void) | null = null

  private get context(): AudioContext {
    if (!this.ctx) throw new Error('AudioContext is not initialized')
    return this.ctx
  }

  /** 创建音频图，只在第一次播放时执行 */
  private ensure() {
    if (this.ctx) return
    const ctx = new AudioContext({ latencyHint: 'playback' })
    const master = ctx.createGain()
    master.gain.value = 0
    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -12
    compressor.knee.value = 20
    compressor.ratio.value = 3
    compressor.attack.value = 0.02
    compressor.release.value = 0.3
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 128
    analyser.smoothingTimeConstant = 0.82
    this.meterData = new Uint8Array(analyser.frequencyBinCount)

    master.connect(compressor)
    compressor.connect(analyser)
    analyser.connect(ctx.destination)

    this.ctx = ctx
    this.master = master
    this.compressor = compressor
    this.analyser = analyser

    this.meterTimer = window.setInterval(() => this.publishMeters(), 90)
    this.oscillationTimer = window.setInterval(() => this.applyOscillation(), 180)
  }

  private buildLayer(id: SoundId): Layer {
    const ctx = this.context
    const meta = SOUND_MAP[id]
    const element = new Audio()
    element.src = resolveAudioUrl(meta.src)
    element.loop = true
    element.preload = 'auto'
    element.crossOrigin = 'anonymous'
    const source = ctx.createMediaElementSource(element)
    const output = ctx.createGain()
    output.gain.value = 0
    source.connect(output)
    output.connect(this.master!)

    const layer: Layer = {
      id,
      element,
      source,
      output,
      base: 0,
      phase: Math.random() * Math.PI * 2,
      disposed: false,
    }
    // 音频加载失败时静默降级，不影响其它层
    element.addEventListener('error', () => {
      if (!layer.disposed) output.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
    })
    return layer
  }

  private disposeLayer(id: SoundId) {
    const layer = this.layers.get(id)
    if (!layer) return
    layer.disposed = true
    try {
      layer.element.pause()
      layer.element.removeAttribute('src')
      layer.element.load()
      layer.source.disconnect()
      layer.output.disconnect()
    } catch {
      // 已断开的节点忽略
    }
    this.layers.delete(id)
  }

  /** 用最新状态对齐音频图 */
  sync(snapshot: AudioSnapshot) {
    this.snapshot = snapshot
    // 网页版首屏尚未播放时不必提前创建 AudioContext（会被自动播放策略挂起）
    if (!this.ctx && !snapshot.isPlaying) return
    this.ensure()
    const ctx = this.context

    if (snapshot.isPlaying) {
      if (this.suspendTimer !== null) {
        window.clearTimeout(this.suspendTimer)
        this.suspendTimer = null
      }
      void ctx.resume()
    }

    SOUNDS.forEach((sound) => {
      const level = snapshot.levels[sound.id] ?? 0
      const effective = snapshot.isPlaying ? level : 0
      if (effective > 0) {
        let layer = this.layers.get(sound.id)
        if (!layer || layer.disposed) {
          layer = this.buildLayer(sound.id)
          this.layers.set(sound.id, layer)
          // 从 0 渐入，避免突然出现
          layer.output.gain.setValueAtTime(0, ctx.currentTime)
        }
        layer.base = (level / 100) * sound.baseGain
        const wobble = this.oscillationFactor(layer)
        layer.output.gain.setTargetAtTime(layer.base * wobble, ctx.currentTime, 0.18)
        if (layer.element.paused) {
          void layer.element.play().catch(() => undefined)
        }
      } else {
        this.disposeLayer(sound.id)
      }
    })

    const masterTarget = snapshot.isPlaying ? (snapshot.masterVolume / 100) * 0.92 : 0
    this.master!.gain.setTargetAtTime(masterTarget, ctx.currentTime, 0.12)

    if (!snapshot.isPlaying) {
      this.layers.forEach((layer) => layer.element.pause())
      if (this.suspendTimer === null) {
        this.suspendTimer = window.setTimeout(() => {
          this.suspendTimer = null
          if (!this.snapshot.isPlaying && this.ctx?.state === 'running') void this.ctx.suspend()
        }, 900)
      }
    }
  }

  /** Oscillation：各层缓慢起伏，避免长时间听感疲劳 */
  private oscillationFactor(layer: Layer): number {
    if (!this.snapshot.oscillation) return 1
    const t = Date.now() / 1000
    return 0.86 + 0.14 * Math.sin(t * 0.11 + layer.phase)
  }

  private applyOscillation() {
    if (!this.snapshot.oscillation || !this.ctx) return
    const now = this.ctx.currentTime
    this.layers.forEach((layer) => {
      if (layer.disposed) return
      layer.output.gain.setTargetAtTime(layer.base * this.oscillationFactor(layer), now, 0.4)
    })
  }

  private publishMeters() {
    if (!this.analyser || !this.snapshot.isPlaying) {
      this.reportBands(new Array(BAND_COUNT).fill(0))
      return
    }
    this.analyser.getByteFrequencyData(this.meterData)
    const bands: number[] = []
    for (let i = 0; i < BAND_COUNT; i += 1) {
      const from = Math.floor((i / BAND_COUNT) * this.meterData.length * 0.72)
      const to = Math.max(from + 1, Math.floor(((i + 1) / BAND_COUNT) * this.meterData.length * 0.72))
      let sum = 0
      for (let j = from; j < to; j += 1) sum += this.meterData[j]
      bands.push(Math.min(1, (sum / (to - from) / 255) * 1.45))
    }
    this.reportBands(bands)
  }

  /** 网页版直接在主线程订阅频谱；扩展内仍通过消息发给 UI */
  setBandListener(listener: ((bands: number[]) => void) | null) {
    this.bandListener = listener
  }

  private reportBands(bands: number[]) {
    this.bandListener?.(bands)
    if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) return
    void chrome.runtime.sendMessage({ type: 'AUDIO_LEVELS', bands }).catch(() => undefined)
  }

  /** 计时器结束时缓慢淡出，不立刻改变 UI 状态 */
  fadeOut(durationMs: number) {
    if (!this.ctx || !this.master) return
    const now = this.ctx.currentTime
    const seconds = Math.max(0.2, durationMs / 1000)
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(this.master.gain.value, now)
    this.master.gain.linearRampToValueAtTime(0, now + seconds)
    window.setTimeout(() => {
      this.layers.forEach((layer) => layer.element.pause())
      if (this.ctx?.state === 'running') void this.ctx.suspend()
    }, durationMs + 120)
  }

  /** 计时结束提示音，走 master 之后的链路 */
  chime() {
    this.ensure()
    const ctx = this.context
    if (ctx.state === 'suspended') void ctx.resume()
    const at = ctx.currentTime
    ;[0, 0.22, 0.46].forEach((delay, index) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = [660, 880, 990][index]
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, at + delay)
      gain.gain.exponentialRampToValueAtTime(0.12, at + delay + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + delay + 0.7)
      osc.connect(gain)
      gain.connect(this.compressor!)
      osc.start(at + delay)
      osc.stop(at + delay + 0.75)
    })
  }

  dispose() {
    if (this.meterTimer !== null) window.clearInterval(this.meterTimer)
    if (this.oscillationTimer !== null) window.clearInterval(this.oscillationTimer)
    if (this.suspendTimer !== null) window.clearTimeout(this.suspendTimer)
    SOUNDS.forEach((sound) => this.disposeLayer(sound.id))
    void this.ctx?.close()
    this.ctx = null
    this.bandListener = null
  }
}
