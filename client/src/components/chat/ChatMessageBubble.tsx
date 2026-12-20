import { AlertCircle, CheckCheck, Clock, MoreVertical, RotateCcw, Trash2 } from 'lucide-react'
import { format, isValid, parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import type { ChatMessage } from '@/types/chat'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Avatar, Image } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/overlay'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'
import { ChatFlexBubble } from './ChatFlexBubble'

export interface ChatMessageBubbleProps {
  msg: ChatMessage
  currentUserId: string
  conversationParticipant?: { avatarUrl?: string | null; fullName?: string | null }
  onSelectImage: (url: string) => void
  onDeleteClick: (messageId: string) => void
  onRetryMessage?: (tempId: string) => Promise<void>
}

function formatMessageTime(dateStr: string): string {
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr)
    return isValid(d) ? format(d, 'HH:mm') : ''
  } catch {
    return ''
  }
}

export function ChatMessageBubble({
  msg,
  currentUserId,
  conversationParticipant,
  onSelectImage,
  onDeleteClick,
  onRetryMessage,
}: Readonly<ChatMessageBubbleProps>) {
  const { t } = useTranslation('chat')
  const viewerRole = useAuthStore((s) => s.user?.roles[0])

  const isMine =
    msg.isSender ||
    String(msg.senderUserId) === String(currentUserId) ||
    msg.deliveryStatus === 'sending' ||
    msg.deliveryStatus === 'failed'

  const timeStr = formatMessageTime(msg.createdAt)
  const isFailed = msg.deliveryStatus === 'failed'
  const isSending = msg.deliveryStatus === 'sending'
  const isFlex = msg.messageType === 'flex'

  return (
    <Flex
      as="article"
      align="end"
      gap={2}
      className={cn(
        'group relative text-sm',
        isMine ? 'justify-end' : 'justify-start'
      )}
    >
      {!isMine && (
        <Avatar
          src={msg.senderAvatarUrl || conversationParticipant?.avatarUrl}
          name={msg.senderName || conversationParticipant?.fullName || t('sender', 'Người gửi')}
          size="sm"
          className="mb-1 shrink-0"
        />
      )}

      {isMine && !isSending && !isFailed && !isFlex ? (
        <Flex align="center" className="opacity-70 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity mb-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="icon"
                size="compact"
                className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-full text-fg-secondary hover:text-fg-primary hover:bg-surface-card-hover active:scale-95 transition-all shrink-0 p-0 border-0"
                aria-label={t('messageOptions', 'Tùy chọn tin nhắn')}
              >
                <MoreVertical size={16} aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top">
              <DropdownMenuItem
                destructive
                onClick={() => onDeleteClick(msg.messageId)}
                className="text-xs gap-2"
              >
                <Trash2 size={13} aria-hidden="true" />
                <Text className="text-xs text-current">{t('deleteMessage', 'Thu hồi tin nhắn')}</Text>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Flex>
      ) : null}

      <Box
        className={cn(
          'relative rounded-2xl shadow-md transition-all',
          isFlex ? 'max-w-[88%] sm:max-w-sm p-2' : 'max-w-[78%] sm:max-w-[70%] p-3',
          isMine
            ? 'bg-action-primary-soft border border-action-primary-soft-border text-fg-primary rounded-br-xs'
            : 'bg-surface-card border border-line-subtle text-fg-primary rounded-bl-xs'
        )}
      >
        {!isMine && (
          <p className="mb-1 text-xs font-semibold text-action-accent">
            {msg.senderName || conversationParticipant?.fullName || t('sender', 'Người gửi')}
          </p>
        )}

        {isFlex && msg.flexPayload ? (
          <ChatFlexBubble
            flex={msg.flexPayload}
            viewerRole={viewerRole}
            fallbackText={msg.content}
          />
        ) : msg.messageType === 'image' && msg.attachmentUrl ? (
          <Box className="space-y-1">
            <Button
              type="button"
              variant="plain"
              className="relative overflow-hidden rounded-xl cursor-pointer group/img max-h-72 border border-line-subtle w-full text-left block"
              onClick={() => onSelectImage(msg.attachmentUrl!)}
            >
              <Image
                src={msg.attachmentUrl}
                alt="Đính kèm"
                fit="cover"
                radius="xl"
                className="w-full h-auto transition-transform duration-200 group-hover/img:scale-105"
                containerClassName="w-full"
              />
              <Flex
                align="center"
                justify="center"
                className="absolute inset-0 bg-surface-overlay opacity-0 group-hover/img:opacity-100 transition-opacity text-fg-primary text-xs font-medium"
              >
                {t('viewImage', 'Xem ảnh')}
              </Flex>
            </Button>
            {msg.content && msg.content !== '[Hình ảnh]' && msg.content !== '[画像]' && (
              <p className="text-sm whitespace-pre-wrap break-words mt-1 leading-relaxed">
                {msg.content}
              </p>
            )}
          </Box>
        ) : (
          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
            {msg.content}
          </p>
        )}

        <Flex
          as="footer"
          align="center"
          className={cn(
            'mt-1.5 gap-1.5 text-[10px]',
            isMine ? 'justify-end text-fg-secondary' : 'text-fg-subtle'
          )}
        >
          <time dateTime={msg.createdAt}>{timeStr}</time>
          {isMine && (
            <Text className="inline-flex items-center text-[10px] text-current">
              {isSending && <Clock size={11} className="text-status-warning-fg animate-spin" aria-hidden="true" />}
              {isFailed && (
                <Text className="inline-flex items-center gap-1 text-[10px] text-status-danger-fg">
                  <AlertCircle size={11} aria-hidden="true" />
                  {t('sendFailed', 'Lỗi')}
                </Text>
              )}
              {!isSending && !isFailed && (
                <CheckCheck size={13} className="text-action-accent" aria-hidden="true" />
              )}
            </Text>
          )}
        </Flex>
      </Box>

      {isFailed && msg.tempId && onRetryMessage && (
        <Button
          variant="text"
          size="sm"
          onClick={() => onRetryMessage(msg.tempId!)}
          className="h-8 px-2 text-xs text-status-danger-fg hover:bg-status-danger-bg rounded-lg shrink-0"
          title={t('retry', 'Thử lại')}
        >
          <RotateCcw size={13} className="mr-1" aria-hidden="true" />
          {t('retry', 'Thử lại')}
        </Button>
      )}
    </Flex>
  )
}
