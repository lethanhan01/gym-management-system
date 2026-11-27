import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  MessageSquare,
  X,
  Maximize2,
  ArrowLeft,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chat.store'
import { Button } from '@/components/ui/actions'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { ChatWidgetHeaderInfo } from './ChatWidgetHeaderInfo'
import { FloatingChatBody } from './FloatingChatBody'

export function FloatingChatWidget() {
  const { t } = useTranslation('chat')
  const navigate = useNavigate()
  const location = useLocation()

  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const isFloatingOpen = useChatStore((state) => state.isFloatingOpen)
  const toggleFloating = useChatStore((state) => state.toggleFloating)
  const closeFloating = useChatStore((state) => state.closeFloating)
  const conversations = useChatStore((state) => state.conversations)
  const activeConversationId = useChatStore((state) => state.activeConversationId)
  const setActiveConversation = useChatStore((state) => state.setActiveConversation)
  const unreadTotal = useChatStore((state) => state.unreadTotal)
  const messagesByConversation = useChatStore((state) => state.messagesByConversation)
  const hasMoreByConversation = useChatStore((state) => state.hasMoreByConversation)
  const typingUsers = useChatStore((state) => state.typingUsers)
  const isUploading = useChatStore((state) => state.isUploading)
  const isLoadingConversations = useChatStore((state) => state.isLoadingConversations)
  const isLoadingMessages = useChatStore((state) => state.isLoadingMessages)

  const sendMessage = useChatStore((state) => state.sendMessage)
  const retrySendMessage = useChatStore((state) => state.retrySendMessage)
  const sendImage = useChatStore((state) => state.sendImage)
  const deleteMessage = useChatStore((state) => state.deleteMessage)
  const sendTyping = useChatStore((state) => state.sendTyping)
  const loadMoreMessages = useChatStore((state) => state.loadMoreMessages)

  const [isTrainerListView, setIsTrainerListView] = useState(true)

  const isMember = user?.roles.includes('member') ?? false
  const isTrainer = user?.roles.some((r) => r === 'trainer' || (r as string) === 'pt') ?? false

  const isEligible = isAuthenticated && (isMember || isTrainer)
  const isCurrentlyOnChatPage =
    location.pathname === '/member/chat' || location.pathname === '/trainer/chat'

  const currentConversation = useMemo(() => {
    if (!activeConversationId) return null
    return conversations.find((c) => c.conversationId === activeConversationId) || null
  }, [conversations, activeConversationId])

  useEffect(() => {
    if (isFloatingOpen && isMember && conversations.length > 0 && !activeConversationId) {
      const activeOne = conversations.find((c) => c.status === 'active') || conversations[0]
      if (activeOne) {
        void setActiveConversation(activeOne.conversationId)
      }
    }
  }, [isFloatingOpen, isMember, conversations, activeConversationId, setActiveConversation])

  if (!isEligible || isCurrentlyOnChatPage) {
    return null
  }

  const handleExpandToFullPage = () => {
    closeFloating()
    if (isMember) {
      navigate('/member/chat')
    } else {
      navigate('/trainer/chat')
    }
  }

  const activeMessages = activeConversationId
    ? messagesByConversation[activeConversationId] || []
    : []

  const activeTypingForRoom = activeConversationId
    ? typingUsers[activeConversationId] || {}
    : {}

  const unreadCountLabel = unreadTotal > 99 ? '99+' : unreadTotal
  const unreadSuffix = unreadTotal > 0 ? ` (${unreadCountLabel} ${t('unreadShort', 'tin chưa đọc')})` : ''
  const openChatAriaLabel = `${t('openChat', 'Mở khung trò chuyện')}${unreadSuffix}`

  return (
    <>
      {!isFloatingOpen && (
        <aside className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40">
          <Box className="relative group transition-transform duration-300 hover:scale-110 active:scale-95">
            <Button
              type="button"
              variant="icon"
              size="lg"
              data-no-sweep
              onClick={toggleFloating}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-action-accent text-surface-base shadow-glass focus:outline-hidden focus:ring-2 focus:ring-action-accent ring-offset-2 ring-offset-surface-base p-0 border-0"
              aria-label={openChatAriaLabel}
            >
              <MessageSquare
                size={26}
                className="stroke-[2.4] text-surface-base"
                aria-hidden="true"
              />
            </Button>

            {unreadTotal > 0 && (
              <Text
                data-testid="chat-widget-unread-badge"
                className="pointer-events-none absolute -top-1 -right-1 z-10 flex h-6 min-w-6 items-center justify-center rounded-full bg-status-danger-solid border border-surface-base px-1.5 text-xs font-bold text-fg-on-solid shadow-md animate-in fade-in zoom-in-75 duration-200"
                aria-hidden="true"
              >
                {unreadTotal > 99 ? '99+' : unreadTotal}
              </Text>
            )}
          </Box>
        </aside>
      )}

      {isFloatingOpen && (
        <Flex
          as="aside"
          direction="column"
          data-testid="floating-chat-card"
          className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 h-120 sm:h-128 max-h-[78vh] sm:max-h-[82vh] w-[calc(100vw-32px)] sm:w-96 overflow-hidden rounded-2xl border border-line-subtle bg-surface-card shadow-glass backdrop-blur-2xl animate-in zoom-in-95 duration-200"
        >
          <Flex
            as="header"
            align="center"
            justify="between"
            className="border-b border-line-subtle px-4 py-3 bg-surface-card/90 backdrop-blur-md"
          >
            {isTrainer && !isTrainerListView && (
              <Button
                variant="icon"
                size="sm"
                onClick={() => {
                  setIsTrainerListView(true)
                  void setActiveConversation(null)
                }}
                className="h-8 w-8 text-fg-secondary hover:text-fg-primary"
                aria-label={t('studentList', 'Danh sách học viên')}
              >
                <ArrowLeft size={16} aria-hidden="true" />
              </Button>
            )}

            <Flex align="center" className="gap-2.5 min-w-0 flex-1 pl-1">
              <ChatWidgetHeaderInfo
                isMember={isMember}
                isTrainer={isTrainer}
                isTrainerListView={isTrainerListView}
                currentConversation={currentConversation}
                unreadTotal={unreadTotal}
              />
            </Flex>

            <Flex align="center" gap={1} className="shrink-0">
              <Button
                variant="icon"
                size="sm"
                onClick={handleExpandToFullPage}
                title={t('fullscreen', 'Mở toàn màn hình')}
                className="h-8 w-8 text-fg-secondary hover:text-fg-primary"
                aria-label={t('fullscreen', 'Mở toàn màn hình')}
              >
                <Maximize2 size={15} aria-hidden="true" />
              </Button>
              <Button
                variant="icon"
                size="sm"
                onClick={closeFloating}
                title={t('close', 'Đóng')}
                className="h-8 w-8 text-fg-secondary hover:text-fg-primary"
                aria-label={t('close', 'Đóng')}
              >
                <X size={16} aria-hidden="true" />
              </Button>
            </Flex>
          </Flex>

          <FloatingChatBody
            isMember={isMember}
            isTrainer={isTrainer}
            isTrainerListView={isTrainerListView}
            currentConversation={currentConversation}
            activeMessages={activeMessages}
            userId={String(user?.userId || '')}
            isLoadingMessages={isLoadingMessages}
            hasMoreByConversation={hasMoreByConversation}
            activeTypingForRoom={activeTypingForRoom}
            isUploading={isUploading}
            isLoadingConversations={isLoadingConversations}
            conversations={conversations}
            onLoadMore={(convId) => loadMoreMessages(convId)}
            onDeleteMessage={(convId, msgId) => deleteMessage(convId, msgId)}
            onRetryMessage={(convId, tempId) => retrySendMessage(convId, tempId)}
            onSendMessage={(convId, content) => sendMessage(convId, content)}
            onSendImage={(convId, file) => sendImage(convId, file)}
            onSendTyping={(convId, isTyping) => sendTyping(convId, isTyping)}
            onSelectConversation={(convId) => {
              void setActiveConversation(convId)
              setIsTrainerListView(false)
            }}
            onChooseTrainer={() => {
              closeFloating()
              navigate('/member/choose-trainer')
            }}
          />
        </Flex>
      )}
    </>
  )
}

export default FloatingChatWidget
