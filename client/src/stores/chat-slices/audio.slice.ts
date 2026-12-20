import type { ChatAudioSlice, ChatSliceCreator } from './chat.types'

const SOUND_STORAGE_KEY = 'gym-chat-sound'

function loadSavedSoundPreference(): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function saveSoundPreference(enabled: boolean): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false')
  } catch {
    // Bỏ qua lỗi quota storage
  }
}

/**
 * Phát âm thanh chime nhẹ (Web Audio API Synthesizer) khi có tin nhắn mới
 */
export function playNotificationSound(): void {
  try {
    if (typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime) // A5
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12) // E6

    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.15)
  } catch {
    // Trình duyệt có thể hạn chế autoplay audio trước user gesture đầu tiên
  }
}

export const createAudioSlice: ChatSliceCreator<ChatAudioSlice> = (set) => ({
  soundEnabled: loadSavedSoundPreference(),

  setSoundEnabled: (enabled: boolean) => {
    saveSoundPreference(enabled)
    set({ soundEnabled: enabled })
  },
})
