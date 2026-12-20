import { useState } from 'react'
import type { TFunction } from 'i18next'
import { Dumbbell, Play } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Badge, Card } from '@/components/ui/data-display'
import { Alert, ProgressBar } from '@/components/ui/feedback'
import { Form, FormField, Input } from '@/components/ui/forms'
import { Box, Flex, Grid, HStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { memberService } from '@/services/member.service'
import type { WorkoutAssignmentSummary } from '@/types/workout'
import { getApiError } from '@/lib/api-error'
import {
  bmiLabel,
  bmiTone,
  BMI_TONE_CLASS,
  computeBmi,
} from './progress-utils'

export function SelfReportForm({
  onSuccess,
  t,
}: Readonly<{ onSuccess: () => void; t: TFunction<'member'> }>) {
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const weightNum = Number.parseFloat(weight)
  const heightNum = Number.parseFloat(height)
  const previewBmi =
    !Number.isNaN(weightNum) && weightNum > 0 && !Number.isNaN(heightNum) && heightNum > 0
      ? computeBmi(weightNum, heightNum)
      : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (Number.isNaN(weightNum) || weightNum <= 0) {
      setError(t('progress.errorInvalidWeight'))
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await memberService.recordSelfProgress({
        weight: weightNum,
        height: !Number.isNaN(heightNum) && heightNum > 0 ? heightNum : undefined,
      })
      setWeight('')
      setHeight('')
      onSuccess()
    } catch (err) {
      setError(getApiError(err, t('progress.errorSave')))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card as="article" variant="compact" className="p-5">
      <Heading as="h3" size="xs" className="text-sm font-semibold mb-4">
        {t('progress.form.title')}
      </Heading>
      <Form
        onSubmit={handleSubmit}
        noValidate
        aria-label={t('progress.form.title', 'Ghi nhận chỉ số cơ thể')}
        className="flex flex-col gap-4"
      >
        <Grid cols={1} gap={3} className="sm:grid-cols-2">
          <FormField label={t('progress.form.fieldWeight')} htmlFor="self-progress-weight" required>
            <Input
              id="self-progress-weight"
              type="number"
              step="0.1"
              min="1"
              max="500"
              placeholder="Vd: 65.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              required
            />
          </FormField>
          <FormField label={t('progress.form.fieldHeight')} htmlFor="self-progress-height">
            <Input
              id="self-progress-height"
              type="number"
              step="0.1"
              min="50"
              max="300"
              placeholder="Vd: 170"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </FormField>
        </Grid>

        {previewBmi != null && (
          <HStack align="center" gap={2} className="text-sm">
            <Text as="span" tone="dim">
              {t('progress.form.bmiPreview')}
            </Text>
            <Text
              as="span"
              weight="semibold"
              className={BMI_TONE_CLASS[bmiTone(previewBmi)]}
            >
              {previewBmi.toFixed(1)} — {bmiLabel(previewBmi, t)}
            </Text>
          </HStack>
        )}

        {error && <Alert tone="danger" description={error} />}

        <Button
          type="submit"
          disabled={submitting}
          loading={submitting}
          variant="primary"
          size="sm"
          className="self-start"
        >
          {t('progress.form.buttonSave')}
        </Button>
      </Form>
    </Card>
  )
}

export function WorkoutPlanProgressCard({
  activeAssignment,
  t,
}: Readonly<{
  activeAssignment: WorkoutAssignmentSummary
  navigate?: (path: string) => void
  t: TFunction<'member'>
}>) {
  const { progress, plan } = activeAssignment
  if (!progress) return null

  return (
    <Card as="article" variant="compact" className="p-5 border-action-primary/20">
      <Flex direction="column" gap={4} className="sm:flex-row sm:items-center sm:justify-between">
        <HStack align="start" gap={3} className="min-w-0 flex-1">
          <Box className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-action-primary-soft text-action-primary">
            <Dumbbell size={20} />
          </Box>
          <Box className="min-w-0 flex-1">
            <HStack align="center" gap={2} wrap="wrap">
              <Badge tone={activeAssignment.assignedByStaffId ? 'success' : 'accent'} size="xs">
                {activeAssignment.assignedByStaffId
                  ? t('workout.myPlan.sourceTrainer')
                  : t('workout.myPlan.sourcePersonal')}
              </Badge>
              <Heading as="h3" size="xs" className="text-base truncate">
                {plan?.name ?? t('progress.activePlanTitle')}
              </Heading>
            </HStack>
            <Text as="p" size="xs" tone="dim" className="mt-1">
              {t('progress.planProgressSection')}
            </Text>
          </Box>
        </HStack>

        <HStack align="center" gap={2} wrap="wrap" className="shrink-0">
          <ButtonLink
            variant="outline-white"
            size="xs"
            to="/member/workout/plan"
          >
            {t('progress.buttonGoToPlan')}
          </ButtonLink>
          <ButtonLink
            variant="primary"
            size="xs"
            leftIcon={<Play size={13} />}
            to="/member/workout/create-session"
          >
            {t('progress.buttonStartWorkout')}
          </ButtonLink>
        </HStack>
      </Flex>

      <Box className="mt-4 pt-3 border-t border-line-subtle">
        <Flex align="center" justify="between" className="text-xs mb-2">
          <Text as="span" size="xs" weight="medium" tone="muted">
            {t('workout.myPlan.progressLabel')}
          </Text>
          <Text as="span" size="sm" weight="bold" className="text-action-primary">
            {progress.percentage}%
          </Text>
        </Flex>
        <ProgressBar value={progress.percentage} tone="accent" size="md" />

        <Grid cols={3} gap={2} className="mt-3 text-center text-xs">
          <Box className="rounded-lg bg-surface-sunken p-2">
            <Text as="p" size="xs" tone="dim" className="text-[11px]">
              {t('workout.myPlan.unitExercises')}
            </Text>
            <Text as="p" size="xs" weight="bold" className="mt-0.5">
              {t('progress.progressSets', {
                completed: progress.completedSets,
                total: progress.totalTargetSets,
              })}
            </Text>
          </Box>
          <Box className="rounded-lg bg-surface-sunken p-2">
            <Text as="p" size="xs" tone="dim" className="text-[11px]">
              {t('workout.myPlan.unitDays')}
            </Text>
            <Text as="p" size="xs" weight="bold" className="mt-0.5">
              {t('progress.progressDays', {
                completed: progress.completedDays,
                total: progress.totalDays,
              })}
            </Text>
          </Box>
          <Box className="rounded-lg bg-surface-sunken p-2">
            <Text as="p" size="xs" tone="dim" className="text-[11px]">
              Sessions
            </Text>
            <Text as="p" size="xs" weight="bold" className="mt-0.5">
              {t('progress.progressSessions', {
                count: progress.totalSessionsLogged,
              })}
            </Text>
          </Box>
        </Grid>
      </Box>
    </Card>
  )
}
