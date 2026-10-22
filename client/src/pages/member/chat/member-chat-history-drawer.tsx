import { useTranslation } from 'react-i18next'
import { History, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar } from '@/components/ui/data-display'
import { HStack, VStack } from '@/components/ui/layout'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import { type ConversationSummary } from '@/@types/chat'
import { formatConversationDate } from './member-chat-utils'

export interface MemberChatHistoryDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  conversations: ConversationSummary[]
  activeConversationId: string | null
  onSelectConversation: (id: string) => void
  isJa: boolean
}

export function MemberChatHistoryDrawer({
  open,
  onOpenChange,
  conversations,
  activeConversationId,
  onSelectConversation,
  isJa,
}: MemberChatHistoryDrawerProps) {
  const { t } = useTranslation('chat')

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="p-4 sm:p-6 border-b border-border-default">
          <SheetTitle className="text-fg-primary flex items-center gap-2">
            <History size={18} className="text-action-accent" />
            <Text as="span">{t('trainerHistoryTitle', 'Lịch sử Huấn luyện viên')}</Text>
          </SheetTitle>
          <SheetDescription className="text-xs text-fg-secondary">
            {t(
              'trainerHistoryDesc',
              'Xem lại lịch sử tin nhắn, bài tập và lời khuyên dinh dưỡng từ các Huấn luyện viên trước đây.'
            )}
          </SheetDescription>
        </SheetHeader>

        <VStack gap={2} className="flex-1 overflow-y-auto p-4">
          {conversations.map((conv) => {
            const isSelected = activeConversationId === conv.conversationId
            const lastDate = formatConversationDate(conv.lastMessageAt, isJa)

            return (
              <Button
                variant="plain"
                size="compact"
                key={conv.conversationId}
                type="button"
                onClick={() => {
                  onSelectConversation(conv.conversationId)
                  onOpenChange(false)
                }}
                className={`flex w-full items-center gap-3.5 rounded-xl p-3 text-left transition-all border ${
                  isSelected
                    ? 'border-action-accent/40 bg-action-primary/10 text-fg-primary'
                    : 'border-border-default bg-surface-card hover:bg-surface-elevated text-fg-secondary'
                }`}
              >
                <Avatar
                  src={conv.participant?.avatarUrl}
                  name={conv.participant?.fullName || t('trainer', 'Huấn luyện viên')}
                  size="md"
                />
                <VStack gap={0} className="min-w-0 flex-1">
                  <HStack align="center" justify="between" gap={2}>
                    <Heading as="h3" size="sm" className="font-semibold text-fg-primary truncate">
                      {conv.participant?.fullName || t('trainer', 'Huấn luyện viên')}
                    </Heading>
                    {lastDate && (
                      <Text size="xs" tone="muted" className="text-[11px] shrink-0">
                        {lastDate}
                      </Text>
                    )}
                  </HStack>
                  <Text size="xs" tone="muted" truncate className="mt-0.5">
                    {conv.lastMessageContent || t('noRecentMessages', 'Không có tin nhắn gần đây')}
                  </Text>
                </VStack>
                <ChevronRight size={16} className="text-fg-muted shrink-0" />
              </Button>
            )
          })}
        </VStack>
      </SheetContent>
    </Sheet>
  )
}
