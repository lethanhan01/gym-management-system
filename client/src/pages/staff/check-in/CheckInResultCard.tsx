import { useTranslation } from 'react-i18next'
import { CheckCircle2 } from 'lucide-react'
import { formatTime } from '@/utils/date'
import type { AttendanceLog } from '@/types/attendance'
import { StatusBadge } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

interface CheckInResultCardProps {
  readonly log: AttendanceLog
}

export function CheckInResultCard({ log }: CheckInResultCardProps) {
  const { t } = useTranslation('staff')

  return (
    <section className="rogym-card rogym-card--compact border-action-primary-soft-border p-6">
      <header className="mb-3 flex items-center gap-3 text-action-accent">
        <CheckCircle2 size={22} />
        <Text className="font-bold">{t('checkIn.checkInSuccess')}</Text>
      </header>
      <dl className="space-y-2 text-sm">
        <Flex justify="between">
          <dt className="text-fg-dim">{t('checkIn.member')}</dt>
          <dd className="font-semibold text-fg-primary">{log.memberName}</dd>
        </Flex>
        <Flex justify="between">
          <dt className="text-fg-dim">{t('checkIn.code')}</dt>
          <dd className="text-fg-primary">{log.memberCode}</dd>
        </Flex>
        <Flex justify="between">
          <dt className="text-fg-dim">{t('checkIn.checkedInAt')}</dt>
          <dd className="text-fg-primary">{formatTime(log.startTime)}</dd>
        </Flex>
        <Flex justify="between">
          <dt className="text-fg-dim">{t('checkIn.method')}</dt>
          <dd>
            <StatusBadge status={log.method} tone="neutral" />
          </dd>
        </Flex>
      </dl>
    </section>
  )
}
