import { Users } from 'lucide-react'
import { formatDistanceToNow, isValid, parseISO } from 'date-fns'
import { vi, ja } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import type { ConversationSummary } from '@/types/chat'
import { Button } from '@/components/ui/actions'
import { Avatar } from '@/components/ui/data-display'
import { EmptyState, Skeleton } from '@/components/ui/feedback'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export interface TrainerConversationListProps {
  isLoadingConversations: boolean
  conversations: ConversationSummary[]
  onSelectConversation: (conversationId: string) => void
}

const SKELETON_KEYS = ['tc-sk-1', 'tc-sk-2', 'tc-sk-3', 'tc-sk-4']

export function TrainerConversationList({
  isLoadingConversations,
  conversations,
  onSelectConversation,
}: Readonly<TrainerConversationListProps>) {
  const { t, i18n } = useTranslation('chat')
  const isJa = i18n.language.startsWith('ja')

  if (isLoadingConversations && conversations.length === 0) {
    return (
      <Box className="space-y-2 p-2">
        {SKELETON_KEYS.map((key) => (
          <Flex key={key} align="center" gap={3} className="p-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Box className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-40" />
            </Box>
          </Flex>
        ))}
      </Box>
    )
  }

  if (conversations.length === 0) {
    return (
      <Flex align="center" justify="center" className="h-full p-4">
        <EmptyState
          icon={<Users size={32} />}
          title={t('noConversations', 'Chưa có cuộc trò chuyện nào')}
          description={t(
            'noConversationsTrainerDesc',
            'Danh sách học viên sẽ xuất hiện khi bạn được phân công phụ trách.'
          )}
          size="sm"
        />
      </Flex>
    )
  }

  return (
    <>
      {conversations.map((conv) => {
        let timeAgo = ''
        if (conv.lastMessageAt) {
          try {
            const d = parseISO(conv.lastMessageAt)
            if (isValid(d)) {
              timeAgo = formatDistanceToNow(d, {
                addSuffix: true,
                locale: isJa ? ja : vi,
              })
            }
          } catch {
            // Ignore format error
          }
        }

        return (
          <Button
            key={conv.conversationId}
            type="button"
            variant="plain"
            onClick={() => onSelectConversation(conv.conversationId)}
            className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-surface-card-hover active:bg-surface-elevated"
          >
            <Avatar
              src={conv.participant?.avatarUrl}
              name={conv.participant?.fullName || t('student', 'Học viên')}
              size="md"
            />
            <Box className="min-w-0 flex-1">
              <Flex align="center" justify="between" gap={1}>
                <Text className="text-sm font-medium text-fg-primary truncate">
                  {conv.participant?.fullName || t('student', 'Học viên')}
                </Text>
                {timeAgo && (
                  <time
                    dateTime={conv.lastMessageAt ?? undefined}
                    className="text-[10px] text-fg-subtle shrink-0"
                  >
                    {timeAgo}
                  </time>
                )}
              </Flex>
              <Flex align="center" justify="between" gap={2} className="mt-0.5">
                <p className="text-xs text-fg-secondary truncate max-w-48">
                  {conv.lastMessageContent || t('noMessagesYet', 'Chưa có tin nhắn')}
                </p>
                {conv.unreadCount > 0 && (
                  <Text className="flex h-4 min-w-4 items-center justify-center rounded-full bg-status-danger-solid px-1 text-[10px] font-bold text-fg-on-solid shrink-0">
                    {conv.unreadCount}
                  </Text>
                )}
              </Flex>
            </Box>
          </Button>
        )
      })}
    </>
  )
}
