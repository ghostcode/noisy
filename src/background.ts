import { SOUNDS } from './data/sounds'
import { patchPersisted, readState } from './lib/storage'
import { snapshotOf } from './lib/messaging'
import type { AppState, OffscreenMessage, RuntimeMessage, SoundLevels, TimerPhase, UiMessage } from './types'

const TIMER_ALARM = 'noisy-timer'
const TITLE_ALARM = 'noisy-title'
const FADE_MS = 4200

let creatingOffscreen: Promise<void> | null = null

const alarms = typeof chrome === 'undefined' ? undefined : chrome.alarms
const notifications = typeof chrome === 'undefined' ? undefined : chrome.notifications
const action = typeof chrome === 'undefined' ? undefined : chrome.action

async function createAlarm(name: string, options: chrome.alarms.AlarmCreateInfo) {
  if (typeof alarms?.create === 'function') await alarms.create(name, options)
}

async function clearAlarm(name: string) {
  if (typeof alarms?.clear === 'function') await alarms.clear(name)
}

async function ensureOffscreen(): Promise<void> {
  if (creatingOffscreen) return creatingOffscreen
  if (typeof chrome.runtime?.getContexts !== 'function' || typeof chrome.offscreen?.createDocument !== 'function') return
  const contexts = await chrome.runtime.getContexts!({
    contextTypes: ['OFFSCREEN_DOCUMENT' as chrome.runtime.ContextType],
  })
  if (contexts.length > 0) return

  creatingOffscreen = chrome.offscreen
    .createDocument({
      url: 'offscreen.html',
      reasons: ['AUDIO_PLAYBACK' as chrome.offscreen.Reason],
      justification: '在弹出层关闭后继续合成并播放环境音',
    })
    .finally(() => { creatingOffscreen = null })
  return creatingOffscreen
}

async function toOffscreen(message: OffscreenMessage): Promise<void> {
  await ensureOffscreen()
  if (typeof chrome.runtime?.sendMessage === 'function') await chrome.runtime.sendMessage(message)
}

async function syncOffscreen(state: AppState) {
  await toOffscreen({ type: 'OFFSCREEN_SYNC', payload: snapshotOf(state) })
}

/** 与 UI 一致：空混音时主动打开总播放会随机开一种真实录音 */
function randomLevels(): SoundLevels {
  const sound = SOUNDS[Math.floor(Math.random() * SOUNDS.length)]
  return { [sound.id]: 60 } as SoundLevels
}

function openPlaybackPatch(state: AppState): Partial<AppState> {
  if (Object.keys(state.levels ?? {}).length > 0) return { isPlaying: true }
  return {
    isPlaying: true,
    levels: randomLevels(),
    activeComboId: null,
    activePlaylistId: null,
  }
}

function minutesFor(phase: Exclude<TimerPhase, 'idle'>, state: AppState) {
  if (phase === 'focus') return state.timer.focusMinutes
  if (phase === 'shortBreak') return state.timer.breakMinutes
  return state.timer.longBreakMinutes
}

/** 选择阶段只设置时长与状态，不启动倒计时 */
async function selectTimer(phase: Exclude<TimerPhase, 'idle'>) {
  const state = await readState()
  await clearAlarm(TIMER_ALARM)
  await patchPersisted({
    timer: {
      ...state.timer,
      phase,
      running: false,
      endAt: null,
      remainingMs: minutesFor(phase, state) * 60_000,
    },
  })
  await updateActionTitle()
}

async function scheduleTimer(phase: Exclude<TimerPhase, 'idle'>) {
  const state = await readState()
  const durationMs = minutesFor(phase, state) * 60_000
  const endAt = Date.now() + durationMs
  await patchPersisted({
    timer: { ...state.timer, phase, running: true, endAt, remainingMs: durationMs },
  })
  await createAlarm(TIMER_ALARM, { when: endAt })
  await createAlarm(TITLE_ALARM, { periodInMinutes: 1 })
  await updateActionTitle()
}

async function stopTimer(resetPhase = false) {
  const state = await readState()
  await clearAlarm(TIMER_ALARM)
  const phase = state.timer.phase === 'idle' ? 'focus' : state.timer.phase
  const remainingMs = resetPhase
    ? minutesFor(phase, state) * 60_000
    : state.timer.endAt ? Math.max(0, state.timer.endAt - Date.now()) : state.timer.remainingMs
  await patchPersisted({
    timer: {
      ...state.timer,
      phase,
      running: false,
      endAt: null,
      remainingMs,
    },
  })
  await updateActionTitle()
}

async function nextPhaseAfterFocus(state: AppState): Promise<Exclude<TimerPhase, 'idle'>> {
  const completed = state.timer.completedSessions + 1
  await patchPersisted({ timer: { ...state.timer, completedSessions: completed } })
  return completed % state.timer.sessionsBeforeLongBreak === 0 ? 'longBreak' : 'shortBreak'
}

async function handleTimerEnd() {
  const state = await readState()
  await clearAlarm(TIMER_ALARM)
  const wasFocus = state.timer.phase === 'focus'

  await patchPersisted({
    timer: { ...state.timer, running: false, endAt: null, remainingMs: 0 },
    audioFadeUntil: Date.now() + FADE_MS + 500,
  })

  try {
    await toOffscreen({ type: 'OFFSCREEN_FADE_OUT', durationMs: FADE_MS })
  } catch { /* offscreen 可能刚被回收 */ }

  if (typeof notifications?.create === 'function') {
    await notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon-48.png',
      title: 'noisy · 计时结束',
      message: wasFocus ? '专注时段完成，起来活动一下吧。' : '休息结束，准备好继续了吗？',
    })
  }

  await new Promise((resolve) => setTimeout(resolve, FADE_MS + 150))
  const afterFade = await readState()
  await patchPersisted({ isPlaying: false, audioFadeUntil: 0 })
  try {
    await syncOffscreen({ ...afterFade, isPlaying: false })
    await toOffscreen({ type: 'OFFSCREEN_CHIME' })
  } catch { /* 忽略 */ }

  if (state.timer.autoStart) {
    const next = wasFocus ? await nextPhaseAfterFocus(afterFade) : 'focus'
    await scheduleTimer(next)
  }
  await updateActionTitle()
}

async function updateActionTitle() {
  const state = await readState()
  if (!state.timer.running || !state.timer.endAt || !state.timer.showInTab) {
    if (typeof action?.setTitle === 'function') await action.setTitle({ title: 'noisy · 白噪音混音室' })
    return
  }
  const remaining = Math.max(0, state.timer.endAt - Date.now())
  const minutes = Math.floor(remaining / 60_000)
  const seconds = Math.floor((remaining % 60_000) / 1000)
  const label = state.timer.phase === 'focus' ? '专注' : '休息'
  if (typeof action?.setTitle === 'function') {
    await action.setTitle({ title: `noisy · ${label} ${minutes}:${String(seconds).padStart(2, '0')}` })
  }
}

async function handleMessage(message: RuntimeMessage) {
  if (!message.type.startsWith('BG_')) return
  const uiMessage = message as UiMessage

  switch (uiMessage.type) {
    case 'BG_AUDIO_SYNC': {
      await toOffscreen({ type: 'OFFSCREEN_SYNC', payload: uiMessage.payload })
      break
    }
    case 'BG_AUDIO_PLAY': {
      const state = await readState()
      const next = await patchPersisted(openPlaybackPatch(state))
      await syncOffscreen(next)
      break
    }
    case 'BG_AUDIO_PAUSE': {
      const state = await readState()
      await patchPersisted({ isPlaying: false })
      await syncOffscreen({ ...state, isPlaying: false })
      break
    }
    case 'BG_TIMER_SELECT':
      await selectTimer(uiMessage.phase)
      break
    case 'BG_TIMER_PAUSE':
      await stopTimer()
      break
    case 'BG_TIMER_RESUME': {
      const state = await readState()
      // 开启模式时随机开启一种声音：与 timer 同批写入，避免被后续同步覆盖
      const extra: Partial<AppState> = {
        isPlaying: true,
        ...(uiMessage.audio
          ? { levels: uiMessage.audio.levels, activeComboId: null, activePlaylistId: null }
          : {}),
      }
      const phase = state.timer.phase === 'idle' ? 'focus' : state.timer.phase
      const durationMs = state.timer.remainingMs > 0
        ? state.timer.remainingMs
        : minutesFor(phase, state) * 60_000
      const endAt = Date.now() + durationMs
      await patchPersisted({
        ...extra,
        timer: { ...state.timer, phase, running: true, endAt, remainingMs: durationMs },
      })
      await createAlarm(TIMER_ALARM, { when: endAt })
      await createAlarm(TITLE_ALARM, { periodInMinutes: 1 })
      await updateActionTitle()
      break
    }
    case 'BG_TIMER_RESET': {
      const state = await readState()
      const phase = state.timer.phase === 'idle' ? 'focus' : state.timer.phase
      await clearAlarm(TIMER_ALARM)
      await patchPersisted({
        timer: {
          ...state.timer,
          phase,
          running: false,
          endAt: null,
          remainingMs: minutesFor(phase, state) * 60_000,
        },
      })
      await updateActionTitle()
      break
    }
    case 'BG_TIMER_SKIP': {
      const state = await readState()
      await clearAlarm(TIMER_ALARM)
      const next = state.timer.phase === 'focus' ? await nextPhaseAfterFocus(state) : 'focus'
      await selectTimer(next)
      break
    }
    case 'BG_TIMER_UPDATE': {
      const state = await readState()
      await patchPersisted({ timer: { ...state.timer, ...uiMessage.patch } })
      // 当前阶段时长被改动：旧闹钟对应的结束时间已失效，清掉并刷新工具栏标题
      if (uiMessage.resetCountdown) {
        await clearAlarm(TIMER_ALARM)
        await updateActionTitle()
      }
      break
    }
    case 'BG_OPEN_OPTIONS':
      if (typeof chrome.runtime?.openOptionsPage === 'function') await chrome.runtime.openOptionsPage()
      break
  }
}

chrome.runtime?.onMessage?.addListener((message: RuntimeMessage, _sender, sendResponse) => {
  void handleMessage(message)
    .then(() => sendResponse?.({ ok: true }))
    .catch((error) => sendResponse?.({ ok: false, error: String(error) }))
  return true
})

alarms?.onAlarm?.addListener((alarm) => {
  if (alarm.name === TIMER_ALARM) void handleTimerEnd()
  if (alarm.name === TITLE_ALARM) void updateActionTitle()
})

chrome.commands?.onCommand?.addListener((command) => {
  if (command !== 'toggle-playback') return
  void (async () => {
    const state = await readState()
    const next = state.isPlaying
      ? await patchPersisted({ isPlaying: false })
      : await patchPersisted(openPlaybackPatch(state))
    await syncOffscreen(next)
  })()
})

chrome.runtime?.onInstalled?.addListener(() => {
  void ensureOffscreen()
  void updateActionTitle()
})

chrome.runtime?.onStartup?.addListener(() => {
  void (async () => {
    const state = await readState()
    if (state.isPlaying) await syncOffscreen(state)
    await updateActionTitle()
  })()
})
