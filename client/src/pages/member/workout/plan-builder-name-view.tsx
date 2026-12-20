import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, BookOpen, Dumbbell } from 'lucide-react'
import type { WorkoutPlan } from '@/types/workout'
import { Button } from '@/components/ui/actions'
import { DatePickerInput, Form, FormField, Input, Textarea } from '@/components/ui/forms'
import { Box, HStack, Page, PageHeader, PageSkeleton, VStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { SuggestedPlanCard, SuggestedPlanReplaceModal } from './plan-builder-suggested'
import { todayInput } from './plan-builder-utils'

export function PlanBuilderNameView({
  name,
  description,
  startDate,
  submitting,
  loadingSuggested,
  suggestedPlans,
  pendingSuggestedPlan,
  existingSelfPlanName,
  onNameChange,
  onDescriptionChange,
  onStartDateChange,
  onBack,
  onSubmitCreate,
  onUseSuggestedPlan,
  onCancelPendingSuggestedPlan,
  onConfirmPendingSuggestedPlan,
}: Readonly<{
  name: string
  description: string
  startDate: string
  submitting: boolean
  loadingSuggested: boolean
  suggestedPlans: WorkoutPlan[]
  pendingSuggestedPlan: WorkoutPlan | null
  existingSelfPlanName: string
  onNameChange: (v: string) => void
  onDescriptionChange: (v: string) => void
  onStartDateChange: (v: string) => void
  onBack: () => void
  onSubmitCreate: (e: FormEvent) => void
  onUseSuggestedPlan: (p: WorkoutPlan) => void
  onCancelPendingSuggestedPlan: () => void
  onConfirmPendingSuggestedPlan: (p: WorkoutPlan) => void
}>) {
  const { t } = useTranslation('member')

  return (
    <Page>
      <PageHeader
        eyebrow={t('workout.planBuilder.eyebrow')}
        title={t('workout.planBuilder.title')}
        description={t('workout.planBuilder.namePhaseDesc')}
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={onBack}
            leftIcon={<ArrowLeft size={15} />}
          >
            {t('workout.planBuilder.buttonBack')}
          </Button>
        }
      />
      <Form
        onSubmit={onSubmitCreate}
        noValidate
        aria-label={t('workout.planBuilder.createPlanTitle', 'Tạo giáo án mới')}
        className="space-y-4 rounded-2xl border border-action-accent/10 bg-surface-card p-6"
      >
        <FormField label={t('workout.planBuilder.fieldName')} htmlFor="plan-builder-name" fullWidth required>
          <Input
            id="plan-builder-name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={100}
            required
            autoFocus
            placeholder={t('workout.planBuilder.fieldNamePlaceholder2')}
          />
        </FormField>
        <FormField label={t('workout.planBuilder.fieldDesc')} htmlFor="plan-builder-description" fullWidth>
          <Textarea
            id="plan-builder-description"
            className="min-h-20"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder={t('workout.planBuilder.fieldDescPlaceholder')}
          />
        </FormField>
        <FormField label={t('workout.planBuilder.fieldStartDate')} fullWidth>
          <DatePickerInput
            value={startDate}
            onChange={onStartDateChange}
            min={todayInput()}
            placeholder={t('workout.planBuilder.startDatePlaceholder')}
          />
        </FormField>
        <HStack justify="end">
          <Button
            variant="primary"
            type="submit"
            className="w-full sm:w-auto"
            disabled={!name.trim() || submitting}
            loading={submitting}
          >
            {submitting ? t('workout.planBuilder.buttonCreating') : t('workout.planBuilder.buttonNext')}
          </Button>
        </HStack>
      </Form>

      <Box className="mt-2">
        <HStack gap={3} className="mb-4">
          <BookOpen size={18} className="text-action-accent" />
          <Text size="md" weight="bold">
            {t('workout.planBuilder.suggestedTitle')}
          </Text>
          <Text
            as="span"
            size="xs"
            tone="muted"
            className="rounded-full bg-surface-elevated/40 px-2 py-0.5"
          >
            {t('workout.planBuilder.suggestedDesc')}
          </Text>
        </HStack>
        {loadingSuggested ? (
          <PageSkeleton rows={2} />
        ) : suggestedPlans.length === 0 ? (
          <Box className="rounded-2xl border border-dashed border-line-subtle/50 bg-surface-card-inset/50 p-5 text-center text-sm text-fg-muted">
            <Dumbbell size={28} className="mx-auto mb-2 text-fg-muted" />
            {t('workout.planBuilder.noSuggestions')}
          </Box>
        ) : (
          <VStack gap={4}>
            {suggestedPlans.map((p) => (
              <SuggestedPlanCard key={p.planId} plan={p} onUse={onUseSuggestedPlan} />
            ))}
          </VStack>
        )}
      </Box>

      <SuggestedPlanReplaceModal
        pendingPlan={pendingSuggestedPlan}
        existingPlanName={existingSelfPlanName}
        submitting={submitting}
        onCancel={onCancelPendingSuggestedPlan}
        onConfirm={onConfirmPendingSuggestedPlan}
      />
    </Page>
  )
}
