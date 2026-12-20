import { useTranslation } from 'react-i18next'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/actions'
import { Avatar, Badge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Tooltip } from '@/components/ui/overlay'
import type { ConversationSummary } from '@/types/chat'

interface StudentChatHeaderProps {
  conversation: ConversationSummary
  onBackMobile: () => void
}

export function StudentChatHeader({
  conversation,
  onBackMobile,
}: Readonly<StudentChatHeaderProps>) {
  const { t } = useTranslation('chat')
  const navigate = useNavigate()

  return (
    <header className="flex items-center justify-between border-b border-line-subtle px-4 py-3 sm:px-6 bg-surface-card/90 backdrop-blur-md gap-3">
      <Flex align="center" gap={3} className="min-w-0 flex-1">
        {/* Nút quay lại trên Mobile */}
        <Tooltip content={t('studentList', 'Quay lại danh sách')}>
          <Button
            variant="icon"
            size="sm"
            type="button"
            onClick={onBackMobile}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-full text-fg-secondary hover:text-fg-primary hover:bg-surface-elevated active:scale-95 transition-all shrink-0"
            aria-label={t('studentList', 'Quay lại danh sách')}
          >
            <ArrowLeft size={18} />
          </Button>
        </Tooltip>

        <Avatar
          src={conversation.participant.avatarUrl}
          name={conversation.participant.fullName}
          size="md"
          className="shrink-0"
        />
        <Box className="min-w-0 flex-1">
          <Flex align="center" gap={2} className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-fg-primary truncate">
              {conversation.participant.fullName}
            </h3>
            <Badge tone="neutral" size="xs" className="shrink-0">
              {t('student', 'Học viên')}
            </Badge>
          </Flex>
          <p className="text-xs text-fg-secondary truncate">
            {t('managedStudent', 'Hội viên phụ trách')}
          </p>
        </Box>
      </Flex>

      {/* Nút xem chi tiết học viên */}
      {conversation.participant.memberId && (
        <Tooltip content={t('studentProfile', 'Hồ sơ học viên')} side="bottom">
          <Button
            variant="icon"
            size="sm"
            type="button"
            onClick={() =>
              navigate(`/trainer/students/${conversation.participant.memberId}`)
            }
            className="flex h-9 w-9 items-center justify-center rounded-full text-action-accent hover:text-action-accent hover:bg-surface-elevated active:scale-95 transition-all shrink-0 ml-2"
            aria-label={t('studentProfile', 'Hồ sơ học viên')}
          >
            <ExternalLink size={18} />
          </Button>
        </Tooltip>
      )}
    </header>
  )
}
