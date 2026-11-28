import chatService from '@/services/chat.service'
import { useAuthStore } from '../authStore'
import type { ChatSliceCreator, ChatSocketSlice } from './chat.types'

let unsubscribeListeners: Array<() => void> = []

export const createSocketSlice: ChatSliceCreator<ChatSocketSlice> = (set, get) => ({
  isConnected: false,

  /**
   * Khởi tạo kết nối Socket toàn cục và đăng ký listeners
   */
  initSocket: (tokenArg?: string) => {
    const token = tokenArg || useAuthStore.getState().token
    if (!token) return

    // Giải phóng listeners cũ nếu có
    unsubscribeListeners.forEach((unsub) => unsub())
    unsubscribeListeners = []

    const socket = chatService.connect(token)

    const unsubConnect = chatService.onConnect(() => {
      set({ isConnected: true })
      // Tự động join lại active conversation room nếu có
      const activeId = get().activeConversationId
      if (activeId) {
        void chatService.joinConversation(activeId)
      }
    })

    const unsubDisconnect = chatService.onDisconnect(() => {
      set({ isConnected: false })
    })

    const unsubMsg = chatService.onNewMessage((msg) => {
      get().handleIncomingMessage(msg)
    })

    const unsubTyping = chatService.onUserTyping((payload) => {
      get().handleUserTyping(payload)
    })

    const unsubStopTyping = chatService.onUserStopTyping((payload) => {
      get().handleUserStopTyping(payload)
    })

    const unsubSeen = chatService.onMessagesSeen((payload) => {
      get().handleMessagesSeen(payload)
    })

    const unsubDeleted = chatService.onMessageDeleted((payload) => {
      get().handleMessageDeleted(payload)
    })

    unsubscribeListeners = [
      unsubConnect,
      unsubDisconnect,
      unsubMsg,
      unsubTyping,
      unsubStopTyping,
      unsubSeen,
      unsubDeleted,
    ]

    set({ isConnected: Boolean(socket?.connected) })
  },

  /**
   * Ngắt kết nối socket và dọn dẹp bộ nhớ
   */
  cleanupSocket: () => {
    unsubscribeListeners.forEach((unsub) => unsub())
    unsubscribeListeners = []
    chatService.disconnect()
    set({ isConnected: false })
  },
})
