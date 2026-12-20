import { useTranslation } from 'react-i18next'
import { Archive, ArrowLeft, Zap } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Box } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export function DayFloatingBar({
  dayCount,
  exerciseCount,
  canActivate,
  readonly,
  activateConfirm,
  existingSelfPlanName,
  hasActivePtPlan,
  submitting,
  onBack,
  onSaveToList,
  onRequestActivate,
  onCancelActivate,
  onConfirmActivate,
}: Readonly<{
  dayCount: number
  exerciseCount: number
  canActivate: boolean
  readonly: boolean
  activateConfirm: boolean
  existingSelfPlanName?: string | null
  hasActivePtPlan: boolean
  submitting: boolean
  onBack: () => void
  onSaveToList: () => void
  onRequestActivate: () => void
  onCancelActivate: () => void
  onConfirmActivate: () => void
}>) {
  const { t } = useTranslation('member')

  return (
    <Box className="rogym-sidebar-offset-left fixed bottom-[calc(var(--bottom-nav-height)+var(--bottom-nav-center-action-clearance)+env(safe-area-inset-bottom,0px))] right-0 z-20 border-t border-action-accent/15 bg-surface-card/95 px-4 py-3 backdrop-blur-md md:bottom-0 md:z-auto md:px-6 md:py-4">
      <Box className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
        <Text size="sm" tone="muted" className="w-full md:w-auto">
          {t('workout.planBuilder.floatingBar.summary', { days: dayCount, exercises: exerciseCount })}
          {!canActivate && (
            <Text as="span" tone="muted"> — {t('workout.planBuilder.floatingBar.validationError')}</Text>
          )}
        </Text>
        <Box className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          {readonly ? (
            <Button
              variant="secondary"
              className="w-full md:w-auto"
              onClick={onBack}
              leftIcon={<ArrowLeft size={15} />}
            >
              {t('workout.planBuilder.buttonBack')}
            </Button>
          ) : activateConfirm ? (
            <>
              {existingSelfPlanName ? (
                <Text size="xs" tone="warning" className="break-words">
                  {t('workout.planBuilder.confirmActivateReplace', { name: existingSelfPlanName })}
                </Text>
              ) : (
                <Text size="xs" tone="muted" className="break-words">{t('workout.planBuilder.confirmActivate')}</Text>
              )}
              <Button
                variant="primary"
                className="w-full md:w-auto"
                disabled={submitting}
                loading={submitting}
                onClick={onConfirmActivate}
              >
                {submitting ? t('workout.planBuilder.processingBtn') : t('workout.planBuilder.floatingBar.buttonConfirm')}
              </Button>
              <Button
                variant="secondary"
                className="w-full md:w-auto"
                onClick={onCancelActivate}
              >
                {t('workout.planBuilder.floatingBar.buttonCancel')}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                className="w-full md:w-auto"
                disabled={submitting}
                onClick={onSaveToList}
                leftIcon={<Archive size={15} />}
              >
                {t('workout.planBuilder.floatingBar.buttonSave')}
              </Button>
              {!hasActivePtPlan && (
                <Button
                  variant="primary"
                  className="w-full md:w-auto"
                  disabled={!canActivate || submitting}
                  onClick={onRequestActivate}
                  leftIcon={<Zap size={15} />}
                >
                  {t('workout.planBuilder.floatingBar.buttonActivate')}
                </Button>
              )}
            </>
          )}
        </Box>
      </Box>
      {hasActivePtPlan && !readonly && !activateConfirm && (
        <Text as="p" size="xs" tone="warning" className="mt-2">
          {t('workout.planBuilder.ptPlanWarning')}
        </Text>
      )}
    </Box>
  )
}
