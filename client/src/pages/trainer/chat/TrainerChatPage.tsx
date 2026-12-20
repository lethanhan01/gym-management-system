import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageSquare, UtensilsCrossed } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chat.store'
import { useChatNotifications } from '@/hooks/useChatNotifications'
import { Button } from '@/components/ui/actions'
import { EmptyState } from '@/components/ui/feedback'
import { Flex } from '@/components/ui/layout'
import { Tooltip } from '@/components/ui/overlay'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { ChatInput } from '@/components/chat/ChatInput'
import { cn } from '@/utils/cn'
import { StudentConversationsSidebar } from './StudentConversationsSidebar'
import { StudentChatHeader } from './StudentChatHeader'
import { NutritionConsultModal } from './NutritionConsultModal'

export default function TrainerChatPage() {
  const { t, i18n } = useTranslation('chat')
  const isJa = i18n.language.startsWith('ja')
  const [searchParams, setSearchParams] = useSearchParams()

  const user = useAuthStore((state) => state.user)
  const conversations = useChatStore((state) => state.conversations)
  const activeConversationId = useChatStore((state) => state.activeConversationId)
  const setActiveConversation = useChatStore((state) => state.setActiveConversation)
  const messagesByConversation = useChatStore((state) => state.messagesByConversation)
  const hasMoreByConversation = useChatStore((state) => state.hasMoreByConversation)
  const typingUsers = useChatStore((state) => state.typingUsers)
  const isLoadingConversations = useChatStore((state) => state.isLoadingConversations)
  const isLoadingMessages = useChatStore((state) => state.isLoadingMessages)
  const isUploading = useChatStore((state) => state.isUploading)

  const fetchConversations = useChatStore((state) => state.fetchConversations)
  const sendMessage = useChatStore((state) => state.sendMessage)
  const retrySendMessage = useChatStore((state) => state.retrySendMessage)
  const sendImage = useChatStore((state) => state.sendImage)
  const deleteMessage = useChatStore((state) => state.deleteMessage)
  const sendTyping = useChatStore((state) => state.sendTyping)
  const loadMoreMessages = useChatStore((state) => state.loadMoreMessages)

  const targetMemberId = searchParams.get('memberId')
  const targetConvId = searchParams.get('conversationId')

  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(() =>
    Boolean(targetMemberId || targetConvId)
  )
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false)

  // Chỉ mở kết nối WebSocket khi HLV mở trang Trò chuyện và tự ngắt khi rời trang
  useChatNotifications({ enabled: true, autoFetch: false })

  useEffect(() => {
    void fetchConversations()
  }, [fetchConversations])

  useEffect(() => {
    if (isLoadingConversations) return

    if (targetConvId) {
      const found = conversations.find((c) => c.conversationId === targetConvId)
      if (found && activeConversationId !== found.conversationId) {
        void setActiveConversation(found.conversationId)
      }
      return
    }

    if (targetMemberId) {
      const found = conversations.find(
        (c) =>
          c.participant.memberId === targetMemberId ||
          c.participant.userId === targetMemberId ||
          c.participant.memberCode === targetMemberId
      )
      if (found && activeConversationId !== found.conversationId) {
        void setActiveConversation(found.conversationId)
      }
      return
    }

    if (!activeConversationId && !targetConvId && !targetMemberId && conversations.length > 0) {
      void setActiveConversation(conversations[0].conversationId)
    }
  }, [
    conversations,
    isLoadingConversations,
    targetConvId,
    targetMemberId,
    activeConversationId,
    setActiveConversation,
  ])

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter(
      (c) =>
        c.participant.fullName.toLowerCase().includes(q) ||
        c.participant.memberCode?.toLowerCase().includes(q) ||
        c.participant.memberId?.toLowerCase().includes(q)
    )
  }, [conversations, searchQuery])

  const currentConversation = useMemo(() => {
    if (!activeConversationId) return null
    return conversations.find((c) => c.conversationId === activeConversationId) || null
  }, [conversations, activeConversationId])

  const handleSelectConversation = (convId: string) => {
    void setActiveConversation(convId)
    setIsMobileChatOpen(true)
    setSearchParams({ conversationId: convId })
  }

  const activeMessages = activeConversationId
    ? messagesByConversation[activeConversationId] || []
    : []

  const activeTypingForRoom = activeConversationId ? typingUsers[activeConversationId] || {} : {}

  return (
    <section className="flex h-full w-full overflow-hidden bg-surface-card">
      <StudentConversationsSidebar
        conversations={conversations}
        filteredConversations={filteredConversations}
        activeConversationId={activeConversationId}
        isLoadingConversations={isLoadingConversations}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isMobileChatOpen={isMobileChatOpen}
        hasSelectedConversation={Boolean(currentConversation)}
        onSelectConversation={handleSelectConversation}
        isJa={isJa}
      />

      <section
        className={cn(
          'flex-1 min-h-0 min-w-0 flex flex-col bg-surface-base/30 overflow-hidden',
          !isMobileChatOpen && !currentConversation ? 'hidden md:flex' : 'flex'
        )}
      >
        {currentConversation ? (
          <>
            <StudentChatHeader
              conversation={currentConversation}
              onBackMobile={() => setIsMobileChatOpen(false)}
            />

            <ChatWindow
              conversation={currentConversation}
              messages={activeMessages}
              currentUserId={String(user?.userId || '')}
              isLoading={isLoadingMessages}
              hasMore={hasMoreByConversation[currentConversation.conversationId] || false}
              typingUsers={activeTypingForRoom}
              className="flex-1 min-h-0"
              onLoadMore={() => loadMoreMessages(currentConversation.conversationId)}
              onDeleteMessage={(msgId) => deleteMessage(currentConversation.conversationId, msgId)}
              onRetryMessage={(tempId) =>
                retrySendMessage(currentConversation.conversationId, tempId)
              }
            />

            <footer className="shrink-0">
              <ChatInput
                conversationId={currentConversation.conversationId}
                isUploading={isUploading}
                leadingAction={
                  currentConversation.participant.memberId ? (
                    <Tooltip content={t('nutritionConsult.openButton', 'Tư vấn dinh dưỡng')}>
                      <Button
                        type="button"
                        variant="icon"
                        size="compact"
                        onClick={() => setIsConsultModalOpen(true)}
                        aria-label={t('nutritionConsult.openButton', 'Tư vấn dinh dưỡng')}
                        className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full text-fg-secondary hover:text-action-accent hover:bg-surface-card-hover active:scale-95 transition-all shrink-0 p-0 border-0"
                      >
                        <UtensilsCrossed size={19} aria-hidden="true" />
                      </Button>
                    </Tooltip>
                  ) : null
                }
                className="rounded-none border-0 border-t border-line-subtle bg-surface-card shadow-none px-1.5 py-1.5 sm:px-3 sm:py-2 rogym-chat-input-safe focus-within:bg-surface-card focus-within:border-line-subtle"
                onSendMessage={(content) =>
                  sendMessage(currentConversation.conversationId, content)
                }
                onSendImage={(file) => sendImage(currentConversation.conversationId, file)}
                onTyping={(isTyping) => sendTyping(currentConversation.conversationId, isTyping)}
              />
            </footer>

            {isConsultModalOpen && currentConversation.participant.memberId ? (
              <NutritionConsultModal
                open={isConsultModalOpen}
                memberId={currentConversation.participant.memberId}
                memberName={currentConversation.participant.fullName}
                onClose={() => setIsConsultModalOpen(false)}
              />
            ) : null}
          </>
        ) : (
          <Flex align="center" justify="center" className="h-full p-4 sm:p-8">
            <EmptyState
              icon={<MessageSquare size={40} />}
              title={t('selectStudent', 'Chọn học viên để bắt đầu trò chuyện')}
              description={t(
                'selectStudentDesc',
                'Chọn một cuộc trò chuyện từ danh sách hoặc nhắn tin trực tiếp với Học viên.'
              )}
              size="lg"
            />
          </Flex>
        )}
      </section>
    </section>
  )
}
