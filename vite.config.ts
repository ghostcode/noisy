import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { rm } from 'node:fs/promises'

/** 版本号单一来源：package.json（发版时与 tauri.conf.json / Cargo.toml / manifest.json 保持一致） */
const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8')) as { version: string }

/** Chrome 扩展（MV3）多入口 */
const EXTENSION_INPUT = {
  popup: resolve(__dirname, 'popup.html'),
  options: resolve(__dirname, 'options.html'),
  offscreen: resolve(__dirname, 'offscreen.html'),
  background: resolve(__dirname, 'src/background.ts'),
}

export default defineConfig(({ mode }) => {
  const web = mode === 'web'
  const skipAudio = web && process.env.SKIP_AUDIO === '1'

  const webCleanup: Plugin = {
    name: 'noisy-web-cleanup',
    apply: 'build',
    async closeBundle() {
      const out = resolve(__dirname, 'dist-web')
      // 网页版不需要扩展清单
      await rm(resolve(out, 'manifest.json'), { force: true })
      // 音频外置（CDN）时移除本地音频，让部署体积降到 1MB 以内
      if (skipAudio) {
        await rm(resolve(out, 'audio'), { recursive: true, force: true })
        if (!process.env.VITE_AUDIO_BASE) {
          console.warn('[noisy] SKIP_AUDIO=1 但未设置 VITE_AUDIO_BASE，网页版将没有声音。')
        }
      }
    },
  }

  return {
    // 构建时注入应用版本号，扩展 / 网页版 / 桌面端三形态统一读取 __APP_VERSION__
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    plugins: web ? [react(), tailwindcss(), webCleanup] : [react(), tailwindcss()],
    build: {
      target: 'es2022',
      // 网页版输出到 dist-web，扩展继续输出 dist，互不覆盖
      outDir: web ? 'dist-web' : 'dist',
      // 网页版含 113 个音频，清空目录会触发沙箱批量删除保护；改为覆盖写入
      emptyOutDir: !web,
      rollupOptions: {
        input: web ? { index: resolve(__dirname, 'index.html') } : EXTENSION_INPUT,
        output: {
          entryFileNames: '[name].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
        },
      },
    },
  }
})
