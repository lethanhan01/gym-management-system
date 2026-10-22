import { useTranslation } from 'react-i18next'
import { Clock } from 'lucide-react'
import type { AttendanceLog } from '@/services/attendance.service'
import { Badge, type BadgeTone, Card } from '@/components/ui/data-display'
import { Skeleton } from '@/components/ui/feedback'
import { DatePickerInput } from '@/components/ui/forms'
import { Box, HStack, PageEmptyState, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { fmtDateShort, fmtTime, getMethodBadgeConfig } from './attendance-utils'

interface AttendanceLogRowProps {
  log: AttendanceLog
  locale: string
  methodConfig: { label: string; tone: BadgeTone }
}

export function AttendanceLogRow({
  log,
  locale,
  methodConfig,
}: Readonly<AttendanceLogRowProps>) {
  return (
    <HStack
      justify="between"
      gap={3}
      className="rounded-xl px-4 py-3 border border-line-subtle/50 bg-surface-card w-full"
    >
      <HStack gap={3}>
        <Clock size={14} className="text-action-accent shrink-0" />
        <VStack gap={0}>
          <Text size="sm" weight="semibold" tone="default">
            {fmtDateShort(log.startTime, locale)}
          </Text>
          <Text size="xs" tone="muted" className="mt-0.5">
            {fmtTime(log.startTime, locale)}
            {log.endTime ? ` → ${fmtTime(log.endTime, locale)}` : ''}
          </Text>
        </VStack>
      </HStack>
      <Badge tone={methodConfig.tone}>{methodConfig.label}</Badge>
    </HStack>
  )
}

export interface AttendanceListContentProps {
  loading: boolean
  error: string | null
  logs: AttendanceLog[]
  locale: string
  noDataTitle: string
  methodLabels: Record<string, { label: string; tone: BadgeTone }>
}

export function AttendanceListContent({
  loading,
  error,
  logs,
  locale,
  noDataTitle,
  methodLabels,
}: Readonly<AttendanceListContentProps>) {
  if (loading) {
    return (
      <VStack gap={2}>
        {['sk-1', 'sk-2', 'sk-3', 'sk-4'].map((id) => (
          <Skeleton key={id} height={56} rounded="xl" />
        ))}
      </VStack>
    )
  }

  if (error) {
    return (
      <VStack align="center" gap={2} className="py-6">
        <Text size="sm" tone="muted" className="text-center">
          {error}
        </Text>
      </VStack>
    )
  }

  if (logs.length === 0) {
    return <PageEmptyState title={noDataTitle} />
  }

  return (
    <VStack gap={2}>
      {logs.map((log) => {
        const method = methodLabels[log.method] ?? {
          label: log.method,
          tone: 'neutral' as BadgeTone,
        }
        return (
          <AttendanceLogRow
            key={log.attendanceId}
            log={log}
            locale={locale}
            methodConfig={method}
          />
        )
      })}
    </VStack>
  )
}

export interface AttendanceListSidebarProps {
  logs: AttendanceLog[]
  from: string
  to: string
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
  loading: boolean
  error: string | null
}

export function AttendanceListSidebar({
  logs,
  from,
  to,
  onFromChange,
  onToChange,
  loading,
  error,
}: Readonly<AttendanceListSidebarProps>) {
  const { t, i18n } = useTranslation('member')
  const locale = i18n.language
  const methodLabels = getMethodBadgeConfig(t)

  return (
    <aside aria-label={t('attendance.sidebarTitle')} className="space-y-5">
      <Card as="article" variant="compact" className="p-5">
        {/* Date range pickers */}
        <HStack gap={2} align="center" className="mb-4 px-1">
          <Box className="flex-1 min-w-0">
            <DatePickerInput
              value={from}
              onChange={onFromChange}
              placeholder={t('attendance.fromDate')}
              aria-label={t('attendance.fromDate')}
            />
          </Box>
          <Text size="xs" tone="muted" className="shrink-0 px-1">
            {t('attendance.dateSeparator')}
          </Text>
          <Box className="flex-1 min-w-0">
            <DatePickerInput
              value={to}
              onChange={onToChange}
              placeholder={t('attendance.toDate')}
              aria-label={t('attendance.toDate')}
            />
          </Box>
        </HStack>

        <Heading level={2} size="sm" className="mb-3">
          {t('attendance.sidebarTitle')}
        </Heading>

        <AttendanceListContent
          loading={loading}
          error={error}
          logs={logs}
          locale={locale}
          noDataTitle={t('attendance.noData')}
          methodLabels={methodLabels}
        />
      </Card>
    </aside>
  )
}

export interface AttendanceMobileListProps {
  logs: AttendanceLog[]
  locale: string
  noDataTitle: string
}

export function AttendanceMobileList({
  logs,
  locale,
  noDataTitle,
}: Readonly<AttendanceMobileListProps>) {
  const { t } = useTranslation('member')
  const methodLabels = getMethodBadgeConfig(t)

  if (logs.length === 0) {
    return <PageEmptyState title={noDataTitle} />
  }

  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  )

  return (
    <VStack gap={2}>
      {sortedLogs.map((log) => {
        const method = methodLabels[log.method] ?? {
          label: log.method,
          tone: 'neutral' as BadgeTone,
        }
        return (
          <Card
            as="article"
            key={log.attendanceId}
            variant="compact"
            className="rounded-xl px-4 py-3 border border-line-subtle/50 bg-surface-card"
          >
            <AttendanceLogRow
              log={log}
              locale={locale}
              methodConfig={method}
            />
          </Card>
        )
      })}
    </VStack>
  )
}
