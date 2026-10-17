import { useTranslation } from 'react-i18next'
import {
  CalendarCheck,
  CalendarX,
  AlertTriangle,
  Check,
  Clock,
  XCircle,
  RefreshCw,
  ChevronRight,
} from 'lucide-react'
import type { Subscription } from '@/services/subscription.service'
import type { Package } from '@/services/package.service'
import type { Payment } from '@/services/payment.service'
import { Card, Button, Badge, ProgressBar, type BadgeTone } from '@/components/ui'
import { getPaymentMethodLabel } from '@/components/payment/payment-method-data'
import { formatVnd } from '@/lib/currency'
import { formatDate } from '@/lib/date'
import { gymDateKey, subscriptionEndDateKey } from '@/lib/subscription'

const SUB_STATUS_MAP: Record<string, { label: string; tone: BadgeTone }> = {
  active: { label: 'Đang hoạt động', tone: 'success' },
  pending: { label: 'Chờ kích hoạt', tone: 'warning' },
  cancelled: { label: 'Đã hủy', tone: 'danger' },
  expired: { label: 'Hết hạn', tone: 'neutral' },
  ended: { label: 'Đã kết thúc', tone: 'neutral' },
}

function getRealStatus(s: Subscription): string {
  const endDate = subscriptionEndDateKey(s.endDate)
  if ((s.status === 'active' || s.status === 'expired') && endDate && endDate < gymDateKey()) {
    return 'ended'
  }
  return s.status
}

export interface ActiveSubscriptionDetailsProps {
  subscription: Subscription
  pkg: Package | null
  payments: Payment[]
  isExpiring: boolean
  daysLeft: number
  daysUsed: number
  totalDays: number
  progress: number
  packageActive: boolean
  benefits: string[]
  onOpenCancelDialog: (sub: Subscription) => void
  onNavigateRenew: () => void
  onNavigateHistory: () => void
}

export function ActiveSubscriptionDetails({
  subscription,
  pkg,
  payments,
  isExpiring,
  daysLeft,
  daysUsed,
  totalDays,
  progress,
  packageActive,
  benefits,
  onOpenCancelDialog,
  onNavigateRenew,
  onNavigateHistory,
}: Readonly<ActiveSubscriptionDetailsProps>) {
  const { t } = useTranslation('member')
  const realStatus = getRealStatus(subscription)

  return (
    <>
      {/* Expiring alert */}
      {isExpiring && (
        <div className="flex items-center gap-3 rounded-2xl border border-status-warning-subtle bg-status-warning-subtle px-5 py-4">
          <AlertTriangle size={20} className="text-status-warning-fg shrink-0" />
          <p className="text-status-warning-fg text-sm flex-1">
            {t('subscription.current.expiringAlert', { days: daysLeft })}
          </p>
          <Button
            onClick={onNavigateRenew}
            variant="primary"
            size="compact"
          >
            {t('subscription.current.buttonRenewNow')}
          </Button>
        </div>
      )}

      {/* Two-column layout */}
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1fr]">
        {/* ── LEFT: main subscription card ── */}
        <Card variant="compact" className="p-8 flex flex-col gap-6">
          <div>
            <Badge tone={SUB_STATUS_MAP[realStatus]?.tone ?? 'neutral'}>
              {t(`subscription.current.statusLabel.${realStatus}`, {
                defaultValue: subscription.status,
              })}
            </Badge>
            <h2 className="text-xl sm:text-2xl font-bold text-fg-primary mt-3">
              {subscription.packageName ?? pkg?.name ?? t('subscription.current.packageFallback')}
            </h2>
          </div>

          {/* Progress bar — hidden for pending */}
          {subscription.status !== 'pending' && (
            <div>
              <div className="flex justify-between mb-2 text-sm text-fg-secondary">
                <span>
                  {t('subscription.current.progressDays', { daysUsed, totalDays })}
                </span>
                <span className={isExpiring ? 'text-status-warning-fg' : 'text-action-accent'}>
                  {t('subscription.current.daysLeft', { daysLeft })}
                </span>
              </div>
              <ProgressBar
                tone={isExpiring ? 'warning' : 'accent'}
                size="sm"
                max={100}
                value={progress}
                aria-label={`${progress}% thời hạn gói đã sử dụng`}
              />
            </div>
          )}

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 rounded-2xl border border-border-default bg-surface-card px-3 sm:px-4 py-2.5 sm:py-3">
              <CalendarCheck size={16} className="text-action-accent shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-fg-secondary mb-0.5">{t('subscription.current.fieldStartDate')}</p>
                <p className="text-xs sm:text-sm font-medium text-fg-primary truncate">
                  {formatDate(subscription.startDate)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 rounded-2xl border border-border-default bg-surface-card px-3 sm:px-4 py-2.5 sm:py-3">
              <CalendarX
                size={16}
                className={`shrink-0 ${isExpiring ? 'text-status-warning-fg' : 'text-fg-secondary'}`}
              />
              <div className="min-w-0">
                <p className="text-xs text-fg-secondary mb-0.5">{t('subscription.current.fieldEndDate')}</p>
                <p
                  className={`text-xs sm:text-sm font-medium truncate ${isExpiring ? 'text-status-warning-fg' : 'text-fg-primary'}`}
                >
                  {formatDate(subscription.endDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Trainer info */}
          {subscription.trainerId && subscription.trainerName && (
            <div className="flex items-center gap-3 rounded-2xl border border-border-default bg-surface-card px-4 py-3">
              <div>
                <p className="text-xs text-fg-secondary mb-0.5">{t('subscription.current.fieldTrainer')}</p>
                <p className="text-sm font-medium text-fg-primary">{subscription.trainerName}</p>
              </div>
            </div>
          )}

          {/* Cancel + Renew buttons */}
          {(subscription.status === 'active' || subscription.status === 'pending') && (
            <div className="flex flex-col gap-3 mt-auto pt-6 border-t border-border-default">
              {!packageActive && subscription.status === 'active' && (
                <p className="text-xs text-status-warning-fg text-center">
                  {t('subscription.current.cancelledNote')}
                </p>
              )}
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                <Button
                  onClick={() => onOpenCancelDialog(subscription)}
                  variant="danger"
                  className="w-full sm:w-auto"
                >
                  <XCircle size={14} />
                  {t('subscription.current.buttonCancel')}
                </Button>
                {packageActive && (
                  <Button
                    onClick={onNavigateRenew}
                    variant="primary"
                    className="w-full sm:w-auto"
                  >
                    <RefreshCw size={14} />
                    {t('subscription.current.buttonRenew')}
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>

        {/* ── RIGHT: stacked cards ── */}
        <div className="flex flex-col gap-4">
          {/* Benefits */}
          {benefits.length > 0 && (
            <Card variant="compact">
              <h3 className="text-base font-bold text-fg-primary mb-4">{t('subscription.current.benefitsTitle')}</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {benefits.map((b) => (
                  <li key={`benefit-${b}`} className="flex items-start gap-2 text-sm text-fg-secondary">
                    <Check size={14} className="text-action-accent" />
                    {b}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Payment history preview */}
          <Card variant="compact">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-fg-primary">{t('subscription.current.paymentHistoryTitle')}</h3>
              <Button
                onClick={onNavigateHistory}
                variant="text-accent"
                size="compact"
              >
                {t('subscription.current.buttonViewAll')} <ChevronRight size={14} />
              </Button>
            </div>
            {payments.length === 0 ? (
              <p className="text-sm text-fg-secondary py-4 text-center">
                {t('subscription.current.noTransactions')}
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {payments.map((p) => (
                  <div key={p.paymentId} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock size={14} className="text-fg-secondary" />
                      <div>
                        <p className="text-sm text-fg-primary">{formatDate(p.paidAt)}</p>
                        <p className="text-xs text-fg-secondary">
                          {getPaymentMethodLabel(p.method, true)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-action-accent">
                        {formatVnd(p.amount)}
                      </span>
                      <Badge
                        tone={p.status === 'success' ? 'success' : 'danger'}
                      >
                        {p.status === 'success'
                          ? t('subscription.current.paymentSuccess')
                          : t('subscription.current.paymentFailed')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
