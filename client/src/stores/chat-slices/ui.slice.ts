import type { ChatSliceCreator, ChatUiSlice } from './chat.types'

export const createUiSlice: ChatSliceCreator<ChatUiSlice> = (set, get) => ({
  isFloatingOpen: false,
  floatingConversationId: null,

  toggleFloating: () => {
    set((state) => ({ isFloatingOpen: !state.isFloatingOpen }))
  },

  openFloating: (conversationId?: string) => {
    set({
      isFloatingOpen: true,
      floatingConversationId: conversationId || get().activeConversationId,
    })
    if (conversationId) {
      void get().setActiveConversation(conversationId)
    }
  },

  closeFloating: () => {
    set({ isFloatingOpen: false })
  },

  clear: () => {
    get().cleanupSocket()
    set({
      conversations: [],
      activeConversationId: null,
      messagesByConversation: {},
      nextCursorByConversation: {},
      hasMoreByConversation: {},
      typingUsers: {},
      unreadTotal: 0,
      isFloatingOpen: false,
      floatingConversationId: null,
      memberChatEligibility: null,
    })
  },
})
