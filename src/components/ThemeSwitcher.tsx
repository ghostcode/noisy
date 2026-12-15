import { useSoundStore } from '../store/useSoundStore'
import type { ThemeId } from '../types'

const THEMES: Array<{ id: ThemeId; label: string; color: string }> = [
  { id: 'sage', label: '苔绿', color: '#2f7d6e' },
  { id: 'dusk', label: '暮紫', color: '#6c6392' },
  { id: 'ocean', label: '海蓝', color: '#2f7080' },
  { id: 'sand', label: '暖砂', color: '#9a7047' },
]

export function ThemeSwitcher({ showLabel = false }: { showLabel?: boolean }) {
  const theme = useSoundStore((state) => state.theme)
  const setTheme = useSoundStore((state) => state.setTheme)

  return (
    <div className="flex items-center gap-2" role="group" aria-label="界面配色">
      {THEMES.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-pressed={theme === item.id}
          title={item.label}
          onClick={() => setTheme(item.id)}
          className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span
            className={`block h-3.5 w-3.5 rounded-full border-2 transition-transform ${theme === item.id ? 'scale-110 border-[var(--surface)] ring-2' : 'border-transparent opacity-60 hover:opacity-100'}`}
            style={{ backgroundColor: item.color, ['--tw-ring-color' as string]: item.color }}
          />
          {showLabel && <span className="hidden text-[11px] text-[var(--muted)] sm:inline">{item.label}</span>}
        </button>
      ))}
    </div>
  )
}
