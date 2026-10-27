import type { StateCreator } from 'zustand'
import type {
  ChatMessage,
  ConversationSummary,
  MemberChatEligibility,
  WsMessageDeletedPayload,
  WsMessagesSeenPayload,
  WsTypingPayload,
  WsUserStopTypingPayload,
} from '@/types/chat'

export interface ChatAudioSlice {
  soundEnabled: boolean
  setSoundEnabled: (enabled: boolean) => void
}

export interface ChatSocketSlice {
  isConnected: boolean
  initSocket: (token?: string) => void
  cleanupSocket: () => void
}

export interface ChatMessagesSlice {
  conversations: ConversationSummary[]
  activeConversationId: string | null
  messagesByConversation: Record<string, ChatMessage[]>
  nextCursorByConversation: Record<string, string | null>
  hasMoreByConversation: Record<string, boolean>
  typingUsers: Record<string, Record<string, { fullName: string; timestamp: number }>>
  unreadTotal: number
  isLoadingConversations: boolean
  isLoadingMessages: boolean
  isUploading: boolean
  memberChatEligibility: MemberChatEligibility | null

  setMemberChatEligibility: (eligibility: MemberChatEligibility | null) => void
  fetchConversations: () => Promise<void>
  fetchActiveMemberConversation: () => Promise<ConversationSummary | null>
  setActiveConversation: (conversationId: string | null) => Promise<void>
  loadMoreMessages: (conversationId: string) => Promise<void>
  sendMessage: (conversationId: string, content: string) => Promise<void>
  retrySendMessage: (conversationId: string, tempId: string) => Promise<void>
  sendImage: (conversationId: string, file: File) => Promise<void>
  deleteMessage: (conversationId: string, messageId: string) => Promise<void>
  markSeen: (conversationId: string) => Promise<void>
  sendTyping: (conversationId: string, isTyping: boolean) => void

  handleIncomingMessage: (message: ChatMessage) => void
  handleMessageDeleted: (payload: WsMessageDeletedPayload) => void
  handleMessagesSeen: (payload: WsMessagesSeenPayload) => void
  handleUserTyping: (payload: WsTypingPayload) => void
  handleUserStopTyping: (payload: WsUserStopTypingPayload) => void
}

export interface ChatUiSlice {
  isFloatingOpen: boolean
  floatingConversationId: string | null
  toggleFloating: () => void
  openFloating: (conversationId?: string) => void
  closeFloating: () => void
  clear: () => void
}

export type ChatStoreState = ChatAudioSlice &
  ChatSocketSlice &
  ChatMessagesSlice &
  ChatUiSlice

export type ChatSliceCreator<T> = StateCreator<
  ChatStoreState,
  [],
  [],
  T
>
