# noisy · 白噪音混音室

一个参考 [Noisli](https://www.noisli.com/playlists) 场景化播放列表思路的 Chrome 扩展，内置 [XMSLEEP](https://github.com/Tosencen/XMSLEEP) 开源项目的 **113 种真实环境音录音**。声音资源随扩展本地打包，不联网、完全离线可用。

![弹出层界面](noisy-popup.png)

![完整版界面](noisy-preview.png)

## 功能

- **113 种真实录音**：来自 XMSLEEP 开源声音库，分 8 类——自然（15）、雨声（21）、动物（16）、城市（7）、场所（17）、交通（6）、物品（25）、噪音（6）。含河流、海浪、篝火、雷雨、咖啡厅、火车、白 / 粉 / 棕噪音等。
- **搜索与分类筛选**：按名称、英文名、ID 搜索声音，按分类快速切换。
- **自由混音**：每层声音独立音量、主音量、Oscillation 缓慢起伏；按实测响度归一化，各声音音量平衡。
- **场景播放列表**：深度专注、睡眠仪式、自然疗愈、写作心流、城市漫游、短暂重启，共 6 组，每组 3 个预设 Combo，一键替换整套混音。
- **收藏**：保存当前混音，最多 12 组。
- **实时可视化**：offscreen 音频层通过 `AnalyserNode` 输出 32 段频谱，UI 用 Canvas 实时绘制。
- **番茄钟**：专注 / 短休 / 长休，默认停止、手动点「开始」才计时；可选自动进入下一阶段；结束前 4.2 秒声音渐隐并播放提示音，工具栏图标显示剩余时间。
- **4 套主题**：苔绿、暮紫、海蓝、暖砂。
- **键盘快捷键**：`Ctrl/⌘ + Shift + Y` 打开混音室，`Ctrl/⌘ + Shift + P` 播放 / 暂停。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 扩展 | Chrome Extension Manifest V3 |
| 前端 | React 19 + TypeScript + Vite 7 |
| 样式 | Tailwind CSS v4 |
| 状态 | Zustand + `chrome.storage.local`（普通浏览器降级到 `localStorage`） |
| 动效 / 图标 | Framer Motion + Phosphor Icons |
| 音频 | HTMLAudioElement + Web Audio (`MediaElementSource`)，播放 XMSLEEP 的 113 种 ogg 录音（约 120MB，本地打包） |

## 快速开始

需要 Node.js 20.19+（推荐 22+）。

```bash
npm install
npm run build
```

构建产物在 `dist/`。在 Chrome 中加载：

1. 打开 `chrome://extensions`
2. 开启右上角「开发者模式」
3. 点击「加载已解压的扩展程序」，选择项目里的 `dist/` 目录

### 开发模式

```bash
npm run dev
```

Vite 会启动本地服务器。可以直接在浏览器里打开以下页面预览，不需要安装扩展：

- `http://localhost:5173/preview.html` — 完整版界面
- `http://localhost:5173/popup.html` — 弹出层界面

普通浏览器环境下没有 `chrome.*` API，状态会自动降级到 `localStorage`，频谱会生成演示波形。

### 可用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run typecheck` | 仅运行 TypeScript 类型检查 |
| `npm run build` | 类型检查 + 多入口生产构建 |
| `npm run preview` | 预览生产构建产物 |

图标由 `scripts/generate_icons.py` 生成，纯 Python 标准库、无第三方依赖。

## 项目结构

```text
.
├── public/manifest.json        # MV3 清单、权限、快捷键
├── public/audio/               # 113 种 ogg 音频（按 8 类分目录，约 120MB）
├── popup.html / options.html   # 扩展入口页面
├── offscreen.html              # 承载持续音频播放的 offscreen 文档
├── preview.html                # 本地完整版预览页
├── scripts/generate_icons.py   # 图标生成器
└── src/
    ├── audio/engine.ts         # 113 种真实录音的混音引擎（独立音量、渐入渐出、Oscillation、频谱）
    ├── background.ts           # service worker：offscreen 生命周期、alarms、通知、快捷键
    ├── offscreen.ts            # offscreen 音频层与频谱上报
    ├── components/             # 界面组件（声音网格、播放列表、计时器、主题切换等）
    ├── data/                   # 声音元信息与场景播放列表
    ├── hooks/                  # 倒计时 hook
    ├── lib/                    # 存储、消息通信封装
    ├── store/                  # Zustand store 与默认状态
    └── styles.css              # 主题变量与全局样式
```

## 实现要点

- **为什么用 offscreen document**：MV3 的 service worker 会被回收，无法承载持续的音频上下文；音频实际运行在 offscreen 文档中，service worker 只负责生命周期与定时器。
- **声音如何产生**：每个声音用一个 `HTMLAudioElement` 循环播放本地 ogg 文件，经 `MediaElementSource` 接入 Web Audio 图；各层有独立 gain，共用 master gain 与压缩器链路，并通过 `AnalyserNode` 输出频谱。
- **响度归一化**：逐一解码 113 个音频并计算 RMS，以中位数为目标生成每层的基础增益（0.18–4.5），避免不同录音响度差异过大；实测原始 RMS 相差约 200 倍。
- **声音来源与许可**：音频来自 [XMSLEEP](https://github.com/Tosencen/XMSLEEP) 开源项目，遵循其声明的 MIT / CC0 / Pixabay Content License 等许可。
- **状态同步**：popup、options 与后台通过 `chrome.storage.local` 的 `onChanged` 事件同步；所有 `chrome.*` 调用都做了能力检测，缺少 API 时降级到普通浏览器预览模式。
- **计时器**：`chrome.alarms` 负责到点触发，因此即使 popup 关闭也能继续计时；切换阶段默认不启动，需点「开始」。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| `storage` | 保存混音、收藏、主题与计时设置 |
| `offscreen` | 在 popup 关闭后继续播放环境音 |
| `alarms` | 番茄钟定时与工具栏倒计时刷新 |
| `notifications` | 计时结束提醒 |

扩展不请求任何网站访问权限，也不收集和上传用户数据。
