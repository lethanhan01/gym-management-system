import { useEffect, useRef, useState, useMemo } from 'react'
import {
  ChevronUp,
  Lock,
  MessageSquare,
  Sparkles,
} from 'lucide-react'
import { format, isToday, isYesterday, isValid, parseISO } from 'date-fns'
import { vi, ja } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import type { ChatMessage, ConversationSummary } from '@/types/chat'
import { Button } from '@/components/ui/actions'
import { EmptyState } from '@/components/ui/feedback'
import { Box, Flex } from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { cn } from '@/utils/cn'
import { ChatImageModal } from './ChatImageModal'
import { ChatMessageBubble } from './ChatMessageBubble'
import { ChatTypingIndicator } from './ChatTypingIndicator'
import { ChatWindowSkeleton } from './ChatWindowSkeleton'

export interface ChatWindowProps {
  conversation: ConversationSummary | null
  messages: ChatMessage[]
  currentUserId: string
  isLoading?: boolean
  isLoadingMore?: boolean
  hasMore?: boolean
  typingUsers?: Record<string, { fullName: string; timestamp: number }>
  className?: string
  onLoadMore?: () => void
  onDeleteMessage?: (messageId: string) => Promise<void>
  onRetryMessage?: (tempId: string) => Promise<void>
}

export function ChatWindow({
  conversation,
  messages,
  currentUserId,
  isLoading = false,
  isLoadingMore = false,
  hasMore = false,
  typingUsers = {},
  className,
  onLoadMore,
  onDeleteMessage,
  onRetryMessage,
}: Readonly<ChatWindowProps>) {
  const { t, i18n } = useTranslation('chat')
  const isJa = i18n.language.startsWith('ja')
  const scrollContainerRef = useRef<HTMLElement | null>(null)
  const bottomAnchorRef = useRef<HTMLElement | null>(null)

  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const formatDateSeparator = (dateStr: string): string => {
    try {
      const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr)
      if (!isValid(d)) return ''
      if (isToday(d)) return t('today', 'Hôm nay')
      if (isYesterday(d)) return t('yesterday', 'Hôm qua')
      if (isJa) {
        return format(d, 'yyyy年MM月dd日 (EEEE)', { locale: ja })
      }
      return format(d, 'EEEE, dd/MM/yyyy', { locale: vi })
    } catch {
      return dateStr
    }
  }

  const groupedMessages = useMemo(() => {
    const groups: Array<{ dateKey: string; messages: ChatMessage[] }> = []
    let currentDateKey = ''
    let currentGroup: ChatMessage[] = []

    messages.forEach((msg) => {
      try {
        const d = parseISO(msg.createdAt)
        const dateKey = isValid(d) ? format(d, 'yyyy-MM-dd') : 'unknown'
        if (dateKey !== currentDateKey) {
          if (currentGroup.length > 0) {
            groups.push({ dateKey: currentDateKey, messages: currentGroup })
          }
          currentDateKey = dateKey
          currentGroup = [msg]
        } else {
          currentGroup.push(msg)
        }
      } catch {
        currentGroup.push(msg)
      }
    })

    if (currentGroup.length > 0) {
      groups.push({ dateKey: currentDateKey, messages: currentGroup })
    }

    return groups
  }, [messages])

  const activeTypers = useMemo(() => {
    return Object.values(typingUsers).filter(Boolean)
  }, [typingUsers])

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, activeTypers.length])

  const handleConfirmDelete = async () => {
    if (!deletingMessageId || !onDeleteMessage) return
    setIsDeleting(true)
    try {
      await onDeleteMessage(deletingMessageId)
      setDeletingMessageId(null)
    } finally {
      setIsDeleting(false)
    }
  }

  if (!conversation) {
    return (
      <Flex as="section" align="center" justify="center" className={cn('h-full w-full p-6', className)}>
        <EmptyState
          icon={<MessageSquare size={36} />}
          title={t('selectStudent', 'Chọn cuộc trò chuyện để bắt đầu')}
          description={t(
            'selectStudentDesc',
            'Chọn một cuộc trò chuyện từ danh sách hoặc nhắn tin trực tiếp với Huấn luyện viên.'
          )}
          size="lg"
        />
      </Flex>
    )
  }

  const isArchived = conversation.status === 'archived'

  return (
    <Flex as="section" direction="column" className={cn('relative h-full overflow-hidden bg-surface-sunken', className)}>
      {isArchived && (
        <Flex
          as="aside"
          align="center"
          justify="center"
          gap={2}
          className="border-b border-status-warning-border bg-status-warning-bg py-2.5 px-4 text-xs font-medium text-status-warning-fg"
        >
          <Lock size={14} className="shrink-0" />
          <p>{t('archivedNotice', 'Cuộc trò chuyện đã lưu trữ (chế độ chỉ đọc).')}</p>
        </Flex>
      )}

      <Box
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth"
      >
        {hasMore && (
          <Flex justify="center" className="pt-1 pb-2">
            <Button
              variant="outline-white"
              size="xs"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              loading={isLoadingMore}
              leftIcon={<ChevronUp size={13} />}
            >
              {t('loadMore', 'Tải thêm tin nhắn cũ')}
            </Button>
          </Flex>
        )}

        {isLoading && messages.length === 0 && <ChatWindowSkeleton />}

        {!isLoading && messages.length === 0 && (
          <Flex align="center" justify="center" className="h-full min-h-64">
            <EmptyState
              icon={<Sparkles size={28} />}
              title={t('noMessages', 'Chưa có tin nhắn nào')}
              description={t('noMessagesDesc', 'Hãy gửi lời chào đầu tiên để bắt đầu trao đổi!')}
              size="sm"
            />
          </Flex>
        )}

        {groupedMessages.map((group) => (
          <section key={group.dateKey} className="space-y-3">
            {group.dateKey !== 'unknown' && (
              <Flex align="center" justify="center" className="my-4">
                <time
                  dateTime={group.dateKey}
                  className="rounded-full bg-surface-card border border-line-subtle px-3 py-1 text-[11px] font-medium text-fg-secondary shadow-xs"
                >
                  {formatDateSeparator(group.dateKey)}
                </time>
              </Flex>
            )}

            {group.messages.map((msg) => (
              <ChatMessageBubble
                key={msg.messageId || msg.tempId}
                msg={msg}
                currentUserId={currentUserId}
                conversationParticipant={conversation.participant}
                onSelectImage={setSelectedImage}
                onDeleteClick={setDeletingMessageId}
                onRetryMessage={onRetryMessage}
              />
            ))}
          </section>
        ))}

        <ChatTypingIndicator activeTypers={activeTypers} />

        <Box ref={bottomAnchorRef} />
      </Box>

      <ChatImageModal
        open={Boolean(selectedImage)}
        imageUrl={selectedImage}
        onClose={() => setSelectedImage(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingMessageId)}
        onClose={() => setDeletingMessageId(null)}
        onConfirm={handleConfirmDelete}
        title={t('deleteConfirmTitle', 'Thu hồi tin nhắn này?')}
        description={t(
          'deleteConfirmDesc',
          'Tin nhắn sẽ bị xóa vĩnh viễn khỏi cuộc trò chuyện của cả hai bên. Hành động này không thể hoàn tác.'
        )}
        confirmLabel={t('confirmDelete', 'Thu hồi')}
        cancelLabel={t('cancel', 'Hủy')}
        variant="danger"
        loading={isDeleting}
      />
    </Flex>
  )
}
