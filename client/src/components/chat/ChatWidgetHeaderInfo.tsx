import { Dumbbell, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ConversationSummary } from '@/types/chat'
import { Avatar, Badge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'

export interface ChatWidgetHeaderInfoProps {
  isMember: boolean
  isTrainer: boolean
  isTrainerListView: boolean
  currentConversation: ConversationSummary | null
  unreadTotal: number
}

export function ChatWidgetHeaderInfo({
  isMember,
  isTrainer,
  isTrainerListView,
  currentConversation,
  unreadTotal,
}: Readonly<ChatWidgetHeaderInfoProps>) {
  const { t } = useTranslation('chat')

  if (isMember && currentConversation) {
    return (
      <>
        <Avatar
          src={currentConversation.participant?.avatarUrl}
          name={currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
          size="sm"
          status="online"
        />
        <Box className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-white truncate">
            {currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
          </h3>
          <p className="text-[11px] text-[var(--rogym-teal)] truncate">
            {t('personalTrainer', 'Huấn luyện viên cá nhân')}
          </p>
        </Box>
      </>
    )
  }

  if (isTrainer && !isTrainerListView && currentConversation) {
    return (
      <>
        <Avatar
          src={currentConversation.participant?.avatarUrl}
          name={currentConversation.participant?.fullName || t('student', 'Học viên')}
          size="sm"
        />
        <Box className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-white truncate">
            {currentConversation.participant?.fullName || t('student', 'Học viên')}
          </h3>
          <p className="text-[11px] text-fg-subtle truncate">
            {t('student', 'Học viên')}
          </p>
        </Box>
      </>
    )
  }

  return (
    <Flex align="center" gap={2}>
      <Flex
        align="center"
        justify="center"
        className="h-7 w-7 rounded-lg bg-[var(--rogym-green)]/15 text-[var(--rogym-teal)]"
      >
        {isMember ? <Dumbbell size={16} aria-hidden="true" /> : <Users size={16} aria-hidden="true" />}
      </Flex>
      <h3 className="text-sm font-semibold text-white">
        {isMember ? t('chatWithTrainer', 'Trao đổi với HLV') : t('studentMessages', 'Tin nhắn học viên')}
      </h3>
      {unreadTotal > 0 && (
        <Badge tone="accent" size="sm">
          {unreadTotal}
        </Badge>
      )}
    </Flex>
  )
}
