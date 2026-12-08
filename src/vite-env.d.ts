/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 网页版音频根地址（指向 audio 目录），留空则使用同源 /audio */
  readonly VITE_AUDIO_BASE?: string
}
