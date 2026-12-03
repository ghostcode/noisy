import { useEffect, useState } from 'react'

export function useCountdown(endAt: number | null, running: boolean, remainingMs: number) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!running) return
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [running, endAt])

  const remaining = running && endAt ? Math.max(0, endAt - now) : remainingMs
  const totalSeconds = Math.ceil(remaining / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const label = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return { remaining, label, minutes, seconds }
}
