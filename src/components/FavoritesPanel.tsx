import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookmarkSimple, Heart, Trash } from '@phosphor-icons/react'
import { SOUND_MAP } from '../data/sounds'
import { useSoundStore } from '../store/useSoundStore'

export function FavoritesPanel() {
  const favorites = useSoundStore((state) => state.favorites)
  const levels = useSoundStore((state) => state.levels)
  const saveFavorite = useSoundStore((state) => state.saveFavorite)
  const removeFavorite = useSoundStore((state) => state.removeFavorite)
  const applyFavorite = useSoundStore((state) => state.applyFavorite)
  const [name, setName] = useState('')
  const activeCount = Object.keys(levels).length

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:rounded-3xl sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">我的收藏</h3>
          <p className="text-[11px] text-[var(--muted)]">最多保存 12 组声景</p>
        </div>
        <Heart size={18} className="text-[var(--muted)]" />
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          saveFavorite(name)
          setName('')
        }}
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={activeCount ? `为当前的 ${activeCount} 种声音命名` : '先开启几种声音'}
          disabled={!activeCount}
          maxLength={20}
          className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--app-bg)] px-3 py-2 text-xs outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!activeCount}
          className="flex shrink-0 items-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-medium text-white transition-transform active:scale-95 disabled:opacity-45"
        >
          <BookmarkSimple size={14} /> 保存
        </button>
      </form>

      <div className="mt-3 space-y-2">
        <AnimatePresence initial={false}>
          {favorites.length === 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-[var(--surface-2)] px-3 py-4 text-center text-[11px] text-[var(--muted)]">
              还没有收藏。调好一组喜欢的声音后，给它起个名字吧。
            </motion.p>
          )}
          {favorites.map((favorite) => (
            <motion.div
              key={favorite.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="group flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2"
            >
              <button type="button" onClick={() => applyFavorite(favorite)} className="min-w-0 flex-1 text-left">
                <span className="block truncate text-xs font-medium">{favorite.name}</span>
                <span className="block truncate text-[10px] text-[var(--muted)]">
                  {Object.entries(favorite.levels)
                    .map(([id, value]) => `${SOUND_MAP[id as keyof typeof SOUND_MAP]?.name ?? id} ${value}`)
                    .join(' · ')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => removeFavorite(favorite.id)}
                aria-label={`删除${favorite.name}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] opacity-70 transition-opacity hover:bg-[var(--surface-2)] group-hover:opacity-100"
              >
                <Trash size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}
