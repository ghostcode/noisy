import type { Playlist } from '../types'

/**
 * 每个播放列表是一组场景化 Combo，点击即可整体替换当前混音。
 * 数值为 0-100 的相对音量，声音来自 XMSLEEP 真实录音库。
 */
export const PLAYLISTS: Playlist[] = [
  {
    id: 'deep-work',
    name: '深度专注',
    en: 'Deep Work',
    description: '把杂音挡在窗外，留一条通往心流的声路。',
    color: '#2f7d6e',
    combos: [
      { id: 'dw-1', name: '雨幕书房', description: '小雨 · 篝火 · 棕噪音', levels: { 'light-rain': 62, campfire: 34, 'brown-noise': 22 } },
      { id: 'dw-2', name: '咖啡角', description: '咖啡厅 · 小雨 · 粉噪音', levels: { cafe: 58, 'light-rain': 32, 'pink-noise': 20 } },
      { id: 'dw-3', name: '静音舱', description: '白噪音 · 风扇 · 车顶雨声', levels: { 'white-noise': 40, 'ceiling-fan': 30, 'rain-on-car-roof': 26 } },
    ],
  },
  {
    id: 'sleep',
    name: '睡眠仪式',
    en: 'Sleep Ritual',
    description: '缓慢、低沉、没有突然的起伏。',
    color: '#5b6b93',
    combos: [
      { id: 'sl-1', name: '夜行列车', description: '火车内 · 棕噪音 · 小雨', levels: { 'inside-a-train': 50, 'brown-noise': 36, 'light-rain': 20 } },
      { id: 'sl-2', name: '远海', description: '海浪 · 粉噪音 · 湖泊', levels: { waves: 64, 'pink-noise': 24, lake: 18 } },
      { id: 'sl-3', name: '夏夜', description: '夏夜虫鸣 · 风声 · 棕噪音', levels: { 'summer-night-insects': 46, wind: 24, 'brown-noise': 30 } },
    ],
  },
  {
    id: 'nature',
    name: '自然疗愈',
    en: 'Nature Healing',
    description: '把城市的音量调低，把自然调回来。',
    color: '#6f8b5b',
    combos: [
      { id: 'na-1', name: '雷雨森林', description: '雷雨 · 丛林 · 河流', levels: { thunderstorm: 44, jungle: 44, river: 34 } },
      { id: 'na-2', name: '清晨溪谷', description: '河流 · 鸟鸣 · 树间风声', levels: { river: 56, birds: 36, 'wind-in-trees': 24 } },
      { id: 'na-3', name: '松林风', description: '风声 · 丛林 · 粉噪音', levels: { wind: 54, jungle: 40, 'pink-noise': 18 } },
    ],
  },
  {
    id: 'writing',
    name: '写作心流',
    en: 'Writing Flow',
    description: '稳定的背景，让文字自己浮现。',
    color: '#a4744a',
    combos: [
      { id: 'wr-1', name: '雨打窗棂', description: '雨落窗台 · 键盘 · 棕噪音', levels: { 'rain-on-windowsill': 60, keyboard: 22, 'brown-noise': 24 } },
      { id: 'wr-2', name: '壁炉夜读', description: '篝火 · 风声 · 粉噪音', levels: { campfire: 54, wind: 26, 'pink-noise': 20 } },
      { id: 'wr-3', name: '安静街角', description: '咖啡厅 · 小雨 · 鸟鸣', levels: { cafe: 44, 'light-rain': 38, birds: 18 } },
    ],
  },
  {
    id: 'city',
    name: '城市漫游',
    en: 'City Drift',
    description: '保留城市的节奏，去掉它的尖锐。',
    color: '#8a6d7a',
    combos: [
      { id: 'ci-1', name: '地铁节拍', description: '地铁站 · 键盘 · 棕噪音', levels: { 'subway-station': 58, keyboard: 18, 'brown-noise': 26 } },
      { id: 'ci-2', name: '午后咖啡', description: '咖啡厅 · 风扇 · 小雨', levels: { cafe: 66, 'ceiling-fan': 22, 'light-rain': 20 } },
      { id: 'ci-3', name: '雨夜街头', description: '车顶雨声 · 火车 · 粉噪音', levels: { 'rain-on-car-roof': 54, train: 30, 'pink-noise': 22 } },
    ],
  },
  {
    id: 'reset',
    name: '短暂重启',
    en: 'Quick Reset',
    description: '五分钟，把注意力重新归零。',
    color: '#6b8a93',
    combos: [
      { id: 're-1', name: '海边呼吸', description: '海浪 · 风声 · 白噪音', levels: { waves: 52, wind: 30, 'white-noise': 16 } },
      { id: 're-2', name: '雨林小憩', description: '丛林 · 河流 · 鸟鸣', levels: { jungle: 48, river: 42, birds: 24 } },
      { id: 're-3', name: '暖炉边', description: '篝火 · 夏夜虫鸣 · 棕噪音', levels: { campfire: 50, 'summer-night-insects': 28, 'brown-noise': 26 } },
    ],
  },
]

export const DEFAULT_LEVELS = { 'light-rain': 58, 'brown-noise': 24, campfire: 20 }

export function findCombo(comboId: string | null) {
  if (!comboId) return null
  for (const playlist of PLAYLISTS) {
    const combo = playlist.combos.find((item) => item.id === comboId)
    if (combo) return { playlist, combo }
  }
  return null
}
