import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Award, CreditCard, Sparkles, Users } from 'lucide-react'
import { EmptyState, Skeleton } from '@/components/ui/feedback'
import { Box, Flex, HStack, VStack } from '@/components/ui/layout'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { ChatInput } from '@/components/chat/ChatInput'
import { type ChatMessage, type ConversationSummary } from '@/types/chat'

export interface MemberChatBodyProps {
  isInitialLoading: boolean
  isViewingArchived: boolean
  memberChatEligibility: string | null
  currentConversation: ConversationSummary | null
  currentUserId: string
  activeMessages: ChatMessage[]
  isLoadingMessages: boolean
  hasMore: boolean
  typingUsers: Record<string, { fullName: string; timestamp: number }>
  isUploading: boolean
  onLoadMore: () => void
  onDeleteMessage: (msgId: string) => Promise<void>
  onRetryMessage: (tempId: string) => Promise<void>
  onSendMessage: (content: string) => Promise<void>
  onSendImage: (file: File) => Promise<void>
  onTyping: (isTyping: boolean) => void
}

export function MemberChatBody({
  isInitialLoading,
  isViewingArchived,
  memberChatEligibility,
  currentConversation,
  currentUserId,
  activeMessages,
  isLoadingMessages,
  hasMore,
  typingUsers,
  isUploading,
  onLoadMore,
  onDeleteMessage,
  onRetryMessage,
  onSendMessage,
  onSendImage,
  onTyping,
}: MemberChatBodyProps) {
  const { t } = useTranslation('chat')
  const navigate = useNavigate()

  if (isInitialLoading) {
    return (
      <VStack gap={4} className="flex-1 p-6">
        <HStack align="start" gap={3}>
          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
          <VStack gap={2}>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-16 w-64 rounded-2xl" />
          </VStack>
        </HStack>
        <Flex align="start" justify="end" gap={3}>
          <VStack align="end" gap={2}>
            <Skeleton className="h-12 w-48 rounded-2xl" />
          </VStack>
        </Flex>
        <HStack align="start" gap={3}>
          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
          <VStack gap={2}>
            <Skeleton className="h-20 w-72 rounded-2xl" />
          </VStack>
        </HStack>
      </VStack>
    )
  }

  if (isViewingArchived && currentConversation) {
    return (
      <ChatWindow
        conversation={currentConversation}
        messages={activeMessages}
        currentUserId={currentUserId}
        isLoading={isLoadingMessages}
        hasMore={hasMore}
        typingUsers={typingUsers}
        className="flex-1 min-h-0"
        onLoadMore={onLoadMore}
        onDeleteMessage={onDeleteMessage}
        onRetryMessage={onRetryMessage}
      />
    )
  }

  if (memberChatEligibility === 'NO_ACTIVE_SUBSCRIPTION') {
    return (
      <Flex align="center" justify="center" className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
        <Box className="w-full max-w-lg rounded-2xl border border-line-default bg-surface-card p-5 sm:p-8 text-center shadow-xl backdrop-blur-sm">
          <EmptyState
            icon={<CreditCard size={40} className="text-action-accent" />}
            title={t('noActiveSubTitle', 'Bạn chưa có gói tập hoạt động')}
            description={t(
              'noActiveSubDesc',
              'Vui lòng đăng ký gói tập để sử dụng dịch vụ và kết nối trao đổi với Huấn luyện viên cá nhân.'
            )}
            actionLabel={t('subscribeNow', 'Đăng ký gói tập ngay')}
            onAction={() => navigate('/member/subscription/setup')}
            size="lg"
          />
        </Box>
      </Flex>
    )
  }

  if (memberChatEligibility === 'NO_PT_PACKAGE') {
    return (
      <Flex align="center" justify="center" className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
        <Box className="w-full max-w-lg rounded-2xl border border-line-default bg-surface-card p-5 sm:p-8 text-center shadow-xl backdrop-blur-sm">
          <EmptyState
            icon={<Award size={40} className="text-action-accent" />}
            title={t('noPtPackageTitle', 'Gói tập hiện tại không bao gồm Huấn luyện viên')}
            description={t(
              'noPtPackageDesc',
              'Nâng cấp lên gói tập có Huấn luyện viên cá nhân (PT) để được tư vấn lộ trình, bài tập và trao đổi trực tiếp 1:1.'
            )}
            actionLabel={t('upgradePtPackage', 'Nâng cấp gói tập có PT')}
            onAction={() => navigate('/member/subscription/setup')}
            size="lg"
          />
        </Box>
      </Flex>
    )
  }

  if (memberChatEligibility === 'PT_NOT_SELECTED') {
    return (
      <Flex align="center" justify="center" className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
        <Box className="w-full max-w-lg rounded-2xl border border-line-default bg-surface-card p-5 sm:p-8 text-center shadow-xl backdrop-blur-sm">
          <EmptyState
            icon={<Users size={40} className="text-action-accent" />}
            title={t('ptNotSelectedTitle', 'Bạn chưa chọn Huấn luyện viên cá nhân')}
            description={t(
              'ptNotSelectedDesc',
              'Gói tập của bạn đã sẵn sàng hỗ trợ 1:1. Hãy chọn Huấn luyện viên phù hợp để bắt đầu lộ trình tập luyện!'
            )}
            actionLabel={t('selectTrainerNow', 'Chọn Huấn luyện viên ngay')}
            onAction={() => navigate('/member/choose-trainer')}
            size="lg"
          />
        </Box>
      </Flex>
    )
  }

  if (currentConversation) {
    return (
      <>
        <ChatWindow
          conversation={currentConversation}
          messages={activeMessages}
          currentUserId={currentUserId}
          isLoading={isLoadingMessages}
          hasMore={hasMore}
          typingUsers={typingUsers}
          className="flex-1 min-h-0"
          onLoadMore={onLoadMore}
          onDeleteMessage={onDeleteMessage}
          onRetryMessage={onRetryMessage}
        />
        {currentConversation.status === 'active' && (
          <ChatInput
            conversationId={currentConversation.conversationId}
            isUploading={isUploading}
            className="shrink-0 rounded-none border-0 border-t border-line-default bg-surface-card shadow-none px-1.5 py-1.5 sm:px-3 sm:py-2 rogym-chat-input-safe focus-within:bg-surface-card focus-within:border-line-default"
            onSendMessage={onSendMessage}
            onSendImage={onSendImage}
            onTyping={onTyping}
          />
        )}
      </>
    )
  }

  return (
    <Flex align="center" justify="center" className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
      <EmptyState
        icon={<Sparkles size={32} />}
        title={t('readyToChatTitle', 'Sẵn sàng trao đổi')}
        description={t('readyToChatDesc', 'Khung chat sẽ kết nối với Huấn luyện viên của bạn.')}
        size="md"
      />
    </Flex>
  )
}
