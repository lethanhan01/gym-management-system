import { useTranslation } from 'react-i18next'
import { FormField, Select } from '@/components/ui/forms'
import { VStack } from '@/components/ui/layout'
import { SegmentedControl } from '@/components/ui/navigation'
import { Text } from '@/components/ui/typography'
import type { FeedbackOptions, FeedbackTrainerOption, FeedbackSessionOption } from '@/types/feedback'
import { formatDate } from '@/utils/date'

interface TrainerFeedbackFieldsProps {
  trainers: FeedbackOptions['trainers']
  trainerScope: 'assigned' | 'all'
  onScopeChange: (scope: 'assigned' | 'all') => void
  selectedStaffId: string
  onStaffChange: (id: string) => void
  currentTrainers: FeedbackTrainerOption[]
  availableSessions: FeedbackSessionOption[]
  selectedSessionId: string
  onSessionChange: (id: string) => void
}

export function TrainerFeedbackFields({
  trainers,
  trainerScope,
  onScopeChange,
  selectedStaffId,
  onStaffChange,
  currentTrainers,
  availableSessions,
  selectedSessionId,
  onSessionChange,
}: Readonly<TrainerFeedbackFieldsProps>) {
  const { t } = useTranslation('member')
  const hasAssigned = Boolean(trainers.assigned && trainers.assigned.length > 0)

  return (
    <VStack
      gap={4}
      className="rounded-xl border border-border-default bg-surface-card p-3.5 sm:p-5"
    >
      {hasAssigned && (
        <VStack gap={2}>
          <Text
            as="span"
            size="xs"
            weight="semibold"
            tone="muted"
            className="uppercase tracking-wider"
          >
            {t('feedback.send.selectTrainer')}
          </Text>
          <SegmentedControl
            size="sm"
            fullWidth
            value={trainerScope}
            onValueChange={(val) => onScopeChange(val as 'assigned' | 'all')}
            options={[
              {
                value: 'assigned',
                label: (
                  <Text as="span" className="truncate">
                    <Text as="span" className="sm:hidden">
                      {t('feedback.send.assignedTrainerShort', 'Gần đây')}
                    </Text>
                    <Text as="span" className="hidden sm:inline">
                      {t('feedback.send.assignedTrainer')}
                    </Text>
                  </Text>
                ),
                count: trainers.assigned.length,
              },
              {
                value: 'all',
                label: (
                  <Text as="span" className="truncate">
                    <Text as="span" className="sm:hidden">
                      {t('feedback.send.allTrainerShort', 'Tất cả')}
                    </Text>
                    <Text as="span" className="hidden sm:inline">
                      {t('feedback.send.allTrainer')}
                    </Text>
                  </Text>
                ),
                count: trainers.all.length,
              },
            ]}
          />
        </VStack>
      )}

      <FormField label={hasAssigned ? undefined : t('feedback.send.selectTrainer')} required>
        <Select
          id="feedback-trainer-select"
          ariaLabel={t('feedback.send.selectTrainer')}
          value={selectedStaffId}
          onValueChange={onStaffChange}
          required
          placeholder={`-- ${t('feedback.send.selectTrainer')} --`}
          options={[
            { value: '', label: `-- ${t('feedback.send.selectTrainer')} --` },
            ...currentTrainers.map((tr) => ({
              value: tr.staffId,
              label: `${tr.fullName} (${tr.staffCode})`,
            })),
          ]}
        />
      </FormField>

      {availableSessions.length > 0 && (
        <FormField
          label={t('feedback.send.selectSession')}
          hint={t('feedback.send.selectSessionHint')}
        >
          <Select
            id="feedback-session-select"
            ariaLabel={t('feedback.send.selectSession')}
            value={selectedSessionId}
            onValueChange={onSessionChange}
            placeholder={t('feedback.send.noSessionSelected')}
            options={[
              { value: '', label: `${t('feedback.send.noSessionSelected')}` },
              ...availableSessions.map((s) => ({
                value: s.sessionId,
                label: `${formatDate(s.startTime)} (${s.roomName})`,
              })),
            ]}
          />
        </FormField>
      )}
    </VStack>
  )
}
