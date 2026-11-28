import { useTranslation } from 'react-i18next'
import { Dumbbell, History, RotateCcw, Eye } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar, Badge } from '@/components/ui/data-display'
import { Skeleton } from '@/components/ui/feedback'
import { HStack, VStack } from '@/components/ui/layout'
import { Tooltip } from '@/components/ui/overlay'
import { Heading, Text } from '@/components/ui/typography'
import { type ConversationSummary } from '@/types/chat'

export interface MemberChatHeaderProps {
  isInitialLoading: boolean
  isViewingArchived: boolean
  currentConversation: ConversationSummary | null
  primaryConversation: ConversationSummary | null
  memberChatEligibility: string | null
  archivedConversationsCount: number
  hasTrainerForModal: boolean
  onBackToPrimary: () => void
  onOpenHistory: () => void
  onOpenTrainerProfile: () => void
}

export function MemberChatHeader({
  isInitialLoading,
  isViewingArchived,
  currentConversation,
  primaryConversation,
  memberChatEligibility,
  archivedConversationsCount,
  hasTrainerForModal,
  onBackToPrimary,
  onOpenHistory,
  onOpenTrainerProfile,
}: MemberChatHeaderProps) {
  const { t } = useTranslation('chat')

  const renderTitleInfo = () => {
    if (isInitialLoading) {
      return (
        <HStack align="center" gap={3}>
          <Skeleton className="h-11 w-11 rounded-full" />
          <VStack gap={1}>
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </VStack>
        </HStack>
      )
    }

    if (isViewingArchived && currentConversation) {
      return (
        <HStack align="center" gap={3} className="min-w-0 flex-1">
          <Avatar
            src={currentConversation.participant?.avatarUrl}
            name={currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
            size="md"
            status="offline"
            className="shrink-0"
          />
          <VStack gap={0} className="min-w-0 flex-1">
            <HStack align="center" gap={2} className="min-w-0">
              <Heading as="h2" size="sm" className="font-bold text-fg-primary truncate">
                {currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
              </Heading>
              <Badge tone="warning" size="xs" className="shrink-0">
                {t('status.archived', 'Đã lưu trữ')}
              </Badge>
            </HStack>
            <Text size="xs" tone="muted" truncate>
              {currentConversation.participant?.specialty || t('personalTrainer', 'Huấn luyện viên cá nhân')}
            </Text>
          </VStack>
        </HStack>
      )
    }

    if (memberChatEligibility === 'READY' && currentConversation) {
      return (
        <HStack align="center" gap={3} className="min-w-0 flex-1">
          <Avatar
            src={currentConversation.participant?.avatarUrl}
            name={currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
            size="md"
            status="online"
            className="shrink-0"
          />
          <VStack gap={0} className="min-w-0 flex-1">
            <HStack align="center" gap={2} className="min-w-0">
              <Heading as="h2" size="sm" className="font-bold text-fg-primary truncate">
                {currentConversation.participant?.fullName || t('trainer', 'Huấn luyện viên')}
              </Heading>
              <Badge tone="success" size="xs" className="shrink-0">
                {t('primaryTrainerBadge', 'HLV chính')}
              </Badge>
            </HStack>
            <Text size="xs" tone="muted" truncate>
              {currentConversation.participant?.specialty || t('personalTrainer', 'Huấn luyện viên cá nhân')}
            </Text>
          </VStack>
        </HStack>
      )
    }

    return (
      <HStack align="center" gap={2}>
        <Dumbbell size={20} className="text-action-accent shrink-0" />
        <Heading as="h2" size="md" className="font-bold text-fg-primary truncate">
          {t('chatWithTrainer', 'Trao đổi với Huấn luyện viên')}
        </Heading>
      </HStack>
    )
  }

  return (
    <>
      <HStack
        align="center"
        justify="between"
        className="shrink-0 border-b border-line-default px-3 py-2.5 sm:px-5 sm:py-3 bg-surface-card/90 backdrop-blur-md"
      >
        {renderTitleInfo()}

        <HStack align="center" gap={1} className="shrink-0 ml-2">
          {isViewingArchived && primaryConversation && (
            <Tooltip content={t('backToPrimaryTrainer', 'Về HLV chính')}>
              <Button
                variant="plain"
                size="compact"
                type="button"
                onClick={onBackToPrimary}
                className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full text-action-accent hover:text-action-primary-hover hover:bg-action-primary/10 active:scale-95 transition-all shrink-0 p-0"
                aria-label={t('backToPrimaryTrainer', 'Về HLV chính')}
              >
                <RotateCcw size={18} />
              </Button>
            </Tooltip>
          )}

          {archivedConversationsCount > 0 && (
            <Tooltip content={`${t('previousTrainers', 'HLV trước đây')} (${archivedConversationsCount})`}>
              <Button
                variant="plain"
                size="compact"
                type="button"
                onClick={onOpenHistory}
                className="relative flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full text-fg-secondary hover:text-fg-primary hover:bg-surface-elevated active:scale-95 transition-all shrink-0 p-0"
                aria-label={`${t('previousTrainers', 'HLV trước đây')} (${archivedConversationsCount})`}
              >
                <History size={18} />
                <Text
                  as="span"
                  className="absolute top-0.5 right-0.5 sm:-top-1 sm:-right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-action-accent text-[9px] font-bold text-action-primary-fg px-1 shadow-xs"
                >
                  {archivedConversationsCount}
                </Text>
              </Button>
            </Tooltip>
          )}

          {memberChatEligibility === 'READY' && !isViewingArchived && hasTrainerForModal && (
            <Tooltip content={t('viewTrainerProfile', 'Hồ sơ & đánh giá HLV')}>
              <Button
                variant="plain"
                size="compact"
                type="button"
                onClick={onOpenTrainerProfile}
                className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full text-fg-secondary hover:text-fg-primary hover:bg-surface-elevated active:scale-95 transition-all shrink-0 p-0"
                aria-label={t('viewTrainerProfile', 'Hồ sơ & đánh giá HLV')}
              >
                <Eye size={16} />
              </Button>
            </Tooltip>
          )}
        </HStack>
      </HStack>

      {isViewingArchived && (
        <HStack
          align="center"
          justify="between"
          className="border-b border-status-warning-border bg-status-warning-bg px-4 py-2 text-xs text-status-warning-fg"
        >
          <Text as="span" size="xs">
            {t('viewingArchivedNotice', {
              name: currentConversation?.participant?.fullName || t('trainer', 'Huấn luyện viên'),
              defaultValue: `Bạn đang xem lại lịch sử tư vấn với ${currentConversation?.participant?.fullName || 'Huấn luyện viên'} (Chế độ chỉ đọc).`,
            })}
          </Text>
          {primaryConversation && (
            <Button
              variant="plain"
              size="compact"
              type="button"
              onClick={onBackToPrimary}
              className="font-semibold underline hover:text-fg-primary ml-2 shrink-0 p-0 inline"
            >
              {t('backToPrimaryTrainer', 'Về HLV chính')}
            </Button>
          )}
        </HStack>
      )}
    </>
  )
}
