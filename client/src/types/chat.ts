/**
 * ============================================================================
 * CHAT & REAL-TIME MESSAGING TYPES
 * ============================================================================
 */

// 1. ENUMS & UNION TYPES
export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed'
export type ConversationStatus = 'active' | 'archived'
export type MessageType = 'text' | 'image' | 'flex'

export interface ChatFlexText {
  type: 'text'
  text: string
  size?: string
  color?: string
  weight?: 'regular' | 'bold'
  flex?: number
  wrap?: boolean
}

export interface ChatFlexButton {
  type: 'button'
  action: {
    type: 'uri'
    label: string
    uri: string
  }
  style?: 'primary' | 'secondary' | 'link'
  color?: string
}

export interface ChatFlexSeparator {
  type: 'separator'
  color?: string
}

export interface ChatFlexImage {
  type: 'image'
  url: string
  aspectRatio?: string
  aspectMode?: 'cover' | 'fit'
}

export interface ChatFlexBox {
  type: 'box'
  layout: 'horizontal' | 'vertical' | 'baseline'
  contents: ChatFlexComponent[]
  backgroundColor?: string
}

export type ChatFlexComponent =
  | ChatFlexBox
  | ChatFlexText
  | ChatFlexButton
  | ChatFlexSeparator
  | ChatFlexImage

export interface ChatFlexBubble {
  type: 'bubble'
  size?: string
  header?: ChatFlexBox
  hero?: ChatFlexImage
  body?: ChatFlexBox
  footer?: ChatFlexBox
}

export interface ChatFlexMessage {
  type: 'flex'
  altText: string
  contents: ChatFlexBubble
}
export type MemberChatEligibility =
  | 'NO_ACTIVE_SUBSCRIPTION'
  | 'NO_PT_PACKAGE'
  | 'PT_NOT_SELECTED'
  | 'READY'

// 2. DOMAIN MODELS & ENTITIES
export interface ConversationParticipant {
  userId: string
  fullName: string
  avatarUrl: string | null
  role: 'member' | 'trainer'
  memberId?: string
  memberCode?: string
  staffId?: string
  specialty?: string | null
}

export interface ConversationSummary {
  conversationId: string
  status: ConversationStatus
  participant: ConversationParticipant
  lastMessageContent: string | null
  lastMessageAt: string | null
  unreadCount: number
  createdAt: string
  updatedAt: string
}

export interface ChatMessage {
  messageId: string
  conversationId: string
  senderUserId: string
  senderName: string
  senderAvatarUrl: string | null
  isSender: boolean
  messageType: MessageType
  content: string
  flexPayload?: ChatFlexMessage | null
  attachmentUrl: string | null
  createdAt: string
  // Trạng thái cục bộ cho Optimistic UI
  deliveryStatus?: MessageDeliveryStatus
  tempId?: string
  errorText?: string
}

// 3. DTOS & WEBSOCKET PAYLOADS
export interface WsTypingPayload {
  conversationId: string
  userId: string
  fullName: string
}

export interface WsUserStopTypingPayload {
  conversationId: string
  userId: string
}

export interface WsMessagesSeenPayload {
  conversationId: string
  seenByUserId: string
  seenAt: string
}

export interface WsMessageDeletedPayload {
  conversationId: string
  messageId: string
}

export interface WsAckResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// 4. QUERY PARAMS & RESPONSES
export interface MessagesListResponse {
  messages: ChatMessage[]
  nextCursor: string | null
  hasMore: boolean
}

export interface UploadAttachmentResponse {
  message: ChatMessage
}

export interface ActiveMemberConversationResult {
  eligibility: MemberChatEligibility
  conversation: ConversationSummary | null
  primaryTrainer?: {
    staffId: string
    userId: string
    fullName: string
    avatarUrl: string | null
    specialty?: string | null
  } | null
}
