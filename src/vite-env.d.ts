/// <reference types="vite/client" />

/** 构建时由 vite.config.ts 从 package.json 注入的应用版本号 */
declare const __APP_VERSION__: string

interface ImportMetaEnv {
  /** 网页版音频根地址（指向 audio 目录），留空则使用同源 /audio */
  readonly VITE_AUDIO_BASE?: string
}
