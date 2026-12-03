import {
  Bird,
  CloudLightning,
  CloudRain,
  Coffee,
  Drop,
  Fan,
  Fire,
  Keyboard,
  Moon,
  Train,
  Tree,
  Waveform,
  Waves,
  WaveSquare,
  WaveTriangle,
  Wind,
  type Icon,
} from '@phosphor-icons/react'
import type { SoundId } from '../types'

const ICONS: Record<SoundId, Icon> = {
  rain: CloudRain,
  storm: CloudLightning,
  wind: Wind,
  ocean: Waves,
  stream: Drop,
  forest: Tree,
  birds: Bird,
  night: Moon,
  fireplace: Fire,
  fan: Fan,
  keyboard: Keyboard,
  cafe: Coffee,
  train: Train,
  white: Waveform,
  pink: WaveTriangle,
  brown: WaveSquare,
}

interface Props {
  id: SoundId
  size?: number
  className?: string
}

export function SoundIcon({ id, size = 20, className }: Props) {
  const IconComponent = ICONS[id]
  return <IconComponent size={size} weight="duotone" className={className} aria-hidden="true" />
}
