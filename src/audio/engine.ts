import { SOUNDS } from '../data/sounds'
import type { AudioSnapshot, SoundId } from '../types'

type NoiseColor = 'white' | 'pink' | 'brown'

interface Layer {
  id: SoundId
  output: GainNode
  base: number
  phase: number
  canceled: Array<() => void>
  disposed: boolean
}

interface ToneOptions {
  freq: number
  endFreq?: number
  duration: number
  gain: number
  type?: OscillatorType
  delay?: number
}

interface BurstOptions {
  duration: number
  gain: number
  color?: NoiseColor
  filter?: BiquadFilterType
  freq?: number
  q?: number
  attack?: number
  delay?: number
  loop?: boolean
}

const BUFFER_SECONDS = 8
const BAND_COUNT = 32

/**
 * 纯 Web Audio 程序化声景引擎。
 * 不依赖任何音频文件，所有声音都在浏览器端实时合成。
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private compressor: DynamicsCompressorNode | null = null
  private analyser: AnalyserNode | null = null
  private buffers: Record<NoiseColor, AudioBuffer> | null = null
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
    compressor.threshold.value = -14
    compressor.knee.value = 18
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
    this.buffers = {
      white: this.createNoiseBuffer('white'),
      pink: this.createNoiseBuffer('pink'),
      brown: this.createNoiseBuffer('brown'),
    }

    this.meterTimer = window.setInterval(() => this.publishMeters(), 90)
    this.oscillationTimer = window.setInterval(() => this.applyOscillation(), 180)
  }

  private createNoiseBuffer(color: NoiseColor): AudioBuffer {
    const ctx = this.context
    const length = Math.floor(ctx.sampleRate * BUFFER_SECONDS)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)

    if (color === 'white') {
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
      return buffer
    }

    if (color === 'pink') {
      // Paul Kellet 的粉噪音近似滤波器
      let b0 = 0
      let b1 = 0
      let b2 = 0
      let b3 = 0
      let b4 = 0
      let b5 = 0
      let b6 = 0
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.969 * b2 + white * 0.153852
        b3 = 0.8665 * b3 + white * 0.3104856
        b4 = 0.55 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.016898
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
        b6 = white * 0.115926
      }
      return buffer
    }

    let last = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.5
    }
    return buffer
  }

  private filterNode(type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
    const node = this.context.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = q
    return node
  }

  private gainNode(value: number): GainNode {
    const node = this.context.createGain()
    node.gain.value = value
    return node
  }

  private noiseSource(color: NoiseColor): AudioBufferSourceNode {
    const ctx = this.context
    const source = ctx.createBufferSource()
    source.buffer = this.buffers![color]
    source.loop = true
    return source
  }

  private startNoise(source: AudioBufferSourceNode) {
    source.start(0, Math.random() * (BUFFER_SECONDS / 2))
  }

  private lfo(frequency: number, min: number, max: number, target: AudioParam): OscillatorNode {
    const ctx = this.context
    const osc = ctx.createOscillator()
    osc.frequency.value = frequency
    const depth = this.gainNode((max - min) / 2)
    target.value = (max + min) / 2
    osc.connect(depth)
    depth.connect(target)
    osc.start()
    return osc
  }

  private repeat(layer: Layer, minMs: number, maxMs: number, run: () => void) {
    let handle = 0
    const tick = () => {
      if (layer.disposed) return
      run()
      handle = window.setTimeout(tick, minMs + Math.random() * (maxMs - minMs))
    }
    handle = window.setTimeout(tick, Math.random() * maxMs)
    layer.canceled.push(() => window.clearTimeout(handle))
  }

  private tone(layer: Layer, options: ToneOptions) {
    const ctx = this.context
    const at = ctx.currentTime + (options.delay ?? 0)
    const osc = ctx.createOscillator()
    osc.type = options.type ?? 'sine'
    osc.frequency.setValueAtTime(options.freq, at)
    if (options.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), at + options.duration)
    }
    const envelope = this.gainNode(0.0001)
    envelope.gain.setValueAtTime(0.0001, at)
    envelope.gain.exponentialRampToValueAtTime(options.gain, at + Math.min(0.02, options.duration / 3))
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + options.duration)
    osc.connect(envelope)
    envelope.connect(layer.output)
    osc.start(at)
    osc.stop(at + options.duration + 0.05)
  }

  private burst(layer: Layer, options: BurstOptions) {
    const ctx = this.context
    const at = ctx.currentTime + (options.delay ?? 0)
    const source = this.noiseSource(options.color ?? 'white')
    source.loop = options.loop ?? false
    const envelope = this.gainNode(0.0001)
    envelope.gain.setValueAtTime(0.0001, at)
    envelope.gain.exponentialRampToValueAtTime(options.gain, at + (options.attack ?? 0.012))
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + options.duration)

    let tail: AudioNode = source
    if (options.filter) {
      const node = this.filterNode(options.filter, options.freq ?? 1000, options.q ?? 1)
      source.connect(node)
      tail = node
    }
    tail.connect(envelope)
    envelope.connect(layer.output)
    source.start(at, Math.random() * (BUFFER_SECONDS / 2))
    source.stop(at + options.duration + 0.05)
  }

  private birdCall(layer: Layer) {
    const notes = 2 + Math.floor(Math.random() * 3)
    const base = 1900 + Math.random() * 1500
    for (let i = 0; i < notes; i += 1) {
      const delay = i * (0.1 + Math.random() * 0.06)
      const freq = base * (0.92 + Math.random() * 0.18)
      this.tone(layer, {
        freq,
        endFreq: freq * (1.18 + Math.random() * 0.3),
        duration: 0.09 + Math.random() * 0.05,
        gain: 0.12 + Math.random() * 0.07,
        delay,
      })
    }
  }

  private buildLayer(id: SoundId): Layer {
    const output = this.gainNode(0)
    output.connect(this.master!)
    const layer: Layer = {
      id,
      output,
      base: 0,
      phase: Math.random() * Math.PI * 2,
      canceled: [],
      disposed: false,
    }

    switch (id) {
      case 'rain': {
        // 宽而平的雨幕：白噪带通做嘶声，棕噪补低频雨幕厚度
        const hiss = this.noiseSource('white')
        const high = this.filterNode('highpass', 300)
        const low = this.filterNode('lowpass', 8500)
        const hissGain = this.gainNode(0.62)
        hiss.connect(high).connect(low).connect(hissGain).connect(output)
        const body = this.noiseSource('brown')
        const bodyLow = this.filterNode('lowpass', 280)
        const bodyGain = this.gainNode(0.3)
        body.connect(bodyLow).connect(bodyGain).connect(output)
        this.startNoise(hiss)
        this.startNoise(body)
        layer.canceled.push(() => { hiss.stop(); body.stop() })
        this.repeat(layer, 380, 1100, () => {
          this.burst(layer, {
            color: 'white',
            filter: 'bandpass',
            freq: 1200 + Math.random() * 1800,
            q: 1.1,
            duration: 0.03,
            gain: 0.05,
            attack: 0.003,
          })
        })
        break
      }
      case 'storm': {
        // 雨幕底噪 + 低频雷声，雷声只用滤波噪声，不用合成正弦波
        const rain = this.noiseSource('white')
        const rainHigh = this.filterNode('highpass', 350)
        const rainLow = this.filterNode('lowpass', 5000)
        const rainGain = this.gainNode(0.2)
        rain.connect(rainHigh).connect(rainLow).connect(rainGain).connect(output)
        const rumble = this.noiseSource('brown')
        const rumbleLow = this.filterNode('lowpass', 200)
        const rumbleGain = this.gainNode(0.2)
        rumble.connect(rumbleLow).connect(rumbleGain).connect(output)
        this.startNoise(rain)
        this.startNoise(rumble)
        layer.canceled.push(() => { rain.stop(); rumble.stop() })
        // 雷声约 5–12 秒一次，单次余音缩短，避免频繁触发后连成持续轰鸣
        this.repeat(layer, 5000, 12000, () => {
          this.burst(layer, { color: 'brown', filter: 'lowpass', freq: 110, q: 0.7, duration: 4.2, gain: 0.9, attack: 0.9 })
          this.burst(layer, { color: 'brown', filter: 'lowpass', freq: 60, q: 0.6, duration: 5, gain: 0.45, attack: 1.4, delay: 0.25 })
        })
        break
      }
      case 'wind': {
        // 粉噪主体 + 少量白噪高频气流，截止频率缓慢扫动
        const source = this.noiseSource('pink')
        const low = this.filterNode('lowpass', 700, 0.7)
        const gain = this.gainNode(0.42)
        source.connect(low).connect(gain).connect(output)
        const air = this.noiseSource('white')
        const airBand = this.filterNode('bandpass', 1800, 0.5)
        const airGain = this.gainNode(0.1)
        air.connect(airBand).connect(airGain).connect(output)
        this.startNoise(source)
        this.startNoise(air)
        const sweep = this.lfo(0.08, 220, 1200, low.frequency)
        const swell = this.lfo(0.055, 0.22, 0.62, gain.gain)
        layer.canceled.push(() => { source.stop(); air.stop(); sweep.stop(); swell.stop() })
        break
      }
      case 'ocean': {
        // 潮汐：粉噪带通 + 棕噪低频托底，缓慢涌动
        const source = this.noiseSource('pink')
        const high = this.filterNode('highpass', 90)
        const low = this.filterNode('lowpass', 900)
        const gain = this.gainNode(0.48)
        source.connect(high).connect(low).connect(gain).connect(output)
        const body = this.noiseSource('brown')
        const bodyLow = this.filterNode('lowpass', 180)
        const bodyGain = this.gainNode(0.15)
        body.connect(bodyLow).connect(bodyGain).connect(output)
        this.startNoise(source)
        this.startNoise(body)
        const swell = this.lfo(0.08, 0.1, 0.88, gain.gain)
        const shift = this.lfo(0.06, 500, 1300, low.frequency)
        layer.canceled.push(() => { source.stop(); body.stop(); swell.stop(); shift.stop() })
        break
      }
      case 'stream': {
        // 河流：中频水流 + 高频细碎水花 + 低频水体，加湍流起伏与气泡水滴
        const source = this.noiseSource('white')
        const band = this.filterNode('bandpass', 950, 0.6)
        const gain = this.gainNode(0.28)
        source.connect(band).connect(gain).connect(output)
        const sparkle = this.noiseSource('white')
        const sparkleBand = this.filterNode('bandpass', 2600, 0.9)
        const sparkleGain = this.gainNode(0.1)
        sparkle.connect(sparkleBand).connect(sparkleGain).connect(output)
        const body = this.noiseSource('brown')
        const bodyLow = this.filterNode('lowpass', 320)
        const bodyGain = this.gainNode(0.14)
        body.connect(bodyLow).connect(bodyGain).connect(output)
        this.startNoise(source)
        this.startNoise(sparkle)
        this.startNoise(body)
        // 水流频率与音量缓慢起伏，避免恒定嘶声；细碎水花也跟着闪动
        const sweep = this.lfo(0.32, 760, 1260, band.frequency)
        const swell = this.lfo(0.45, 0.38, 0.62, gain.gain)
        const shimmer = this.lfo(0.9, 0.09, 0.24, sparkleGain.gain)
        layer.canceled.push(() => {
          source.stop(); sparkle.stop(); body.stop()
          sweep.stop(); swell.stop(); shimmer.stop()
        })
        this.repeat(layer, 130, 420, () => {
          // 清脆水滴：噪声爆发 + 上滑正弦，模拟气泡冒出水面
          const freq = 1400 + Math.random() * 1800
          this.burst(layer, {
            color: 'white', filter: 'bandpass', freq, q: 1.6,
            duration: 0.07, gain: 0.9, attack: 0.002,
          })
          if (Math.random() > 0.45) {
            this.tone(layer, {
              freq, endFreq: freq * 1.45, duration: 0.055,
              gain: 0.1, type: 'sine', delay: 0.008,
            })
          }
        })
        break
      }
      case 'forest': {
        // 树叶摩擦 + 轻微风声，比纯粉噪更接近林间底噪
        const source = this.noiseSource('pink')
        const low = this.filterNode('lowpass', 1800)
        const gain = this.gainNode(0.3)
        source.connect(low).connect(gain).connect(output)
        const leaves = this.noiseSource('white')
        const leavesBand = this.filterNode('bandpass', 1900, 0.5)
        const leavesGain = this.gainNode(0.08)
        leaves.connect(leavesBand).connect(leavesGain).connect(output)
        this.startNoise(source)
        this.startNoise(leaves)
        const breeze = this.lfo(0.07, 0.2, 0.44, gain.gain)
        layer.canceled.push(() => { source.stop(); leaves.stop(); breeze.stop() })
        this.repeat(layer, 3500, 9000, () => this.birdCall(layer))
        break
      }
      case 'birds': {
        this.repeat(layer, 1400, 4600, () => this.birdCall(layer))
        break
      }
      case 'night': {
        // 夏夜底噪 + 蟋蟀三连音
        const source = this.noiseSource('pink')
        const low = this.filterNode('lowpass', 360)
        const gain = this.gainNode(0.32)
        source.connect(low).connect(gain).connect(output)
        const body = this.noiseSource('brown')
        const bodyLow = this.filterNode('lowpass', 150)
        const bodyGain = this.gainNode(0.12)
        body.connect(bodyLow).connect(bodyGain).connect(output)
        this.startNoise(source)
        this.startNoise(body)
        layer.canceled.push(() => { source.stop(); body.stop() })
        this.repeat(layer, 700, 2000, () => {
          const freq = 3800 + Math.random() * 900
          for (let i = 0; i < 3; i += 1) {
            this.tone(layer, { freq, duration: 0.04, gain: 0.12, delay: i * 0.095, type: 'sine' })
          }
        })
        break
      }
      case 'fireplace': {
        const source = this.noiseSource('brown')
        const low = this.filterNode('lowpass', 440)
        const gain = this.gainNode(0.5)
        source.connect(low).connect(gain).connect(output)
        this.startNoise(source)
        layer.canceled.push(() => source.stop())
        this.repeat(layer, 70, 320, () => {
          this.burst(layer, {
            color: 'white',
            filter: 'bandpass',
            freq: 1500 + Math.random() * 3500,
            q: 1.2,
            duration: 0.025 + Math.random() * 0.06,
            gain: 0.12 + Math.random() * 0.2,
            attack: 0.004,
          })
        })
        break
      }
      case 'fan': {
        // 风扇：低频气流 + 稳定电机嗡鸣，减弱慢速颤动
        const source = this.noiseSource('brown')
        const low = this.filterNode('lowpass', 320)
        const gain = this.gainNode(0.4)
        source.connect(low).connect(gain).connect(output)
        const air = this.noiseSource('pink')
        const airBand = this.filterNode('bandpass', 450, 0.6)
        const airGain = this.gainNode(0.18)
        air.connect(airBand).connect(airGain).connect(output)
        const hum = this.context.createOscillator()
        hum.type = 'sine'
        hum.frequency.value = 82
        const humGain = this.gainNode(0.035)
        hum.connect(humGain).connect(output)
        this.startNoise(source)
        this.startNoise(air)
        hum.start()
        const tremolo = this.lfo(0.3, 0.34, 0.48, gain.gain)
        layer.canceled.push(() => { source.stop(); air.stop(); hum.stop(); tremolo.stop() })
        break
      }
      case 'white': {
        // 全频段平坦白噪音，只保留极轻的高频柔化
        const source = this.noiseSource('white')
        const low = this.filterNode('lowpass', 18000)
        const gain = this.gainNode(0.5)
        source.connect(low).connect(gain).connect(output)
        this.startNoise(source)
        layer.canceled.push(() => source.stop())
        break
      }
      case 'pink': {
        const source = this.noiseSource('pink')
        const gain = this.gainNode(0.55)
        source.connect(gain).connect(output)
        this.startNoise(source)
        layer.canceled.push(() => source.stop())
        break
      }
      case 'brown': {
        // 棕噪音：保留更多中低频厚度，不过度闷
        const source = this.noiseSource('brown')
        const low = this.filterNode('lowpass', 800)
        const gain = this.gainNode(0.6)
        source.connect(low).connect(gain).connect(output)
        this.startNoise(source)
        layer.canceled.push(() => source.stop())
        break
      }
      case 'cafe': {
        // 房间底噪：压低并收窄，避免像海浪一样缓慢涌动
        const rumble = this.noiseSource('brown')
        const low = this.filterNode('lowpass', 420)
        const rumbleGain = this.gainNode(0.3)
        rumble.connect(low).connect(rumbleGain).connect(output)
        this.startNoise(rumble)

        // 多层人声频段，用接近说话节奏的 2–5Hz 起伏代替慢速 waves
        const voices = [
          { freq: 420, q: 1.4, gain: 0.24, rate: 2.1 },
          { freq: 850, q: 1.6, gain: 0.2, rate: 3.4 },
          { freq: 1500, q: 1.8, gain: 0.16, rate: 4.7 },
        ]
        const voiceNodes: Array<AudioBufferSourceNode | OscillatorNode> = [rumble]
        voices.forEach((voice) => {
          const source = this.noiseSource('pink')
          const band = this.filterNode('bandpass', voice.freq, voice.q)
          const gain = this.gainNode(voice.gain * 0.5)
          source.connect(band).connect(gain).connect(output)
          this.startNoise(source)
          voiceNodes.push(source, this.lfo(voice.rate, voice.gain * 0.12, voice.gain, gain.gain))
        })
        layer.canceled.push(() => voiceNodes.forEach((node) => node.stop()))

        // 更频繁的杯碟碰撞声，提供明确的咖啡馆线索
        this.repeat(layer, 2200, 6200, () => {
          const base = 1700 + Math.random() * 900
          this.tone(layer, { freq: base, duration: 0.16, gain: 0.16, type: 'sine' })
          this.tone(layer, { freq: base * 1.5, duration: 0.1, gain: 0.08, delay: 0.012 })
          if (Math.random() > 0.6) {
            this.burst(layer, {
              color: 'white',
              filter: 'highpass',
              freq: 2600,
              duration: 0.03,
              gain: 0.14,
              attack: 0.002,
              delay: 0.02,
            })
          }
        })
        break
      }
      case 'train': {
        // 老式列车：行进隆隆声 + 沉重的“哐嘡”过轨撞击
        const source = this.noiseSource('brown')
        const low = this.filterNode('lowpass', 220)
        const gain = this.gainNode(0.28)
        source.connect(low).connect(gain).connect(output)
        const air = this.noiseSource('pink')
        const airBand = this.filterNode('bandpass', 420, 0.5)
        const airGain = this.gainNode(0.07)
        air.connect(airBand).connect(airGain).connect(output)
        this.startNoise(source)
        this.startNoise(air)
        layer.canceled.push(() => { source.stop(); air.stop() })
        // 慢速列车节奏，约 1 秒一对；“哐”是低频闷撞，“嘡”是中频金属回弹
        this.repeat(layer, 980, 1080, () => {
          // 哐：棕噪闷撞 + 低频车体震动
          this.burst(layer, {
            color: 'brown', filter: 'lowpass', freq: 190, q: 0.7,
            duration: 0.16, gain: 1.1, attack: 0.004,
          })
          this.tone(layer, {
            freq: 130, endFreq: 60, duration: 0.14, gain: 0.5, type: 'triangle',
          })
          // 嘡：金属回弹 + 短暂金属泛音余韵
          this.burst(layer, {
            color: 'white', filter: 'bandpass', freq: 480, q: 1.8,
            duration: 0.18, gain: 0.6, attack: 0.004, delay: 0.26,
          })
          this.tone(layer, {
            freq: 210, endFreq: 120, duration: 0.12, gain: 0.28, delay: 0.26, type: 'triangle',
          })
          this.burst(layer, {
            color: 'white', filter: 'bandpass', freq: 1100, q: 3,
            duration: 0.34, gain: 0.16, attack: 0.02, delay: 0.27,
          })
        })
        break
      }
      case 'keyboard': {
        this.repeat(layer, 170, 650, () => {
          // 短促的高频敲击 + 一点低频键帽厚度，避免只剩几乎听不见的咔嗒
          this.burst(layer, {
            color: 'white',
            filter: 'highpass',
            freq: 2000,
            duration: 0.055,
            gain: 0.7,
            attack: 0.002,
          })
          this.tone(layer, { freq: 170, endFreq: 90, duration: 0.05, gain: 0.18, type: 'triangle' })
          if (Math.random() > 0.7) {
            this.burst(layer, {
              color: 'white',
              filter: 'highpass',
              freq: 2200,
              duration: 0.05,
              gain: 0.45,
              attack: 0.002,
              delay: 0.08,
            })
          }
        })
        break
      }
    }

    return layer
  }

  private disposeLayer(id: SoundId) {
    const layer = this.layers.get(id)
    if (!layer) return
    layer.disposed = true
    layer.canceled.forEach((cancel) => cancel())
    const now = this.context.currentTime
    layer.output.gain.cancelScheduledValues(now)
    layer.output.gain.setTargetAtTime(0, now, 0.08)
    window.setTimeout(() => {
      try { layer.output.disconnect() } catch { /* 已断开 */ }
    }, 500)
    this.layers.delete(id)
  }

  private applyOscillation() {
    if (!this.ctx || !this.snapshot.isPlaying) return
    const now = this.ctx.currentTime
    this.layers.forEach((layer) => {
      let modulation = 1
      if (this.snapshot.oscillation) {
        const speed = 0.09 + (SOUNDS.findIndex((item) => item.id === layer.id) % 5) * 0.019
        modulation = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(now * speed + layer.phase))
      }
      layer.output.gain.setTargetAtTime(layer.base * modulation, now, 0.25)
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

  private reportBands(bands: number[]) {
    if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) return
    void chrome.runtime.sendMessage({ type: 'AUDIO_LEVELS', bands }).catch(() => undefined)
  }

  /** 用最新状态对齐音频图 */
  sync(snapshot: AudioSnapshot) {
    this.snapshot = snapshot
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
        if (!layer) {
          layer = this.buildLayer(sound.id)
          this.layers.set(sound.id, layer)
        }
        layer.base = (level / 100) * sound.baseGain
        layer.output.gain.setTargetAtTime(layer.base, ctx.currentTime, 0.12)
      } else {
        this.disposeLayer(sound.id)
      }
    })

    const masterTarget = snapshot.isPlaying ? (snapshot.masterVolume / 100) * 0.92 : 0
    this.master!.gain.setTargetAtTime(masterTarget, ctx.currentTime, 0.12)

    if (!snapshot.isPlaying && this.suspendTimer === null) {
      this.suspendTimer = window.setTimeout(() => {
        this.suspendTimer = null
        if (!this.snapshot.isPlaying && this.ctx?.state === 'running') void this.ctx.suspend()
      }, 900)
    }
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
  }
}
