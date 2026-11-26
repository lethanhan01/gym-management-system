import { memo, type ReactNode } from 'react'
import { formatDistanceToNow, parseISO, isValid } from 'date-fns'
import { vi, ja } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Avatar, Badge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { cn } from '@/utils/cn'
import type { ConversationSummary } from '@/types/chat'

interface TrainerConversationItemProps {
  conv: ConversationSummary
  isSelected: boolean
  onSelect: (id: string) => void
  isJa: boolean
}

export const TrainerConversationItem = memo(function TrainerConversationItem({
  conv,
  isSelected,
  onSelect,
  isJa,
}: TrainerConversationItemProps) {
  const { t } = useTranslation('chat')
  const isNewConversation = !conv.lastMessageAt && !conv.lastMessageContent
  let timeAgo = ''
  if (conv.lastMessageAt) {
    try {
      const d = parseISO(conv.lastMessageAt)
      if (isValid(d)) {
        timeAgo = formatDistanceToNow(d, { addSuffix: true, locale: isJa ? ja : vi })
      }
    } catch {
      timeAgo = ''
    }
  }

  let statusBadge: ReactNode = null
  if (timeAgo) {
    statusBadge = <time className="text-[10px] text-fg-dim shrink-0">{timeAgo}</time>
  } else if (isNewConversation) {
    statusBadge = (
      <Badge tone="accent" size="xs" className="text-[9px] px-1 py-0 h-4">
        {t('newBadge', 'Mới')}
      </Badge>
    )
  }

  let messageTextClass = 'text-fg-dim'
  if (conv.unreadCount > 0) {
    messageTextClass = 'text-fg-primary font-medium'
  } else if (isNewConversation) {
    messageTextClass = 'text-fg-dim italic'
  }

  return (
    <Button
      variant="plain"
      key={conv.conversationId}
      type="button"
      onClick={() => onSelect(conv.conversationId)}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all border',
        isSelected
          ? 'border-action-accent/40 bg-action-primary/10 text-fg-primary shadow-xs'
          : 'border-transparent hover:bg-surface-elevated text-fg-secondary',
        conv.unreadCount > 0 && !isSelected && 'bg-surface-elevated'
      )}
    >
      <Avatar
        src={conv.participant.avatarUrl}
        name={conv.participant.fullName}
        size="md"
        className="shrink-0"
      />
      <Box className="min-w-0 flex-1">
        <Flex align="center" justify="between" gap={1}>
          <h4 className="text-sm font-semibold truncate text-fg-primary">
            {conv.participant.fullName}
          </h4>
          {statusBadge}
        </Flex>
        <Flex align="center" justify="between" gap={2} className="mt-0.5">
          <p className={cn('text-xs truncate', messageTextClass)}>
            {conv.lastMessageContent || t('noMessagesShort', 'Chưa có tin nhắn')}
          </p>
          {conv.unreadCount > 0 && (
            <Text className="flex h-4 min-w-4 items-center justify-center rounded-full bg-status-danger-solid px-1 text-[10px] font-bold text-fg-on-solid shrink-0 shadow-xs">
              {conv.unreadCount}
            </Text>
          )}
        </Flex>
      </Box>
    </Button>
  )
})
