import { useState, useEffect, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chat.store'
import { useChatNotifications } from '@/hooks/useChatNotifications'
import { Flex } from '@/components/ui/layout'
import TrainerReviewsModal, { type TrainerModalTarget } from '@/pages/member/components/TrainerReviewsModal'
import { MemberChatHeader } from './member-chat-header'
import { MemberChatBody } from './member-chat-body'
import { MemberChatHistoryDrawer } from './member-chat-history-drawer'

export default function MemberChatPage() {
  const { i18n } = useTranslation('chat')
  const isJa = i18n.language.startsWith('ja')

  const user = useAuthStore((state) => state.user)
  const conversations = useChatStore((state) => state.conversations)
  const activeConversationId = useChatStore((state) => state.activeConversationId)
  const setActiveConversation = useChatStore((state) => state.setActiveConversation)
  const messagesByConversation = useChatStore((state) => state.messagesByConversation)
  const hasMoreByConversation = useChatStore((state) => state.hasMoreByConversation)
  const typingUsers = useChatStore((state) => state.typingUsers)
  const isLoadingMessages = useChatStore((state) => state.isLoadingMessages)
  const isUploading = useChatStore((state) => state.isUploading)
  const memberChatEligibility = useChatStore((state) => state.memberChatEligibility)

  const sendMessage = useChatStore((state) => state.sendMessage)
  const retrySendMessage = useChatStore((state) => state.retrySendMessage)
  const sendImage = useChatStore((state) => state.sendImage)
  const deleteMessage = useChatStore((state) => state.deleteMessage)
  const sendTyping = useChatStore((state) => state.sendTyping)
  const loadMoreMessages = useChatStore((state) => state.loadMoreMessages)
  const fetchConversations = useChatStore((state) => state.fetchConversations)
  const fetchActiveMemberConversation = useChatStore(
    (state) => state.fetchActiveMemberConversation
  )

  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false)
  const [isTrainerProfileOpen, setIsTrainerProfileOpen] = useState(false)

  // Chỉ mở kết nối WebSocket khi hội viên đang ở trang Trò chuyện và đủ điều kiện chat PT
  useChatNotifications({
    enabled: memberChatEligibility === 'READY',
    autoFetch: false,
  })

  const primaryConversation = useMemo(() => {
    return conversations.find((c) => c.status === 'active') || null
  }, [conversations])

  const archivedConversations = useMemo(() => {
    return conversations.filter((c) => c.status === 'archived')
  }, [conversations])

  const currentConversation = useMemo(() => {
    if (activeConversationId) {
      const found = conversations.find((c) => c.conversationId === activeConversationId)
      if (found) return found
    }
    return primaryConversation || null
  }, [conversations, activeConversationId, primaryConversation])

  const trainerForModal = useMemo((): TrainerModalTarget | null => {
    const p = primaryConversation?.participant
    if (!p?.staffId) return null
    return {
      staffId: p.staffId,
      fullName: p.fullName,
      avatarUrl: p.avatarUrl ?? null,
      specialty: p.specialty ?? null,
    }
  }, [primaryConversation])

  useEffect(() => {
    let isMounted = true
    setIsInitialLoading(true)

    void Promise.all([
      fetchConversations(),
      fetchActiveMemberConversation(),
    ]).finally(() => {
      if (isMounted) {
        setIsInitialLoading(false)
      }
    })

    return () => {
      isMounted = false
    }
  }, [fetchConversations, fetchActiveMemberConversation])

  const isViewingArchived = currentConversation?.status === 'archived'

  const activeMessages = useMemo(() => {
    return currentConversation
      ? messagesByConversation[currentConversation.conversationId] || []
      : []
  }, [currentConversation, messagesByConversation])

  const activeTypingForRoom = useMemo(() => {
    return currentConversation
      ? typingUsers[currentConversation.conversationId] || {}
      : {}
  }, [currentConversation, typingUsers])

  const handleBackToPrimary = useCallback(() => {
    if (primaryConversation) {
      setActiveConversation(primaryConversation.conversationId)
    }
  }, [primaryConversation, setActiveConversation])

  const handleLoadMore = useCallback(() => {
    if (currentConversation) {
      loadMoreMessages(currentConversation.conversationId)
    }
  }, [currentConversation, loadMoreMessages])

  const handleDeleteMessage = useCallback(
    async (msgId: string) => {
      if (currentConversation) {
        await deleteMessage(currentConversation.conversationId, msgId)
      }
    },
    [currentConversation, deleteMessage]
  )

  const handleRetryMessage = useCallback(
    async (tempId: string) => {
      if (currentConversation) {
        await retrySendMessage(currentConversation.conversationId, tempId)
      }
    },
    [currentConversation, retrySendMessage]
  )

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (currentConversation) {
        await sendMessage(currentConversation.conversationId, content)
      }
    },
    [currentConversation, sendMessage]
  )

  const handleSendImage = useCallback(
    async (file: File) => {
      if (currentConversation) {
        await sendImage(currentConversation.conversationId, file)
      }
    },
    [currentConversation, sendImage]
  )

  const handleTyping = useCallback(
    (isTyping: boolean) => {
      if (currentConversation) {
        sendTyping(currentConversation.conversationId, isTyping)
      }
    },
    [currentConversation, sendTyping]
  )

  return (
    <Flex
      direction="column"
      className="h-full w-full overflow-hidden bg-surface-card"
    >
      <MemberChatHeader
        isInitialLoading={isInitialLoading}
        isViewingArchived={isViewingArchived}
        currentConversation={currentConversation}
        primaryConversation={primaryConversation}
        memberChatEligibility={memberChatEligibility}
        archivedConversationsCount={archivedConversations.length}
        hasTrainerForModal={Boolean(trainerForModal)}
        onBackToPrimary={handleBackToPrimary}
        onOpenHistory={() => setIsHistoryDrawerOpen(true)}
        onOpenTrainerProfile={() => setIsTrainerProfileOpen(true)}
      />

      <MemberChatBody
        isInitialLoading={isInitialLoading}
        isViewingArchived={isViewingArchived}
        memberChatEligibility={memberChatEligibility}
        currentConversation={currentConversation}
        currentUserId={String(user?.userId || '')}
        activeMessages={activeMessages}
        isLoadingMessages={isLoadingMessages}
        hasMore={Boolean(currentConversation && hasMoreByConversation[currentConversation.conversationId])}
        typingUsers={activeTypingForRoom}
        isUploading={isUploading}
        onLoadMore={handleLoadMore}
        onDeleteMessage={handleDeleteMessage}
        onRetryMessage={handleRetryMessage}
        onSendMessage={handleSendMessage}
        onSendImage={handleSendImage}
        onTyping={handleTyping}
      />

      <MemberChatHistoryDrawer
        open={isHistoryDrawerOpen}
        onOpenChange={setIsHistoryDrawerOpen}
        conversations={archivedConversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => {
          void setActiveConversation(id)
        }}
        isJa={isJa}
      />

      <TrainerReviewsModal
        open={isTrainerProfileOpen}
        onClose={() => setIsTrainerProfileOpen(false)}
        trainer={trainerForModal}
        readOnly
      />
    </Flex>
  )
}
