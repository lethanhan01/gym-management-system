import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QRCodeCanvas } from 'qrcode.react'
import { QrCode, RefreshCcw } from 'lucide-react'
import { formatDate } from '@/utils/date'
import type { QrTokenResponse } from '@/types/attendance'
import { Button } from '@/components/ui/actions'
import { PageErrorState, PageSkeleton } from '@/components/ui/layout'

interface CheckInQrCardProps {
  readonly qrToken: QrTokenResponse | null
  readonly loading: boolean
  readonly error: string | null
  readonly onRefresh: () => void
}

export function CheckInQrCard({
  qrToken,
  loading,
  error,
  onRefresh,
}: CheckInQrCardProps) {
  const { t } = useTranslation('staff')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  function getCountdown() {
    if (!qrToken) return '--:--:--'
    const remaining = Math.max(0, new Date(qrToken.expiresAt).getTime() - now)
    const hours = Math.floor(remaining / 3_600_000)
    const minutes = Math.floor((remaining % 3_600_000) / 60_000)
    const seconds = Math.floor((remaining % 60_000) / 1000)
    return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
  }

  let qrContent: React.ReactNode = null
  if (loading) {
    qrContent = <PageSkeleton rows={3} />
  } else if (error) {
    qrContent = <PageErrorState message={error} onRetry={onRefresh} />
  } else if (qrToken) {
    qrContent = (
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="inline-flex rounded-2xl bg-[var(--primitive-white)] p-4 shadow-sm">
            <QRCodeCanvas value={qrToken.token} size={256} className="block h-64 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <div className="text-fg-dim">{t('checkIn.qrValidDate')}</div>
            <div className="mt-1 font-semibold text-fg-primary">
              {formatDate(`${qrToken.validDate}T00:00:00+07:00`)}
            </div>
          </div>
          <div className="rounded-xl border border-line-subtle bg-surface-sunken p-3">
            <div className="text-fg-dim">{t('checkIn.qrExpiresIn')}</div>
            <div className="mt-1 font-semibold text-fg-primary">{getCountdown()}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section className="rogym-card rogym-card--compact p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-fg-primary">
            <QrCode size={18} />
            {t('checkIn.qrTitle')}
          </h2>
          <p className="mt-1 text-sm text-fg-dim">{t('checkIn.qrDescription')}</p>
        </div>
        <Button
          type="button"
          variant="icon"
          size="compact"
          className="h-10 w-10 shrink-0 rounded-xl border border-line-subtle text-fg-primary hover:bg-surface-card-hover disabled:cursor-not-allowed disabled:opacity-60"
          onClick={onRefresh}
          disabled={loading}
          aria-label={t('checkIn.qrRefresh')}
          title={t('checkIn.qrRefresh')}
        >
          <RefreshCcw size={17} className={loading ? 'animate-spin' : ''} />
        </Button>
      </div>

      {qrContent}
    </section>
  )
}
