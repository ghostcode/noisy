import type { SoundId, SoundMeta } from '../types'

export const SOUNDS: SoundMeta[] = [
  { id: 'rain', name: '细雨', en: 'Rain', group: 'nature', tone: 'sky', description: '落在窗沿的连绵雨幕', baseGain: 0.62 },
  { id: 'storm', name: '雷雨', en: 'Thunder', group: 'nature', tone: 'slate', description: '远方翻滚的雷声与雨', baseGain: 0.55 },
  { id: 'wind', name: '风声', en: 'Wind', group: 'nature', tone: 'mint', description: '穿过林梢的低频气流', baseGain: 0.5 },
  { id: 'ocean', name: '海浪', en: 'Ocean', group: 'nature', tone: 'sky', description: '一波一波的潮汐呼吸', baseGain: 0.68 },
  { id: 'stream', name: '溪流', en: 'Stream', group: 'nature', tone: 'mint', description: '石间跳动的水声', baseGain: 0.58 },
  { id: 'forest', name: '森林', en: 'Forest', group: 'nature', tone: 'mint', description: '树叶摩擦与远处鸟鸣', baseGain: 0.46 },
  { id: 'birds', name: '鸟鸣', en: 'Birds', group: 'nature', tone: 'sand', description: '清晨此起彼伏的啁啾', baseGain: 0.38 },
  { id: 'night', name: '虫鸣', en: 'Night', group: 'nature', tone: 'slate', description: '夏夜草丛里的蟋蟀', baseGain: 0.34 },
  { id: 'fireplace', name: '壁炉', en: 'Fireplace', group: 'indoor', tone: 'clay', description: '木柴燃烧与偶然爆裂', baseGain: 0.5 },
  { id: 'fan', name: '风扇', en: 'Fan', group: 'indoor', tone: 'slate', description: '匀速转动的柔和嗡鸣', baseGain: 0.44 },
  { id: 'keyboard', name: '键盘', en: 'Keyboard', group: 'indoor', tone: 'sand', description: '不规则的轻快敲击', baseGain: 0.3 },
  { id: 'cafe', name: '咖啡馆', en: 'Café', group: 'urban', tone: 'clay', description: '模糊人声与杯碟碰撞', baseGain: 0.48 },
  { id: 'train', name: '列车', en: 'Train', group: 'urban', tone: 'slate', description: '车厢摇晃与轨道节拍', baseGain: 0.52 },
  { id: 'white', name: '白噪音', en: 'White', group: 'noise', tone: 'sand', description: '全频段均匀遮蔽噪声', baseGain: 0.28 },
  { id: 'pink', name: '粉噪音', en: 'Pink', group: 'noise', tone: 'clay', description: '更柔和的低频衰减', baseGain: 0.34 },
  { id: 'brown', name: '棕噪音', en: 'Brown', group: 'noise', tone: 'slate', description: '深沉温暖的低频底噪', baseGain: 0.4 },
]

export const SOUND_MAP = Object.fromEntries(SOUNDS.map((sound) => [sound.id, sound])) as Record<SoundId, SoundMeta>

export const GROUP_LABELS: Record<SoundMeta['group'], string> = {
  nature: '自然',
  indoor: '室内',
  urban: '城市',
  noise: '噪音频谱',
}

export const SOUND_GROUPS: SoundMeta['group'][] = ['nature', 'indoor', 'urban', 'noise']
