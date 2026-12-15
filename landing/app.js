/* Noisy landing page · i18n + interactions
 * 部署网页应用后，把地址填入 CONFIG.appUrl，Hero 与网页版卡片的按钮会自动指向它。 */
const CONFIG = {
  appUrl: 'https://noisy.zhuxinyong.com',
  docsUrl: 'https://github.com/ghostcode/noisy#部署到-vercel'
};

const I18N = {
  zh: {
    'meta.title': 'Noisy · 白噪音混音室',
    'meta.description': 'Noisy 白噪音混音室：113 种真实环境录音，自由混音、场景播放列表与专注计时。Chrome 扩展、桌面客户端与网页版三形态，离线可用。',
    'og.title': 'Noisy · 白噪音混音室',
    'og.description': '113 种真实环境录音，调出属于你的专注背景音。',
    'lang.aria': '切换语言',
    'brand.sub': '白噪音混音室',
    'nav.features': '功能',
    'nav.sounds': '声音库',
    'nav.platforms': '获取方式',
    'nav.usecases': '使用场景',
    'nav.get': '免费获取',
    'nav.menu': '打开导航菜单',
    'hero.badge': '开源 · 完全离线可用',
    'hero.title1': '把世界的声音，',
    'hero.title2': '调成你需要的样子。',
    'hero.desc': '113 种真实环境录音，自由叠加成属于你的白噪音。为专注、睡眠与写作，留一片刚好合适的背景音。',
    'hero.ctaPrimary': '下载桌面客户端',
    'hero.ctaSecondary': '打开网页版',
    'hero.ctaSecondaryFallback': '查看网页版部署',
    'hero.note': 'Windows 安装包 · 约 121MB · 无需注册，安装即用',
    'hero.floatTitle': '正在播放',
    'hero.floatText': '雨声 + 篝火 + 溪流',
    'hero.caption': '应用界面预览 · 网页版',
    'stats.sounds': '真实环境录音',
    'stats.categories': '声音分类',
    'stats.scenes': '场景预设混音',
    'stats.platforms': '使用形态',
    'features.eyebrow': '核心能力',
    'features.title': '为专注而设计，不打扰',
    'features.desc': '没有账号、没有推荐流、没有广告。打开，调好声音，然后忘掉它的存在。',
    'f1.title': '113 种真实录音',
    'f1.desc': '来自 XMSLEEP 开源声音库，按实测响度归一化，各声音音量平衡，不会忽大忽小。',
    'f2.title': '自由混音',
    'f2.desc': '每层声音独立音量，配合主音量与 Oscillation 缓慢起伏，叠出任意层次的声场。',
    'f3.title': '场景播放列表',
    'f3.desc': '深度专注、睡眠仪式、自然疗愈等 6 组场景，每组 3 个预设，一键替换整套混音。',
    'f4.title': '实时频谱可视化',
    'f4.desc': '32 段频谱驱动 Canvas 波形，声音的起伏看得见，也随播放持续跳动。',
    'f5.title': '专注计时',
    'f5.desc': '专注 / 短休 / 长休番茄钟，结束前声音渐隐并播放提示音，不打断也不突然。',
    'f6.title': '四套主题',
    'f6.desc': '苔绿、暮紫、海蓝、暖砂，中性克制的配色，长时间盯着也不累。',
    'sounds.eyebrow': '声音库',
    'sounds.title': '从雨林到深夜列车',
    'sounds.desc': '8 大分类、113 种录音，按名称、英文名或分类即时筛选。每一条都是真实录下的环境声，而非合成音。',
    'cat.nature': '自然', 'cat.nature.ex': '河流 · 海浪 · 篝火 · 森林',
    'cat.rain': '雨声', 'cat.rain.ex': '雷雨 · 屋檐 · 窗上细雨',
    'cat.animals': '动物', 'cat.animals.ex': '鸟鸣 · 夏夜虫声 · 鲸歌',
    'cat.city': '城市', 'cat.city.ex': '街道 · 人群 · 远方车流',
    'cat.places': '场所', 'cat.places.ex': '咖啡厅 · 图书馆 · 机场',
    'cat.transport': '交通', 'cat.transport.ex': '老式火车 · 列车 · 飞机',
    'cat.objects': '物品', 'cat.objects.ex': '风扇 · 时钟 · 键盘 · 壁炉',
    'cat.noise': '噪音', 'cat.noise.ex': '白 / 粉 / 棕噪音',
    'sounds.demoEyebrow': '先听一下',
    'sounds.demoTitle': '三种噪音，随手试试',
    'sounds.demoDesc': '下面是 Web Audio 实时合成的试听预览；应用内提供的是 113 种真实环境录音。',
    'demo.white': '白噪音', 'demo.pink': '粉噪音', 'demo.brown': '棕噪音',
    'demo.hint': '点击试听，再点一次停止 · 建议先调低系统音量',
    'platforms.eyebrow': '三种形态',
    'platforms.title': '在哪都能听',
    'platforms.desc': '同一套代码、同一套混音引擎，只是运行的位置不同。选一个顺手的就行。',
    'p.ext.tag': '浏览器扩展', 'p.ext.title': 'Chrome 扩展',
    'p.ext.desc': '音频随扩展本地打包，关掉弹出层也能继续播放，还有全局快捷键与工具栏倒计时。',
    'p.ext.f1': '113 种录音完全离线', 'p.ext.f2': '关闭窗口后继续播放', 'p.ext.f3': '系统通知与键盘快捷键',
    'p.ext.cta': '从源码加载扩展',
    'p.desktop.tag': '推荐', 'p.desktop.title': '桌面客户端',
    'p.desktop.desc': 'Tauri 2 原生窗口，最小 400 × 600，窄屏自动切单栏。113 种录音随安装包打包，装完断网也能用。',
    'p.desktop.f1': 'Windows NSIS 安装包', 'p.desktop.f2': '音频随包，完全离线', 'p.desktop.f3': '与网页版一致的完整界面',
    'p.desktop.cta': '下载 Windows 安装包',
    'p.web.tag': '最快上手', 'p.web.title': '网页版',
    'p.web.desc': '部署在 Vercel 等静态托管，浏览器打开即用，无需安装，音频在主线程播放。',
    'p.web.f1': '打开浏览器即可使用', 'p.web.f2': '状态保存在本地 localStorage', 'p.web.f3': '支持音频外置到 CDN',
    'p.web.cta': '网页版', 'p.web.ctaOpen': '网页版',
    'cmp.title': '形态对比', 'cmp.col1': '形态', 'cmp.col2': '音频离线随包',
    'cmp.col3': '关闭窗口后继续播放', 'cmp.col4': '快捷键 / 系统通知',
    'usecases.eyebrow': '使用场景',
    'usecases.title': '给每种需要安静的时刻',
    'usecases.desc': '不必每次从零开始调音量，选一个场景，剩下的交给声音。',
    'uc1.title': '深度专注', 'uc1.desc': '雨声压住环境噪声，配合 25 分钟番茄钟，进入状态更快。', 'uc1.tag': '雨声 + 棕噪音',
    'uc2.title': '安然入睡', 'uc2.desc': '低沉平缓的声场，渐隐后自动安静，不靠突然停止把你唤醒。', 'uc2.tag': '溪流 + 夜雨',
    'uc3.title': '写作心流', 'uc3.desc': '咖啡厅与远处人声，恰到好处的「有人在，但没人打扰」。', 'uc3.tag': '咖啡厅 + 键盘',
    'uc4.title': '短暂重启', 'uc4.desc': '长休时段换成自然音，让耳朵和注意力一起松一松。', 'uc4.tag': '森林 + 鸟鸣',
    'cta.title': '现在，把噪声调成背景。',
    'cta.desc': '免费、开源、不收集任何用户数据。下载安装包，或直接看看代码。',
    'cta.primary': '下载 Windows 安装包', 'cta.secondary': '查看 GitHub Release',
    'cta.opensource': '开源项目 · 音频来自 XMSLEEP · 113 种录音随包离线可用',
    'footer.tagline': '白噪音混音室 · 113 种真实环境录音',
    'footer.product': '产品', 'footer.links': '链接',
    'footer.repo': 'GitHub 仓库', 'footer.release': 'Release 下载', 'footer.source': 'XMSLEEP 声音库',
    'footer.rights': '音频遵循 MIT / CC0 / Pixabay Content License 等开源许可',
    'footer.made': 'React 19 · Tauri 2 · Web Audio'
  },
  en: {
    'meta.title': 'Noisy · Ambient Sound Mixer',
    'meta.description': 'Noisy mixes 113 real-field recordings into your own focus soundscape. Free mixing, curated playlists and a Pomodoro timer — as a Chrome extension, desktop app, or web app, fully offline.',
    'og.title': 'Noisy · Ambient Sound Mixer',
    'og.description': '113 real-world recordings, mixed into a soundscape that helps you focus.',
    'lang.aria': 'Switch language',
    'brand.sub': 'Ambient Mixer',
    'nav.features': 'Features',
    'nav.sounds': 'Sound library',
    'nav.platforms': 'Get it',
    'nav.usecases': 'Use cases',
    'nav.get': 'Get it free',
    'nav.menu': 'Open navigation menu',
    'hero.badge': 'Open source · Works fully offline',
    'hero.title1': 'Mix the world',
    'hero.title2': 'into your own quiet.',
    'hero.desc': '113 real-world recordings, layered into a soundscape that is yours. For deep focus, better sleep, and the writing hours in between.',
    'hero.ctaPrimary': 'Download desktop app',
    'hero.ctaSecondary': 'Open the web app',
    'hero.ctaSecondaryFallback': 'How to deploy the web app',
    'hero.note': 'Windows installer · ~121 MB · No account, install and go',
    'hero.floatTitle': 'Now playing',
    'hero.floatText': 'Rain + Campfire + Stream',
    'hero.caption': 'App interface preview · Web edition',
    'stats.sounds': 'Real-world recordings',
    'stats.categories': 'Sound categories',
    'stats.scenes': 'Curated scene presets',
    'stats.platforms': 'Ways to use it',
    'features.eyebrow': 'What it does',
    'features.title': 'Built for focus. Stays out of the way.',
    'features.desc': 'No account, no feed, no ads. Open it, set the sound, then forget it is there.',
    'f1.title': '113 real recordings',
    'f1.desc': 'From the open-source XMSLEEP library, loudness-normalized by measured RMS so no track jumps out at you.',
    'f2.title': 'Free-form mixing',
    'f2.desc': 'Independent volume per layer, plus a master gain and slow Oscillation drift for a living, layered soundscape.',
    'f3.title': 'Curated playlists',
    'f3.desc': 'Six scenes — Deep Focus, Sleep Ritual, Nature Therapy and more — each with three presets that replace the whole mix in one click.',
    'f4.title': 'Live visualizer',
    'f4.desc': 'A 32-band spectrum drives the canvas waveform, so the movement of the sound is visible and keeps moving.',
    'f5.title': 'Focus timer',
    'f5.desc': 'Focus / short break / long break Pomodoro. Sound fades out gently with a soft chime at the end — never abrupt.',
    'f6.title': 'Four themes',
    'f6.desc': 'Moss, Dusk, Ocean, Sand. Restrained neutral palettes that stay comfortable over long sessions.',
    'sounds.eyebrow': 'Sound library',
    'sounds.title': 'From rainforests to night trains',
    'sounds.desc': '113 recordings across 8 categories, filtered instantly by name, English name or category. Every track is a real field recording, not a synthetic loop.',
    'cat.nature': 'Nature', 'cat.nature.ex': 'River · Waves · Campfire · Forest',
    'cat.rain': 'Rain', 'cat.rain.ex': 'Thunderstorm · Eaves · Window rain',
    'cat.animals': 'Animals', 'cat.animals.ex': 'Birdsong · Night insects · Whales',
    'cat.city': 'City', 'cat.city.ex': 'Streets · Crowds · Distant traffic',
    'cat.places': 'Places', 'cat.places.ex': 'Café · Library · Airport',
    'cat.transport': 'Transport', 'cat.transport.ex': 'Old train · Rail · Airplane',
    'cat.objects': 'Objects', 'cat.objects.ex': 'Fan · Clock · Keyboard · Fireplace',
    'cat.noise': 'Noise', 'cat.noise.ex': 'White / Pink / Brown noise',
    'sounds.demoEyebrow': 'Have a listen',
    'sounds.demoTitle': 'Try three noise colours',
    'sounds.demoDesc': 'This preview is synthesized live with Web Audio. Inside the app you get 113 real field recordings.',
    'demo.white': 'White noise', 'demo.pink': 'Pink noise', 'demo.brown': 'Brown noise',
    'demo.hint': 'Click to play, click again to stop · Lower your system volume first',
    'platforms.eyebrow': 'Three editions',
    'platforms.title': 'Listen wherever you are',
    'platforms.desc': 'Same code, same mixing engine — only the runtime differs. Pick whichever fits your day.',
    'p.ext.tag': 'Browser extension', 'p.ext.title': 'Chrome Extension',
    'p.ext.desc': 'Audio ships inside the extension, keeps playing after the popup closes, and adds global shortcuts plus a toolbar countdown.',
    'p.ext.f1': '113 recordings, fully offline', 'p.ext.f2': 'Keeps playing with the popup closed', 'p.ext.f3': 'Desktop notifications & shortcuts',
    'p.ext.cta': 'Load from source',
    'p.desktop.tag': 'Recommended', 'p.desktop.title': 'Desktop app',
    'p.desktop.desc': 'A native Tauri 2 window with a 400 × 600 minimum and a responsive narrow layout. Audio ships in the installer — no network needed after setup.',
    'p.desktop.f1': 'Windows NSIS installer', 'p.desktop.f2': 'Audio bundled, fully offline', 'p.desktop.f3': 'The complete web-edition interface',
    'p.desktop.cta': 'Download Windows installer',
    'p.web.tag': 'Fastest start', 'p.web.title': 'Web app',
    'p.web.desc': 'Deploy to Vercel or any static host and open it in a browser. No install; audio plays on the main thread.',
    'p.web.f1': 'Nothing to install', 'p.web.f2': 'State kept in localStorage', 'p.web.f3': 'Audio can be offloaded to a CDN',
    'p.web.cta': 'Web app', 'p.web.ctaOpen': 'Web app',
    'cmp.title': 'Compare editions', 'cmp.col1': 'Edition', 'cmp.col2': 'Bundled offline audio',
    'cmp.col3': 'Plays after window closes', 'cmp.col4': 'Shortcuts / notifications',
    'usecases.eyebrow': 'Use cases',
    'usecases.title': 'For every moment that needs quiet',
    'usecases.desc': 'No need to dial in volumes from scratch each time. Pick a scene and let the sound do the rest.',
    'uc1.title': 'Deep focus', 'uc1.desc': 'Rain masks the room, a 25-minute timer does the rest. Getting into flow takes less effort.', 'uc1.tag': 'Rain + Brown noise',
    'uc2.title': 'Falling asleep', 'uc2.desc': 'A low, steady soundscape that fades out quietly instead of stopping suddenly and waking you.', 'uc2.tag': 'Stream + Night rain',
    'uc3.title': 'Writing flow', 'uc3.desc': 'A café and distant voices — just enough presence, never a distraction.', 'uc3.tag': 'Café + Keyboard',
    'uc4.title': 'A short reset', 'uc4.desc': 'Switch to nature sounds during a long break and let your ears and attention unwind together.', 'uc4.tag': 'Forest + Birdsong',
    'cta.title': 'Turn the noise into background.',
    'cta.desc': 'Free, open source, and no data collected. Grab the installer, or read the code first.',
    'cta.primary': 'Download Windows installer', 'cta.secondary': 'View GitHub Release',
    'cta.opensource': 'Open source · Audio from XMSLEEP · 113 recordings bundled for offline use',
    'footer.tagline': 'Ambient sound mixer · 113 real-world recordings',
    'footer.product': 'Product', 'footer.links': 'Links',
    'footer.repo': 'GitHub repository', 'footer.release': 'Release downloads', 'footer.source': 'XMSLEEP sound library',
    'footer.rights': 'Audio under MIT / CC0 / Pixabay Content License and other open licenses',
    'footer.made': 'React 19 · Tauri 2 · Web Audio'
  }
};

/* ---------- i18n ---------- */
function currentLang() {
  const attr = document.documentElement.dataset.lang;
  return attr === 'en' ? 'en' : 'zh';
}

function setLang(lang) {
  const dict = I18N[lang] || I18N.zh;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.dataset.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = dict[el.dataset.i18n];
    if (v !== undefined) el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(',').forEach(pair => {
      const [attr, key] = pair.split(':');
      if (attr && key && dict[key.trim()] !== undefined) el.setAttribute(attr.trim(), dict[key.trim()]);
    });
  });

  document.title = dict['meta.title'];
  const setMeta = (sel, value) => { const m = document.querySelector(sel); if (m) m.setAttribute('content', value); };
  setMeta('meta[name="description"]', dict['meta.description']);
  setMeta('meta[property="og:title"]', dict['og.title']);
  setMeta('meta[property="og:description"]', dict['og.description']);

  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  try {
    localStorage.setItem('noisy-landing-lang', lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
  } catch (e) {}
  document.documentElement.classList.remove('i18n-pending');
}

/* ---------- Web Audio noise preview ---------- */
let audioCtx = null, activeSource = null, activeGain = null, activeType = null;

function buildNoiseBuffer(type, ctx) {
  const len = Math.floor(ctx.sampleRate * 4);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  if (type === 'white') {
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  } else if (type === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  } else {
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.5;
    }
  }
  return buffer;
}

function syncDemoButtons() {
  document.querySelectorAll('.demo-btn').forEach(b => {
    const on = b.dataset.noise === activeType;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

function stopNoise() {
  if (!activeSource || !audioCtx) return;
  const src = activeSource, gain = activeGain, t = audioCtx.currentTime;
  try {
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.25);
    src.stop(t + 0.3);
  } catch (e) {}
  activeSource = null; activeGain = null; activeType = null;
  syncDemoButtons();
}

function playNoise(type) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  stopNoise();
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const src = audioCtx.createBufferSource();
  src.buffer = buildNoiseBuffer(type, audioCtx);
  src.loop = true;
  const gain = audioCtx.createGain();
  gain.gain.value = 0;
  src.connect(gain); gain.connect(audioCtx.destination); src.start();
  gain.gain.linearRampToValueAtTime(0.16, audioCtx.currentTime + 0.35);
  activeSource = src; activeGain = gain; activeType = type;
  syncDemoButtons();
}

/* ---------- Init ---------- */
function init() {
  // 网页版地址可配置：未配置时引导到部署说明
  const heroSecondary = document.getElementById('heroSecondary');
  const webLink = document.getElementById('webLink');
  if (CONFIG.appUrl) {
    heroSecondary.href = CONFIG.appUrl;
    heroSecondary.setAttribute('target', '_blank');
    heroSecondary.setAttribute('rel', 'noopener');
    webLink.href = CONFIG.appUrl;
    webLink.setAttribute('target', '_blank');
    webLink.setAttribute('rel', 'noopener');
    webLink.querySelector('[data-i18n]').dataset.i18n = 'p.web.ctaOpen';
  } else {
    heroSecondary.href = CONFIG.docsUrl;
    heroSecondary.setAttribute('target', '_blank');
    heroSecondary.querySelector('[data-i18n]').dataset.i18n = 'hero.ctaSecondaryFallback';
    webLink.href = CONFIG.docsUrl;
    webLink.setAttribute('target', '_blank');
  }

  setLang(currentLang());

  document.querySelectorAll('.lang-btn').forEach(b => {
    b.addEventListener('click', () => setLang(b.dataset.lang));
  });

  // 移动端导航
  const menu = document.getElementById('navMenu');
  const links = document.getElementById('navLinks');
  const closeMenu = () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => {
    if (!links.contains(e.target) && !menu.contains(e.target)) closeMenu();
  });

  // 滚动淡入
  const reveal = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveal.forEach(el => io.observe(el));
  } else {
    reveal.forEach(el => el.classList.add('in'));
  }

  // 试听按钮
  document.querySelectorAll('.demo-btn').forEach(b => {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      if (activeType === b.dataset.noise) stopNoise(); else playNoise(b.dataset.noise);
    });
  });
  window.addEventListener('pagehide', stopNoise);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopNoise(); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
