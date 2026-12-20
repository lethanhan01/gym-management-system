import { create } from 'zustand'
import { onLogout } from './authStore'
import { createAudioSlice, playNotificationSound } from './chat-slices/audio.slice'
import { createSocketSlice } from './chat-slices/socket.slice'
import { createMessagesSlice } from './chat-slices/messages.slice'
import { createUiSlice } from './chat-slices/ui.slice'
import type { ChatStoreState } from './chat-slices/chat.types'

/**
 * useChatStore — Unified Chat Store assembled from 4 specialized slices:
 * - Audio Slice: Web Audio Synthesizer chime & sound preferences
 * - Socket Slice: Global Socket.IO connection lifecycle & event dispatching
 * - Messages Slice: Message history, optimistic sending, pagination & typing
 * - UI Slice: Floating chat widget open/close & state cleanup
 */
export const useChatStore = create<ChatStoreState>()((...a) => ({
  ...createAudioSlice(...a),
  ...createSocketSlice(...a),
  ...createMessagesSlice(...a),
  ...createUiSlice(...a),
}))

// Tự động dọn dẹp kết nối socket và giải phóng bộ nhớ chat khi người dùng đăng xuất (Gate 4 Zero-Leak)
onLogout(() => {
  useChatStore.getState().clear()
})

export { playNotificationSound }
export type { ChatStoreState }
