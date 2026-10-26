import { Users } from 'lucide-react'
import { formatDistanceToNow, isValid, parseISO } from 'date-fns'
import { vi, ja } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import type { ConversationSummary } from '@/@types/chat'
import { Button } from '@/components/ui/actions'
import { Avatar } from '@/components/ui/data-display'
import { EmptyState, Skeleton } from '@/components/ui/feedback'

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
      <div className="space-y-2 p-2">
        {SKELETON_KEYS.map((key) => (
          <div key={key} className="flex items-center gap-3 p-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <EmptyState
          icon={<Users size={32} />}
          title={t('noConversations', 'Chưa có cuộc trò chuyện nào')}
          description={t(
            'noConversationsTrainerDesc',
            'Danh sách học viên sẽ xuất hiện khi bạn được phân công phụ trách.'
          )}
          size="sm"
        />
      </div>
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
            className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-white/[0.06] active:bg-white/10"
          >
            <Avatar
              src={conv.participant?.avatarUrl}
              name={conv.participant?.fullName || t('student', 'Học viên')}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-medium text-white truncate">
                  {conv.participant?.fullName || t('student', 'Học viên')}
                </span>
                {timeAgo && (
                  <span className="text-[10px] text-fg-subtle shrink-0">
                    {timeAgo}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <p className="text-xs text-fg-secondary truncate max-w-[200px]">
                  {conv.lastMessageContent || t('noMessagesYet', 'Chưa có tin nhắn')}
                </p>
                {conv.unreadCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-status-error-solid px-1 text-[10px] font-bold text-fg-on-solid shrink-0">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </Button>
        )
      })}
    </>
  )
}
