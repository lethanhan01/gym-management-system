import { toast } from '@/lib/toast'
import chatService from '@/services/chat.service'
import { useAuthStore } from '../authStore'
import { playNotificationSound } from './audio.slice'
import type {
  ChatMessage,
  ConversationSummary,
  MemberChatEligibility,
  WsMessageDeletedPayload,
  WsMessagesSeenPayload,
  WsTypingPayload,
  WsUserStopTypingPayload,
} from '@/types/chat'
import type { ChatMessagesSlice, ChatSliceCreator } from './chat.types'

let typingDebounceTimer: ReturnType<typeof setTimeout> | null = null

export const createMessagesSlice: ChatSliceCreator<ChatMessagesSlice> = (set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConversation: {},
  nextCursorByConversation: {},
  hasMoreByConversation: {},
  typingUsers: {},
  unreadTotal: 0,
  isLoadingConversations: false,
  isLoadingMessages: false,
  isUploading: false,
  memberChatEligibility: null,

  setMemberChatEligibility: (eligibility: MemberChatEligibility | null) => {
    set({ memberChatEligibility: eligibility })
  },

  fetchConversations: async () => {
    set({ isLoadingConversations: true })
    try {
      const conversations = await chatService.getConversations()
      const unreadTotal = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
      set({ conversations, unreadTotal, isLoadingConversations: false })
    } catch {
      set({ isLoadingConversations: false })
    }
  },

  fetchActiveMemberConversation: async () => {
    try {
      const res = await chatService.getActiveConversation()
      set({ memberChatEligibility: res.eligibility })
      const conv = res.conversation
      if (conv) {
        set((state) => {
          const exists = state.conversations.some((c) => c.conversationId === conv.conversationId)
          const updated = exists
            ? state.conversations.map((c) =>
                c.conversationId === conv.conversationId ? conv : c
              )
            : [conv, ...state.conversations]
          return { conversations: updated }
        })
        await get().setActiveConversation(conv.conversationId)
      }
      return conv
    } catch {
      return null
    }
  },

  setActiveConversation: async (conversationId: string | null) => {
    const currentActiveId = get().activeConversationId

    if (currentActiveId && currentActiveId !== conversationId) {
      chatService.leaveConversation(currentActiveId)
    }

    set({ activeConversationId: conversationId })

    if (!conversationId) return

    await chatService.joinConversation(conversationId)
    void get().markSeen(conversationId)

    const cachedMessages = get().messagesByConversation[conversationId]
    const hasFetchedFromApi = get().hasMoreByConversation[conversationId] !== undefined
    if (!cachedMessages || !hasFetchedFromApi) {
      set({ isLoadingMessages: true })
      try {
        const res = await chatService.getMessages(conversationId)
        set((state) => ({
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: res.messages,
          },
          nextCursorByConversation: {
            ...state.nextCursorByConversation,
            [conversationId]: res.nextCursor,
          },
          hasMoreByConversation: {
            ...state.hasMoreByConversation,
            [conversationId]: res.hasMore,
          },
          isLoadingMessages: false,
        }))
      } catch {
        set({ isLoadingMessages: false })
      }
    }
  },

  loadMoreMessages: async (conversationId: string) => {
    const hasMore = get().hasMoreByConversation[conversationId]
    const cursor = get().nextCursorByConversation[conversationId]
    if (!hasMore || !cursor || get().isLoadingMessages) return

    set({ isLoadingMessages: true })
    try {
      const res = await chatService.getMessages(conversationId, cursor)
      set((state) => {
        const currentMsgs = state.messagesByConversation[conversationId] || []
        const existingIds = new Set(currentMsgs.map((m) => m.messageId))
        const newOlderMsgs = res.messages.filter((m) => !existingIds.has(m.messageId))

        return {
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: [...newOlderMsgs, ...currentMsgs],
          },
          nextCursorByConversation: {
            ...state.nextCursorByConversation,
            [conversationId]: res.nextCursor,
          },
          hasMoreByConversation: {
            ...state.hasMoreByConversation,
            [conversationId]: res.hasMore,
          },
          isLoadingMessages: false,
        }
      })
    } catch {
      set({ isLoadingMessages: false })
    }
  },

  sendMessage: async (conversationId: string, content: string) => {
    const trimmed = content.trim()
    if (!trimmed) return

    const currentUser = useAuthStore.getState().user
    const randomSuffix =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().slice(0, 8)
        : Date.now().toString(36)
    const tempId = `temp-${Date.now()}-${randomSuffix}`

    const optimisticMessage: ChatMessage = {
      messageId: tempId,
      tempId,
      conversationId,
      senderUserId: currentUser?.userId || '',
      senderName: currentUser?.fullName || '',
      senderAvatarUrl: null,
      isSender: true,
      messageType: 'text',
      content: trimmed,
      attachmentUrl: null,
      createdAt: new Date().toISOString(),
      deliveryStatus: 'sending',
    }

    set((state) => {
      const currentList = state.messagesByConversation[conversationId] || []
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: [...currentList, optimisticMessage],
        },
      }
    })

    try {
      let confirmedMsg: ChatMessage | null = null

      if (chatService.isConnected()) {
        const res = await chatService.sendMessage(conversationId, trimmed)
        if (res.success && res.data) {
          confirmedMsg = {
            ...res.data,
            isSender: true,
            deliveryStatus: 'sent',
          }
        }
      }

      if (!confirmedMsg) {
        const restMsg = await chatService.sendMessageRest(conversationId, trimmed)
        if (restMsg) {
          confirmedMsg = {
            ...restMsg,
            isSender: true,
            deliveryStatus: 'sent',
          }
        }
      }

      if (confirmedMsg) {
        set((state) => {
          const list = state.messagesByConversation[conversationId] || []
          const updatedList = list.map((m) => (m.tempId === tempId ? confirmedMsg! : m))

          const updatedConvs = state.conversations.map((c) =>
            c.conversationId === conversationId
              ? {
                  ...c,
                  lastMessageContent: trimmed,
                  lastMessageAt: confirmedMsg!.createdAt,
                }
              : c
          )

          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: updatedList,
            },
            conversations: updatedConvs,
          }
        })
      } else {
        throw new Error('Gửi tin nhắn thất bại')
      }
    } catch (err: unknown) {
      const errorText =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error)?.message ||
        'Mất kết nối mạng. Không thể gửi.'

      set((state) => {
        const list = state.messagesByConversation[conversationId] || []
        return {
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: list.map((m) =>
              m.tempId === tempId
                ? {
                    ...m,
                    deliveryStatus: 'failed',
                    errorText,
                  }
                : m
            ),
          },
        }
      })
    }
  },

  retrySendMessage: async (conversationId: string, tempId: string) => {
    const list = get().messagesByConversation[conversationId] || []
    const target = list.find((m) => m.tempId === tempId)
    if (!target) return

    set((state) => {
      const currentList = state.messagesByConversation[conversationId] || []
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: currentList.map((m) =>
            m.tempId === tempId ? { ...m, deliveryStatus: 'sending', errorText: undefined } : m
          ),
        },
      }
    })

    try {
      let confirmedMsg: ChatMessage | null = null

      if (chatService.isConnected()) {
        const res = await chatService.sendMessage(conversationId, target.content)
        if (res.success && res.data) {
          confirmedMsg = {
            ...res.data,
            isSender: true,
            deliveryStatus: 'sent',
          }
        }
      }

      if (!confirmedMsg) {
        const restMsg = await chatService.sendMessageRest(conversationId, target.content)
        if (restMsg) {
          confirmedMsg = {
            ...restMsg,
            isSender: true,
            deliveryStatus: 'sent',
          }
        }
      }

      if (confirmedMsg) {
        set((state) => {
          const currentList = state.messagesByConversation[conversationId] || []
          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: currentList.map((m) => (m.tempId === tempId ? confirmedMsg! : m)),
            },
          }
        })
      } else {
        throw new Error('Gửi tin nhắn thất bại')
      }
    } catch (err: unknown) {
      const errorText =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error)?.message ||
        'Không thể gửi tin nhắn'

      set((state) => {
        const currentList = state.messagesByConversation[conversationId] || []
        return {
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: currentList.map((m) =>
              m.tempId === tempId
                ? {
                    ...m,
                    deliveryStatus: 'failed',
                    errorText,
                  }
                : m
            ),
          },
        }
      })
    }
  },

  sendImage: async (conversationId: string, file: File) => {
    set({ isUploading: true })
    try {
      const uploadedMsg = await chatService.uploadAttachment(conversationId, file)
      set((state) => {
        const list = state.messagesByConversation[conversationId] || []
        const exists = list.some((m) => m.messageId === uploadedMsg.messageId)
        const updatedList: ChatMessage[] = exists
          ? list
          : [...list, { ...uploadedMsg, isSender: true, deliveryStatus: 'sent' as const }]

        const updatedConvs = state.conversations.map((c) =>
          c.conversationId === conversationId
            ? {
                ...c,
                lastMessageContent: '[Hình ảnh]',
                lastMessageAt: uploadedMsg.createdAt,
              }
            : c
        )

        return {
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: updatedList,
          },
          conversations: updatedConvs,
          isUploading: false,
        }
      })
    } catch (err: unknown) {
      set({ isUploading: false })
      toast.error('Tải ảnh lên thất bại. Vui lòng thử lại.')
      throw err
    }
  },

  deleteMessage: async (conversationId: string, messageId: string) => {
    try {
      await chatService.deleteMessageViaSocket(conversationId, messageId)
      get().handleMessageDeleted({ conversationId, messageId })
    } catch {
      await chatService.deleteMessage(messageId)
      get().handleMessageDeleted({ conversationId, messageId })
    }
  },

  markSeen: async (conversationId: string) => {
    await chatService.markSeen(conversationId)
    set((state) => {
      const updatedConvs = state.conversations.map((c) =>
        c.conversationId === conversationId ? { ...c, unreadCount: 0 } : c
      )
      const unreadTotal = updatedConvs.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
      return { conversations: updatedConvs, unreadTotal }
    })
  },

  sendTyping: (conversationId: string, isTyping: boolean) => {
    if (!isTyping) {
      if (typingDebounceTimer) {
        clearTimeout(typingDebounceTimer)
        typingDebounceTimer = null
      }
      chatService.sendTypingStop(conversationId)
      return
    }

    chatService.sendTypingStart(conversationId)

    if (typingDebounceTimer) {
      clearTimeout(typingDebounceTimer)
    }

    typingDebounceTimer = setTimeout(() => {
      chatService.sendTypingStop(conversationId)
      typingDebounceTimer = null
    }, 1500)
  },

  handleIncomingMessage: (message: ChatMessage) => {
    const { activeConversationId, soundEnabled } = get()
    const isCurrentActive = activeConversationId === message.conversationId
    const currentUser = useAuthStore.getState().user
    const isSender = String(currentUser?.userId) === String(message.senderUserId)

    set((state) => {
      const list = state.messagesByConversation[message.conversationId] || []
      const existingIndex = list.findIndex(
        (m) =>
          m.messageId === message.messageId ||
          (m.tempId && m.content === message.content && isSender)
      )

      let updatedList: ChatMessage[]
      if (existingIndex >= 0) {
        updatedList = [...list]
        updatedList[existingIndex] = { ...message, isSender, deliveryStatus: 'sent' }
      } else {
        updatedList = [...list, { ...message, isSender, deliveryStatus: 'sent' }]
      }

      const convExists = state.conversations.some(
        (c) => c.conversationId === message.conversationId
      )
      let updatedConvs: ConversationSummary[]

      if (convExists) {
        updatedConvs = state.conversations.map((c) => {
          if (c.conversationId === message.conversationId) {
            return {
              ...c,
              lastMessageContent:
                message.messageType === 'image' ? '[Hình ảnh]' : message.content,
              lastMessageAt: message.createdAt,
              unreadCount: isCurrentActive || isSender ? 0 : (c.unreadCount || 0) + 1,
            }
          }
          return c
        })
      } else {
        updatedConvs = state.conversations
      }

      updatedConvs.sort((a, b) => {
        const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0
        const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0
        return timeB - timeA
      })

      const unreadTotal = updatedConvs.reduce((sum, c) => sum + (c.unreadCount || 0), 0)

      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [message.conversationId]: updatedList,
        },
        conversations: updatedConvs,
        unreadTotal,
      }
    })

    if (!isSender) {
      if (soundEnabled) {
        playNotificationSound()
      }

      if (!isCurrentActive) {
        const preview = message.messageType === 'image' ? 'đã gửi một hình ảnh' : message.content
        toast.info(message.senderName, {
          description: preview.length > 60 ? `${preview.slice(0, 60)}...` : preview,
        })
      } else {
        void chatService.markSeen(message.conversationId)
      }
    }
  },

  handleMessageDeleted: ({ conversationId, messageId }: WsMessageDeletedPayload) => {
    set((state) => {
      const list = state.messagesByConversation[conversationId] || []
      const filtered = list.filter((m) => m.messageId !== messageId && m.tempId !== messageId)

      const lastMsg = filtered[filtered.length - 1]
      const updatedConvs = state.conversations.map((c) => {
        if (c.conversationId === conversationId) {
          return {
            ...c,
            lastMessageContent: lastMsg
              ? lastMsg.messageType === 'image'
                ? '[Hình ảnh]'
                : lastMsg.content
              : null,
            lastMessageAt: lastMsg ? lastMsg.createdAt : c.createdAt,
          }
        }
        return c
      })

      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: filtered,
        },
        conversations: updatedConvs,
      }
    })
  },

  handleMessagesSeen: (_payload: WsMessagesSeenPayload) => {
    // Có thể bổ sung trạng thái seen cho từng tin nhắn nếu cần
  },

  handleUserTyping: ({ conversationId, userId, fullName }: WsTypingPayload) => {
    const currentActive = get().activeConversationId
    if (currentActive !== conversationId) return

    set((state) => {
      const roomTyping = state.typingUsers[conversationId] || {}
      return {
        typingUsers: {
          ...state.typingUsers,
          [conversationId]: {
            ...roomTyping,
            [userId]: { fullName, timestamp: Date.now() },
          },
        },
      }
    })
  },

  handleUserStopTyping: ({ conversationId, userId }: WsUserStopTypingPayload) => {
    set((state) => {
      const roomTyping = state.typingUsers[conversationId] || {}
      if (!roomTyping[userId]) return state

      const updatedRoom = { ...roomTyping }
      delete updatedRoom[userId]

      return {
        typingUsers: {
          ...state.typingUsers,
          [conversationId]: updatedRoom,
        },
      }
    })
  },
})
