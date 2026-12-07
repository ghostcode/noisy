import { useEffect, useRef } from 'react'
import { subscribeMeters } from '../lib/messaging'

interface Props {
  className?: string
  barWidth?: number
  gap?: number
}

/** 由 offscreen 音频分析器驱动的实时频谱可视化 */
export function Visualizer({ className = '', barWidth = 3, gap = 3 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const target = useRef<number[]>(Array(32).fill(0))
  const current = useRef<number[]>(Array(32).fill(0))

  useEffect(() => subscribeMeters((bands) => { target.current = bands }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frame = 0
    let width = 0
    let height = 0

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * ratio))
      canvas.height = Math.max(1, Math.floor(height * ratio))
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const draw = () => {
      const accent = getComputedStyle(canvas).getPropertyValue('--accent').trim() || '#2f7d6e'
      ctx.clearRect(0, 0, width, height)
      const count = Math.max(1, Math.floor(width / (barWidth + gap)))
      const actualGap = gap
      const totalWidth = count * barWidth + (count - 1) * actualGap
      const startX = (width - totalWidth) / 2

      // 平滑状态数组需覆盖所有柱子；否则多出的下标会是 undefined，
      // 与 0.78 相乘得到 NaN，导致后半段柱子完全不绘制（波形只占一半）。
      if (current.current.length < count) {
        current.current = Array.from({ length: count }, (_, i) => current.current[i] ?? 0)
      }

      for (let i = 0; i < count; i += 1) {
        const sourceIndex = Math.floor((i / count) * target.current.length)
        const goal = target.current[sourceIndex] ?? 0
        const prev = Number.isFinite(current.current[i]) ? current.current[i] : 0
        current.current[i] = prev * 0.78 + goal * 0.22
        const value = current.current[i]
        // 保留基础高度，让整行都看得到波形；高频段不会缩成看不见的细线
        const baseHeight = Math.max(3, height * 0.14)
        const barHeight = Math.max(baseHeight, value * height * 0.92)
        const x = startX + i * (barWidth + actualGap)
        const y = height - barHeight
        ctx.globalAlpha = 0.34 + value * 0.66
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [barWidth, gap])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
