import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Alert } from '@/components/ui/feedback'
import { Flex, HStack } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export interface BookingWarningsProps {
  noTrainer: boolean
  isNoPtBenefit: boolean
  isNoActiveSubscription: boolean
  isNoActivePlan: boolean
  isAllDaysCompletedOrScheduled: boolean
  onClose: () => void
}

export function BookingWarnings({
  noTrainer,
  isNoPtBenefit,
  isNoActiveSubscription,
  isNoActivePlan,
  isAllDaysCompletedOrScheduled,
  onClose,
}: Readonly<BookingWarningsProps>) {
  const { t } = useTranslation('member')
  const navigate = useNavigate()

  return (
    <>
      {/* No Trainer Warning */}
      {noTrainer && (
        <Alert tone="warning" description={t('workout.schedule.booking.noTrainer')} />
      )}

      {/* Subscription Without PT Warning */}
      {isNoPtBenefit ? (
        <Flex direction="column" justify="between" align="center" gap={3} className="sm:flex-row rounded-xl border border-status-danger-border bg-status-danger-subtle p-3.5 sm:p-4">
          <HStack align="start" gap={2} className="gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-status-danger-fg mt-0.5" />
            <Text size="sm" weight="medium" tone="danger" className="text-xs sm:text-sm leading-relaxed">
              {t('workout.schedule.booking.noPtBenefitWarning')}
            </Text>
          </HStack>
          <Button
            variant="primary"
            size="sm"
            className="shrink-0 whitespace-nowrap"
            onClick={() => {
              onClose()
              navigate('/member/subscription/current')
            }}
          >
            {t('workout.schedule.booking.upgradePackageBtn')} →
          </Button>
        </Flex>
      ) : null}

      {/* Inactive Subscription Warning */}
      {isNoActiveSubscription && !isNoPtBenefit ? (
        <Flex direction="column" justify="between" align="center" gap={3} className="sm:flex-row rounded-xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4">
          <Text size="sm" weight="medium" tone="warning" className="text-xs sm:text-sm">
            {t('workout.schedule.booking.noSubscriptionWarning')}
          </Text>
          <Button
            variant="primary"
            size="sm"
            className="shrink-0 whitespace-nowrap"
            onClick={() => {
              onClose()
              navigate('/member/subscription/current')
            }}
          >
            {t('workout.schedule.booking.goToPackagesBtn')} →
          </Button>
        </Flex>
      ) : null}

      {/* No Active Plan Warning */}
      {isNoActivePlan ? (
        <Flex direction="column" justify="between" align="center" gap={3} className="sm:flex-row rounded-xl border border-status-warning-border bg-status-warning-subtle p-3.5 sm:p-4">
          <HStack align="start" gap={2} className="gap-2.5">
            <CalendarDays className="h-5 w-5 shrink-0 text-status-warning-fg mt-0.5" />
            <Text size="sm" weight="medium" tone="warning" className="text-xs sm:text-sm leading-relaxed">
              {t('workout.schedule.booking.noActivePlanWarning')}
            </Text>
          </HStack>
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0 whitespace-nowrap"
            onClick={() => {
              onClose()
              navigate('/member/workout/plan')
            }}
          >
            {t('workout.schedule.booking.goToPlanBtn')} →
          </Button>
        </Flex>
      ) : null}

      {/* All Days Completed / Scheduled Warning */}
      {isAllDaysCompletedOrScheduled ? (
        <Alert
          tone="warning"
          description={t('workout.schedule.booking.allDaysCompletedWarning')}
        />
      ) : null}
    </>
  )
}
