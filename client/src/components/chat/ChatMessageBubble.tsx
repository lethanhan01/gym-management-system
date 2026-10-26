import { AlertCircle, CheckCheck, Clock, MoreVertical, RotateCcw, Trash2 } from 'lucide-react'
import { format, isValid, parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import type { ChatMessage } from '@/@types/chat'
import { Button } from '@/components/ui/actions'
import { Avatar, Image } from '@/components/ui/data-display'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/overlay'
import { cn } from '@/utils/cn'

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

  const isMine =
    msg.isSender ||
    String(msg.senderUserId) === String(currentUserId) ||
    msg.deliveryStatus === 'sending' ||
    msg.deliveryStatus === 'failed'

  const timeStr = formatMessageTime(msg.createdAt)
  const isFailed = msg.deliveryStatus === 'failed'
  const isSending = msg.deliveryStatus === 'sending'

  return (
    <div
      key={msg.messageId || msg.tempId}
      className={cn(
        'group relative flex items-end gap-2 text-sm',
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

      {isMine && !isSending && !isFailed && (
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center mb-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="icon"
                size="compact"
                className="flex h-8 w-8 items-center justify-center rounded-full text-fg-secondary hover:text-white hover:bg-white/10 active:scale-95 transition-all shrink-0 p-0 border-0"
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
                <span>{t('deleteMessage', 'Thu hồi tin nhắn')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* rogym-convention-exempt: NO_REDUNDANT_BORDER_PADDING [Speech bubble layout styling] */}
      <div
        className={cn(
          'relative max-w-[78%] sm:max-w-[70%] rounded-2xl p-3 shadow-md transition-all',
          isMine
            ? 'bg-[var(--rogym-green)]/15 border border-[var(--rogym-teal)]/30 text-white rounded-br-xs'
            : 'bg-surface-card border border-white/5 text-white/95 rounded-bl-xs'
        )}
      >
        {!isMine && (
          <div className="mb-1 text-xs font-semibold text-[var(--rogym-teal)]">
            {msg.senderName || conversationParticipant?.fullName || t('sender', 'Người gửi')}
          </div>
        )}

        {msg.messageType === 'image' && msg.attachmentUrl ? (
          <div className="space-y-1">
            <Button
              type="button"
              variant="plain"
              className="relative overflow-hidden rounded-xl cursor-pointer group/img max-h-72 border border-white/10 w-full text-left block"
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
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium">
                {t('viewImage', 'Xem ảnh')}
              </div>
            </Button>
            {msg.content && msg.content !== '[Hình ảnh]' && msg.content !== '[画像]' && (
              <p className="text-sm whitespace-pre-wrap break-words mt-1 leading-relaxed">
                {msg.content}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
            {msg.content}
          </p>
        )}

        <div
          className={cn(
            'mt-1.5 flex items-center gap-1.5 text-[10px]',
            isMine ? 'justify-end text-fg-secondary' : 'text-fg-subtle'
          )}
        >
          <span>{timeStr}</span>
          {isMine && (
            <span>
              {isSending && <Clock size={11} className="text-status-warning-fg animate-spin" aria-hidden="true" />}
              {isFailed && (
                <span className="flex items-center gap-1 text-status-error-fg">
                  <AlertCircle size={11} aria-hidden="true" />
                  <span>{t('sendFailed', 'Lỗi')}</span>
                </span>
              )}
              {!isSending && !isFailed && (
                <CheckCheck size={13} className="text-[var(--rogym-teal)]" aria-hidden="true" />
              )}
            </span>
          )}
        </div>
      </div>

      {isFailed && msg.tempId && onRetryMessage && (
        <Button
          variant="text"
          size="sm"
          onClick={() => onRetryMessage(msg.tempId!)}
          className="h-8 px-2 text-xs text-status-error-fg hover:text-fg-on-solid hover:bg-status-error-bg rounded-lg shrink-0"
          title={t('retry', 'Thử lại')}
        >
          <RotateCcw size={13} className="mr-1" aria-hidden="true" />
          {t('retry', 'Thử lại')}
        </Button>
      )}
    </div>
  )
}
