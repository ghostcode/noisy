# noisy · 白噪音混音室

一个参考 [Noisli](https://www.noisli.com/playlists) 场景化播放列表思路的白噪音应用，内置 [XMSLEEP](https://github.com/Tosencen/XMSLEEP) 开源项目的 **113 种真实环境音录音**。

同一套代码可产出三种形态：

- **Chrome 扩展（MV3）**：声音随扩展本地打包，完全离线可用，支持工具栏倒计时与系统通知。
- **桌面客户端（Tauri）**：Windows / macOS / Linux 原生窗口，113 种音频随安装包打包，完全离线。
- **网页版**：直接部署到 Vercel 等静态托管，浏览器打开即用，音频在主线程播放。

![网页版界面](noisy-web.png)

![弹出层界面](noisy-popup.png)

## 功能

- **113 种真实录音**：来自 XMSLEEP 开源声音库，分 8 类——自然（15）、雨声（21）、动物（16）、城市（7）、场所（17）、交通（6）、物品（25）、噪音（6）。含河流、海浪、篝火、雷雨、咖啡厅、火车、白 / 粉 / 棕噪音等。
- **搜索与分类筛选**：按名称、英文名、ID 搜索声音，按分类快速切换。
- **自由混音**：每层声音独立音量、主音量、Oscillation 缓慢起伏；按实测响度归一化，各声音音量平衡。
- **场景播放列表**：深度专注、睡眠仪式、自然疗愈、写作心流、城市漫游、短暂重启，共 6 组，每组 3 个预设 Combo，一键替换整套混音。
- **收藏**：保存当前混音，最多 12 组。
- **实时可视化**：32 段频谱驱动 Canvas 波形；扩展由 offscreen 音频层上报，网页版直接分析主线程音频图。
- **番茄钟**：专注 / 短休 / 长休，默认选中「专注」、手动点「开始」才计时；可选自动进入下一阶段；结束前 4.2 秒声音渐隐并播放提示音。扩展额外支持工具栏图标显示剩余时间与系统通知。
- **4 套主题**：苔绿、暮紫、海蓝、暖砂。
- **键盘快捷键（仅扩展）**：`Ctrl/⌘ + Shift + Y` 打开混音室，`Ctrl/⌘ + Shift + P` 播放 / 暂停。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 扩展 | Chrome Extension Manifest V3 |
| 桌面客户端 | Tauri 2（Rust + 系统 WebView2/WebKit） |
| 前端 | React 19 + TypeScript + Vite 7 |
| 样式 | Tailwind CSS v4 |
| 状态 | Zustand + `chrome.storage.local`（网页版降级到 `localStorage`） |
| 动效 / 图标 | Framer Motion + Phosphor Icons |
| 音频 | HTMLAudioElement + Web Audio (`MediaElementSource`)，播放 XMSLEEP 的 113 种 ogg 录音（约 120MB） |

## 三种构建

```bash
npm install

npm run build:ext      # → dist/        Chrome 扩展
npm run build:web      # → dist-web/    网页版
npm run build:desktop  # → src-tauri/target/release/bundle/  桌面客户端
```

三者共用组件、状态与混音引擎，差异只在运行位置：

| | Chrome 扩展 | 桌面客户端 | 网页版 |
| --- | --- | --- | --- |
| 音频运行位置 | offscreen 文档 | 页面主线程 | 页面主线程 |
| 状态存储 | `chrome.storage.local` | `localStorage` | `localStorage` |
| 关闭窗口后继续播放 | 支持 | 不支持 | 不支持 |
| 快捷键 / 工具栏倒计时 / 系统通知 | 支持 | 不显示 | 不显示 |
| 音频来源 | 扩展内随包 | 安装包内随包（离线） | 同源 / CDN |

### 桌面客户端（Tauri）

```bash
npm run dev:desktop    # 开发模式：Vite + 原生窗口热更新
npm run build:desktop  # 打安装包（exe / msi / dmg / AppImage 视平台而定）
```

- 窗口默认 1280×880，最小尺寸 **400×600**；窄于 1024px 时主界面自动从三栏切换为单列堆叠（头部主题切换在窄屏收成圆点）。
- 需要先装 [Tauri 前置依赖](https://tauri.app/start/prerequisites/)；Windows 需 MSVC 生成工具 + WebView2（多数 Win10/11 已预装）。
- 构建前会自动执行 `npm run build:web`，把网页产物（含 113 种音频）作为前端资源打进客户端，因此**安装后完全离线可用**，无需 CDN。
- 产物在 `src-tauri/target/release/bundle/`：Windows 为 `.msi` 与 `.exe` 安装器，macOS 为 `.dmg` / `.app`，Linux 为 `.deb` / `.AppImage`。
- 因含约 120MB 音频，安装包体积较大；这是离线可用的代价。若想减小体积，可先把音频外置到 CDN，再构建客户端（客户端会按需从网络加载）。
- 默认 `targets: "all"`，Windows 会同时产出 MSI 和 NSIS 安装包。若 MSI 打包因 WiX 下载失败（网络问题），可用 `npm run build:desktop:nsis` 只打 NSIS 的 `setup.exe`。
- 实测产物：`Noisy_1.0.0_x64-setup.exe`（约 121MB），文件名带版本号；安装/运行后界面与网页版一致，音频随包离线可用。
- 版本号展示：构建时由 `vite.config.ts` 从 `package.json` 注入 `__APP_VERSION__`，应用页头标题旁显示 `v1.0.0` 徽章（扩展 / 网页版 / 桌面端一致）；桌面端窗口标题由 `src-tauri/src/lib.rs` 读取 `Cargo.toml` 版本设为 `Noisy v1.0.0 - 白噪音混音室`，`src/lib/desktop.ts` 在页面加载后再同步一次作为兜底（网页 / 扩展环境自动跳过）。
- 客户端与安装器图标：源文件为 `src-tauri/icons/icon-source.svg`（与界面 BrandMark 同一套「五根声波柱」符号，渐变墨绿底 + 声场涟漪 + 高光柱体）；改完源文件后用无头 Chrome 渲染出 `icon-source.png`（1024×1024，透明底），再执行 `npx tauri icon src-tauri/icons/icon-source.png -o src-tauri/icons` 重新生成 ico/icns 全套尺寸。`bundle.windows.nsis.installerIcon` 与 `uninstallerIcon` 均指向 `icons/icon.ico`，安装包与卸载程序使用同一图标。
- 安装向导配图：`src-tauri/installer/sidebar.bmp`（164×314，欢迎页/完成页左侧品牌图）与 `header.bmp`（150×57，安装步骤/卸载页顶部横条）由同目录 `sidebar.html` / `header.html` 渲染并转 24 位 BMP 得到，`tauri.conf.json` 的 `headerImage`、`uninstallerHeaderImage`、`sidebarImage` 已引用。安装器窗口与标题栏图标同样取自 `icons/icon.ico`。

### 加载扩展

`npm run build:ext` 后：

1. 打开 `chrome://extensions`
2. 开启右上角「开发者模式」
3. 点击「加载已解压的扩展程序」，选择项目里的 `dist/` 目录

### 部署到 Vercel

仓库已包含 `vercel.json`：构建命令 `npm run build:web`，产物目录 `dist-web`。

> **重要**：音频共约 120MB，而 Vercel Hobby 计划用 CLI 部署时源文件上限为 **100MB**。因此有两种部署方式。

**方式一：音频随包（用 Git 集成部署）**

把仓库连接到 Vercel，构建产物会包含 `dist-web/audio`（121MB）。适合直接连 Git 仓库自动部署；不要用 CLI 上传这种大产物。

**方式二：音频外置（推荐，CLI / Git 都稳定）**

1. 把 `public/audio` 上传到任意可公开访问的静态托管或 CDN（Cloudflare R2、对象存储、jsDelivr 等）。
2. 在 Vercel 项目的环境变量里设置：
   - `SKIP_AUDIO=1` —— 构建时不再拷贝本地音频
   - `VITE_AUDIO_BASE=https://你的域名/audio` —— 指向 audio 目录本身
3. 重新部署，产物约 **0.7MB**。

本地验证：

```bash
# macOS / Linux
SKIP_AUDIO=1 VITE_AUDIO_BASE=https://cdn.example.com/audio npm run build:web

# Windows PowerShell
$env:SKIP_AUDIO=1; $env:VITE_AUDIO_BASE="https://cdn.example.com/audio"; npm run build:web
```

`VITE_AUDIO_BASE` 只影响网页版；扩展内始终通过 `chrome.runtime.getURL` 读取随包音频。

### 单页宣传网站（中英文）

`landing/` 是独立的中英文单页宣传站，纯静态、无构建、无依赖，可直接部署到 Vercel（与上面的应用部署是两个不同的项目）。

```text
landing/
├── index.html          # 单页结构（中文为默认静态内容）
├── styles.css          # 品牌墨绿极简样式、响应式、动效
├── app.js              # zh/en 字典、语言切换、Web Audio 试听预览
├── vercel.json         # 静态资源缓存头
└── assets/             # brand.svg（品牌图标）、app-preview.png（应用界面截图）
```

- **双语**：`app.js` 内的 `I18N.zh` / `I18N.en` 字典覆盖页面全部 `data-i18n` 键；**默认显示中文**（不跟随浏览器语言），语言偏好只读写 `localStorage` 的 `noisy-landing-lang`，切换时不改写地址栏 URL；并同步 `<html lang>`、`<title>`、description 与 og 标签，无刷新切换。
- **试听预览**：声音库区块的「白 / 粉 / 棕噪音」由 Web Audio 实时合成（零资源、离线可用），仅作交互预览，页面已明确说明应用内是 113 种真实录音。
- **网页版地址**：`landing/app.js` 顶部的 `CONFIG.appUrl` 已设为 `https://noisy.zhuxinyong.com`，Hero 次按钮与「网页版」卡片均指向该应用；若换成自己的域名，改这一处即可。留空时按钮会引导到本仓库的 Vercel 部署说明。
- **下载链接永远最新**：桌面端直链统一为 `https://github.com/ghostcode/noisy/releases/latest/download/Noisy_x64-setup.exe`（固定文件名别名，由 Release workflow 随每次发版自动上传），Release 页面链接为 `https://github.com/ghostcode/noisy/releases/latest`；以后升级版本无需改动宣传站。

**部署到 Vercel**：新建项目导入本仓库 → **Root Directory** 设为 `landing` → Framework Preset 选 `Other`，Build Command 与 Output Directory 留空 → Deploy。Vercel 会读取 `landing/vercel.json`，直接托管 `index.html`；`assets/` 走一年强缓存。也可用 CLI：

```bash
cd landing && vercel --prod
```

> 根目录的 `vercel.json` 属于**应用本体**（构建 `dist-web`）；Root Directory 设为 `landing` 时不会读到它。宣传站体积仅约 200KB，不受 Vercel Hobby 的 100MB CLI 源文件限制。

### 发布到 GitHub Release

仓库自带 `.github/workflows/release.yml`：推送 `v*` tag 时自动在 `windows-latest` 上构建 NSIS 安装包并创建 Release。

发版前把版本号同步改到 4 个文件：`package.json`、`src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml`、`public/manifest.json`，再打并推送 `vX.Y.Z` tag：

```bash
git tag -a v1.0.0 -m "Noisy 1.0.0"
git push origin v1.0.0
```

或在 Actions 页手动运行 **Release desktop installer**，填入已有 tag 重跑失败的发布。

| 环节 | 说明 |
| --- | --- |
| 版本校验 | 校验 tag（`vX.Y.Z`）与 `tauri.conf.json`、`package.json`、`Cargo.toml`、`public/manifest.json` 的 `version` 一致，不一致直接失败 |
| 依赖 | `npm ci`（Node 22）、`dtolnay/rust-toolchain@stable`、`Swatinem/rust-cache` 缓存 `src-tauri/target` |
| 音频 | 校验 `public/audio` 有 113 个 ogg；CI **不能**设置 `SKIP_AUDIO` / `VITE_AUDIO_BASE`，否则安装包无声音 |
| 构建 | `npm run build:desktop:nsis`，由 `beforeBuildCommand` 自动执行 `npm run build:web`；`--bundles nsis` 避开 MSI 的 WiX 下载 |
| 产物 | 版本化安装包 `Noisy_<版本>_x64-setup.exe` + `.sha256`；同时复制一份固定名别名 `Noisy_x64-setup.exe` + `.sha256`，供 `/releases/latest/download/Noisy_x64-setup.exe` 永久指向最新版 |
| 上传 | `softprops/action-gh-release` 上传上述 `*.exe` 与 `*.sha256`，自动生成 release notes（需 `permissions: contents: write`） |

> 安装包约 121MB，**不要提交进仓库**（git 单文件上限 100MB）；Release asset 上限 2GB。安装包未做代码签名，用户首次运行会遇到 Windows SmartScreen 提示。
>
> 历史版本若缺少固定名别名（`Noisy_x64-setup.exe`），可在 Actions 页手动运行 **Backfill latest installer alias**（`.github/workflows/alias-release-asset.yml`），填入 tag 即可把该版本安装包复制一份为别名上传，无需重新构建。

### 开发模式

```bash
npm run dev
```

- `http://localhost:5173/` — 网页版（含真实音频播放与频谱）
- `http://localhost:5173/popup.html` — 弹出层界面
- `http://localhost:5173/options.html` — 扩展设置页界面

普通浏览器环境下没有 `chrome.*` API，状态会自动降级到 `localStorage`，音频由主线程引擎播放。

### 可用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run typecheck` | 仅运行 TypeScript 类型检查 |
| `npm run build` | 等同 `build:ext` |
| `npm run build:ext` | 类型检查 + Chrome 扩展构建（`dist/`） |
| `npm run build:web` | 类型检查 + 网页版构建（`dist-web/`） |
| `npm run dev:desktop` | 启动 Tauri 开发窗口（热更新） |
| `npm run build:desktop` | 构建桌面客户端安装包（全平台 target） |
| `npm run build:desktop:nsis` | 仅打 Windows NSIS `setup.exe` |
| `npm run preview` | 预览扩展产物 |
| `npm run preview:web` | 预览网页版产物 |

扩展图标由 `scripts/generate_icons.py` 生成（纯 Python 标准库）；桌面端与安装包图标源文件在 `src-tauri/icons/icon-source.svg` / `icon-source.png`。

## 项目结构

```text
.
├── public/manifest.json        # 扩展 MV3 清单、权限、快捷键
├── public/audio/               # 113 种 ogg 音频（按 8 类分目录，约 120MB）
├── index.html                  # 网页版入口
├── popup.html / options.html   # 扩展入口页面
├── offscreen.html              # 承载持续音频播放的 offscreen 文档
├── vercel.json                 # 应用本体：Vercel 构建与缓存配置
├── landing/                    # 中英文单页宣传站（纯静态，独立部署到 Vercel）
│   ├── index.html / styles.css / app.js / vercel.json
│   └── assets/                 # 品牌图标与应用界面截图
├── .github/workflows/release.yml # 推 v* tag 自动打 NSIS 包并发布 Release
├── src-tauri/                  # Tauri 桌面客户端壳（Rust）
│   ├── tauri.conf.json         # 窗口、打包、前端资源配置
│   ├── src/                    # Rust 入口与插件注册
│   ├── capabilities/           # 窗口权限
│   ├── installer/              # 安装向导配图（bmp + html 源文件）
│   └── icons/                  # 客户端/安装包图标（源文件 icon-source.svg / .png）
├── scripts/generate_icons.py   # 图标生成器
└── src/
    ├── audio/engine.ts         # 混音引擎（独立音量、渐入渐出、Oscillation、频谱）
    ├── lib/audioBridge.ts      # 网页版主线程引擎单例
    ├── background.ts           # service worker：offscreen 生命周期、alarms、通知、快捷键
    ├── offscreen.ts            # 扩展的 offscreen 音频层与频谱上报
    ├── web.tsx                 # 网页版入口脚本
    ├── components/             # 界面组件（声音网格、播放列表、计时器、主题切换等）
    ├── data/                   # 声音元信息与场景播放列表
    ├── hooks/                  # 倒计时 hook
    ├── lib/                    # 存储、消息通信、音频桥接
    ├── store/                  # Zustand store 与默认状态
    └── styles.css              # 主题变量与全局样式
```

## 实现要点

- **为什么用 offscreen document**：MV3 的 service worker 会被回收，无法承载持续的音频上下文；扩展里音频实际运行在 offscreen 文档中，service worker 只负责生命周期与定时器。
- **网页版怎么发声**：没有 offscreen 与 service worker，`audioBridge` 在页面主线程创建同一个 `AmbientEngine`；`syncAudio` 在非扩展环境直接驱动引擎，扩展环境则转发给后台。
- **声音如何产生**：每个声音用一个 `HTMLAudioElement` 循环播放 ogg 文件，经 `MediaElementSource` 接入 Web Audio 图；各层有独立 gain，共用 master gain 与压缩器链路，并通过 `AnalyserNode` 输出频谱。
- **音频地址解析**：扩展用 `chrome.runtime.getURL`；网页版默认同源 `/audio`，可通过 `VITE_AUDIO_BASE` 指向 CDN。
- **响度归一化**：逐一解码 113 个音频并计算 RMS，以中位数为目标生成每层的基础增益（0.18–4.5），避免不同录音响度差异过大；实测原始 RMS 相差约 200 倍。
- **声音来源与许可**：音频来自 [XMSLEEP](https://github.com/Tosencen/XMSLEEP) 开源项目，遵循其声明的 MIT / CC0 / Pixabay Content License 等许可。
- **状态同步**：扩展内 popup、options 与后台通过 `chrome.storage.local` 的 `onChanged` 事件同步；网页版直接使用 `localStorage`。
- **计时器**：扩展用 `chrome.alarms` 到点触发，即使 popup 关闭也能继续；桌面端与网页版由页面内的倒计时检测到点后停止计时并暂停声音。切换阶段默认不启动，需点「开始」。
- **桌面端音频地址**：Tauri 把 `dist-web` 作为前端资源，页面里的 `/audio/...` 由 Tauri 的资源协议解析到安装包内文件，因此不需要 `VITE_AUDIO_BASE`，也不依赖网络。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| `storage` | 保存混音、收藏、主题与计时设置 |
| `offscreen` | 在 popup 关闭后继续播放环境音 |
| `alarms` | 番茄钟定时与工具栏倒计时刷新 |
| `notifications` | 计时结束提醒 |

扩展不请求任何网站访问权限，也不收集和上传用户数据。
