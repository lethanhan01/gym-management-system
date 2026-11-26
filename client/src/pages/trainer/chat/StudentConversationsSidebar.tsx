import { useTranslation } from 'react-i18next'
import { Search, Users } from 'lucide-react'
import { Badge } from '@/components/ui/data-display'
import { EmptyState, Skeleton } from '@/components/ui/feedback'
import { SearchInput } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { cn } from '@/utils/cn'
import type { ConversationSummary } from '@/types/chat'
import { TrainerConversationItem } from './TrainerConversationItem'

const SKELETON_CHAT_KEYS = [
  'skel-chat-a',
  'skel-chat-b',
  'skel-chat-c',
  'skel-chat-d',
  'skel-chat-e',
] as const

interface StudentConversationsSidebarProps {
  conversations: ConversationSummary[]
  filteredConversations: ConversationSummary[]
  activeConversationId: string | null
  isLoadingConversations: boolean
  searchQuery: string
  setSearchQuery: (query: string) => void
  isMobileChatOpen: boolean
  hasSelectedConversation: boolean
  onSelectConversation: (convId: string) => void
  isJa: boolean
}

export function StudentConversationsSidebar({
  conversations,
  filteredConversations,
  activeConversationId,
  isLoadingConversations,
  searchQuery,
  setSearchQuery,
  isMobileChatOpen,
  hasSelectedConversation,
  onSelectConversation,
  isJa,
}: Readonly<StudentConversationsSidebarProps>) {
  const { t } = useTranslation('chat')

  return (
    <aside
      className={cn(
        'w-full md:w-80 lg:w-96 flex flex-col border-r border-line-subtle bg-surface-card/90 backdrop-blur-md shrink-0 transition-all',
        isMobileChatOpen && hasSelectedConversation ? 'hidden md:flex' : 'flex'
      )}
    >
      {/* Header danh sách học viên */}
      <header className="p-4 border-b border-line-subtle space-y-3">
        <Flex align="center" justify="between">
          <Flex align="center" gap={2}>
            <Users size={18} className="text-action-accent" />
            <h2 className="text-base font-bold text-fg-primary">
              {t('studentMessages', 'Tin nhắn học viên')}
            </h2>
          </Flex>
          <Badge tone="accent" size="xs">
            {conversations.length}
          </Badge>
        </Flex>

        {/* Thanh tìm kiếm học viên */}
        <SearchInput
          aria-label={t('searchStudents', 'Tìm theo tên, mã học viên...')}
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t('searchStudents', 'Tìm theo tên, mã học viên...')}
          size="sm"
        />
      </header>

      {/* Danh sách các cuộc trò chuyện */}
      <Box className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoadingConversations && conversations.length === 0 && (
          <Box className="space-y-2 p-2">
            {SKELETON_CHAT_KEYS.map((key) => (
              <Flex key={key} align="center" gap={3} className="p-2.5">
                <Skeleton className="h-11 w-11 rounded-full shrink-0" />
                <Box className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </Box>
              </Flex>
            ))}
          </Box>
        )}

        {(!isLoadingConversations || conversations.length > 0) && filteredConversations.length === 0 && (
          <Flex align="center" justify="center" className="h-full p-4">
            <EmptyState
              icon={<Search size={28} />}
              title={
                searchQuery
                  ? t('noSearchResult', 'Không tìm thấy học viên')
                  : t('noConversations', 'Chưa có cuộc trò chuyện nào')
              }
              description={
                searchQuery
                  ? t('noSearchResultDesc', {
                      query: searchQuery,
                      defaultValue: `Không có kết quả nào phù hợp với từ khóa "${searchQuery}"`,
                    })
                  : t(
                      'noConversationsTrainerDesc',
                      'Danh sách học viên sẽ xuất hiện khi bạn được phân công phụ trách.'
                    )
              }
              size="sm"
            />
          </Flex>
        )}

        {(!isLoadingConversations || conversations.length > 0) &&
          filteredConversations.length > 0 &&
          filteredConversations.map((conv) => (
            <TrainerConversationItem
              key={conv.conversationId}
              conv={conv}
              isSelected={activeConversationId === conv.conversationId}
              onSelect={onSelectConversation}
              isJa={isJa}
            />
          ))}
      </Box>
    </aside>
  )
}
