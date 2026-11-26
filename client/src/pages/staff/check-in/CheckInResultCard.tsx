import { useTranslation } from 'react-i18next'
import { CheckCircle2 } from 'lucide-react'
import { formatTime } from '@/utils/date'
import type { AttendanceLog } from '@/types/attendance'
import { StatusBadge } from '@/components/ui/data-display'

interface CheckInResultCardProps {
  readonly log: AttendanceLog
}

export function CheckInResultCard({ log }: CheckInResultCardProps) {
  const { t } = useTranslation('staff')

  return (
    <section className="rogym-card rogym-card--compact border-action-primary-soft-border p-6">
      <div className="mb-3 flex items-center gap-3 text-action-accent">
        <CheckCircle2 size={22} />
        <span className="font-bold">{t('checkIn.checkInSuccess')}</span>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-fg-dim">{t('checkIn.member')}</span>
          <span className="font-semibold text-fg-primary">{log.memberName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-fg-dim">{t('checkIn.code')}</span>
          <span className="text-fg-primary">{log.memberCode}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-fg-dim">{t('checkIn.checkedInAt')}</span>
          <span className="text-fg-primary">{formatTime(log.startTime)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-fg-dim">{t('checkIn.method')}</span>
          <StatusBadge status={log.method} tone="neutral" />
        </div>
      </div>
    </section>
  )
}
