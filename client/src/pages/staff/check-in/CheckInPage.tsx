import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LogIn } from 'lucide-react'
import { getApiError, getApiErrorCode } from '@/lib/api-error'
import { todayInput, startOfLocalDayIso, endOfLocalDayIso } from '@/utils/date'
import { attendanceService } from '@/services/attendance.service'
import type { AttendanceLog, QrTokenResponse } from '@/types/attendance'
import { SubmitButton } from '@/components/ui/actions'
import { Form, SearchInput } from '@/components/ui/forms'
import { Box, Page, PageHeader } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'
import { toast } from '@/lib/toast'
import { CheckInQrCard } from './CheckInQrCard'
import { CheckInResultCard } from './CheckInResultCard'
import { CheckInTodayList } from './CheckInTodayList'

export default function CheckInPage() {
  const { t } = useTranslation('staff')
  const [memberCode, setMemberCode] = useState('')
  const [checking, setChecking] = useState(false)
  const [lastCheckedIn, setLastCheckedIn] = useState<AttendanceLog | null>(null)
  const [todayLogs, setTodayLogs] = useState<AttendanceLog[]>([])
  const [logTotal, setLogTotal] = useState(0)
  const [loadingLogs, setLoadingLogs] = useState(true)
  const [logsError, setLogsError] = useState<string | null>(null)
  const [qrToken, setQrToken] = useState<QrTokenResponse | null>(null)
  const [loadingQr, setLoadingQr] = useState(true)
  const [qrError, setQrError] = useState<string | null>(null)

  const loadTodayLogs = useCallback(() => {
    const today = todayInput()
    setLoadingLogs(true)
    setLogsError(null)
    attendanceService
      .getAttendance({
        from: startOfLocalDayIso(today),
        to: endOfLocalDayIso(today),
        pageSize: 50,
      })
      .then((result) => {
        setTodayLogs(result.data)
        setLogTotal(result.total)
      })
      .catch((err) => setLogsError(getApiError(err, t('checkIn.loadFailed'))))
      .finally(() => setLoadingLogs(false))
  }, [t])

  const loadQrToken = useCallback(() => {
    setLoadingQr(true)
    setQrError(null)
    attendanceService
      .getQrToken()
      .then(setQrToken)
      .catch((err) => setQrError(getApiError(err, t('checkIn.qrLoadFailed'))))
      .finally(() => setLoadingQr(false))
  }, [t])

  useEffect(() => {
    loadTodayLogs()
    loadQrToken()
  }, [loadTodayLogs, loadQrToken])

  async function handleCheckin(event: FormEvent) {
    event.preventDefault()
    if (!memberCode.trim()) return
    setChecking(true)
    setLastCheckedIn(null)
    try {
      const log = await attendanceService.manualCheckin({
        memberCode: memberCode.trim().toUpperCase(),
        occurredAt: new Date().toISOString(),
      })
      setLastCheckedIn(log)
      setMemberCode('')
      toast.success(t('checkIn.checkInSuccess', { defaultValue: 'Check-in thành công!' }))
      loadTodayLogs()
    } catch (err) {
      const code = getApiErrorCode(err)
      const message =
        code === 'MEMBER_NOT_FOUND'
          ? t('checkIn.errorNotFound')
          : code === 'MEMBER_NO_ACTIVE_SUBSCRIPTION'
            ? t('checkIn.errorNoSub')
            : getApiError(err, t('checkIn.errorDefault'))
      toast.error(message, {
        action: {
          label: t('common.retry', { defaultValue: 'Thử lại' }),
          onClick: () => handleCheckin(event),
        },
      })
    } finally {
      setChecking(false)
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('checkIn.eyebrow')}
        title={t('checkIn.title')}
        description={t('checkIn.description')}
      />

      <Box className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <Box className="space-y-5">
          <section className="rogym-card rogym-card--compact p-6">
            <h2 className="mb-5 text-base font-bold text-fg-primary">{t('checkIn.enterCode')}</h2>
            <Form className="space-y-4" noValidate onSubmit={handleCheckin}>
              <label className="block space-y-2">
                <Text className="rogym-field-label">{t('checkIn.memberCode')}</Text>
                <SearchInput
                  value={memberCode}
                  onChange={(val) => setMemberCode(val.toUpperCase())}
                  placeholder={t('checkIn.memberCodePlaceholder')}
                  debounceMs={0}
                  autoFocus
                />
              </label>
              <SubmitButton loading={checking} disabled={!memberCode.trim()}>
                <LogIn size={16} /> Check-in
              </SubmitButton>
            </Form>
          </section>

          <CheckInQrCard
            qrToken={qrToken}
            loading={loadingQr}
            error={qrError}
            onRefresh={loadQrToken}
          />

          {lastCheckedIn && <CheckInResultCard log={lastCheckedIn} />}
        </Box>

        <CheckInTodayList
          logs={todayLogs}
          total={logTotal}
          loading={loadingLogs}
          error={logsError}
          onRefresh={loadTodayLogs}
        />
      </Box>
    </Page>
  )
}
