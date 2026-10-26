import { Dumbbell, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ConversationSummary } from '@/@types/chat'
import { Avatar, Badge } from '@/components/ui/data-display'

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
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-white truncate">
            {currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
          </h3>
          <p className="text-[11px] text-[var(--rogym-teal)] truncate">
            {t('personalTrainer', 'Huấn luyện viên cá nhân')}
          </p>
        </div>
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
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-white truncate">
            {currentConversation.participant?.fullName || t('student', 'Học viên')}
          </h3>
          <p className="text-[11px] text-fg-subtle truncate">
            {t('student', 'Học viên')}
          </p>
        </div>
      </>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--rogym-green)]/15 text-[var(--rogym-teal)]">
        {isMember ? <Dumbbell size={16} aria-hidden="true" /> : <Users size={16} aria-hidden="true" />}
      </div>
      <h3 className="text-sm font-semibold text-white">
        {isMember ? t('chatWithTrainer', 'Trao đổi với HLV') : t('studentMessages', 'Tin nhắn học viên')}
      </h3>
      {unreadTotal > 0 && (
        <Badge tone="accent" size="sm">
          {unreadTotal}
        </Badge>
      )}
    </div>
  )
}
