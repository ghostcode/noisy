import type { Playlist } from '../types'

/**
 * 每个播放列表是一组场景化 Combo，点击即可整体替换当前混音。
 * 数值为 0-100 的相对音量。
 */
export const PLAYLISTS: Playlist[] = [
  {
    id: 'deep-work',
    name: '深度专注',
    en: 'Deep Work',
    description: '把杂挡在窗外，留一条通往心流的声路。',
    color: '#2f7d6e',
    combos: [
      { id: 'dw-1', name: '雨幕书房', description: '细雨 · 壁炉 · 棕噪音', levels: { rain: 68, fireplace: 32, brown: 24 } },
      { id: 'dw-2', name: '咖啡角', description: '咖啡馆 · 细雨 · 粉噪音', levels: { cafe: 58, rain: 34, pink: 22 } },
      { id: 'dw-3', name: '静音舱', description: '白噪音 · 风扇 · 细雨', levels: { white: 42, fan: 30, rain: 26 } },
    ],
  },
  {
    id: 'sleep',
    name: '睡眠仪式',
    en: 'Sleep Ritual',
    description: '缓慢、低沉、没有突然的起伏。',
    color: '#5b6b93',
    combos: [
      { id: 'sl-1', name: '夜航列车', description: '列车 · 棕噪音 · 细雨', levels: { train: 52, brown: 38, rain: 22 } },
      { id: 'sl-2', name: '远海', description: '海浪 · 粉噪音 · 风扇', levels: { ocean: 66, pink: 26, fan: 18 } },
      { id: 'sl-3', name: '夏夜', description: '虫鸣 · 风声 · 棕噪音', levels: { night: 48, wind: 26, brown: 32 } },
    ],
  },
  {
    id: 'nature',
    name: '自然疗愈',
    en: 'Nature Healing',
    description: '把城市的音量调低，把自然调回来。',
    color: '#6f8b5b',
    combos: [
      { id: 'na-1', name: '雷雨森林', description: '雷雨 · 森林 · 溪流', levels: { storm: 44, forest: 46, stream: 34 } },
      { id: 'na-2', name: '清晨溪谷', description: '溪流 · 鸟鸣 · 风声', levels: { stream: 58, birds: 38, wind: 24 } },
      { id: 'na-3', name: '松林风', description: '风声 · 森林 · 粉噪音', levels: { wind: 56, forest: 42, pink: 18 } },
    ],
  },
  {
    id: 'writing',
    name: '写作心流',
    en: 'Writing Flow',
    description: '稳定的背景，让文字自己浮现。',
    color: '#a4744a',
    combos: [
      { id: 'wr-1', name: '雨打窗棂', description: '细雨 · 键盘 · 棕噪音', levels: { rain: 62, keyboard: 24, brown: 26 } },
      { id: 'wr-2', name: '壁炉夜读', description: '壁炉 · 风声 · 粉噪音', levels: { fireplace: 56, wind: 28, pink: 22 } },
      { id: 'wr-3', name: '安静街角', description: '咖啡馆 · 细雨 · 鸟鸣', levels: { cafe: 46, rain: 40, birds: 20 } },
    ],
  },
  {
    id: 'city',
    name: '城市漫游',
    en: 'City Drift',
    description: '保留城市的节奏，去掉它的尖锐。',
    color: '#8a6d7a',
    combos: [
      { id: 'ci-1', name: '地铁节拍', description: '列车 · 键盘 · 棕噪音', levels: { train: 64, keyboard: 18, brown: 28 } },
      { id: 'ci-2', name: '午后咖啡', description: '咖啡馆 · 风扇 · 细雨', levels: { cafe: 68, fan: 22, rain: 20 } },
      { id: 'ci-3', name: '雨夜街头', description: '细雨 · 列车 · 粉噪音', levels: { rain: 58, train: 32, pink: 24 } },
    ],
  },
  {
    id: 'reset',
    name: '短暂重启',
    en: 'Quick Reset',
    description: '五分钟，把注意力重新归零。',
    color: '#6b8a93',
    combos: [
      { id: 're-1', name: '海边呼吸', description: '海浪 · 风声 · 白噪音', levels: { ocean: 54, wind: 32, white: 18 } },
      { id: 're-2', name: '雨林小憩', description: '森林 · 溪流 · 鸟鸣', levels: { forest: 50, stream: 44, birds: 26 } },
      { id: 're-3', name: '暖炉边', description: '壁炉 · 虫鸣 · 棕噪音', levels: { fireplace: 52, night: 30, brown: 28 } },
    ],
  },
]

export const DEFAULT_LEVELS = { rain: 62, brown: 28, fireplace: 22 }

export function findCombo(comboId: string | null) {
  if (!comboId) return null
  for (const playlist of PLAYLISTS) {
    const combo = playlist.combos.find((item) => item.id === comboId)
    if (combo) return { playlist, combo }
  }
  return null
}
