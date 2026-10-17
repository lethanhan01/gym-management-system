import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { formatDate } from '@/lib/date'
import { memberService, type TrainerStudentDetail } from '@/services/member.service'
import {
  StaffCard,
  StaffEmptyState,
  StaffErrorState,
  StaffPage,
  StaffPageHeader,
  StaffSkeleton,
} from '@/components/StaffUI'
import {
  ButtonLink,
  CardTitle,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui'
import { SubscriptionStatusBadge } from '@/components/shared/SubscriptionStatusBadge'

export default function MemberDetailPage() {
  const { t } = useTranslation('staff')
  const { id = '' } = useParams()
  const [member, setMember] = useState<TrainerStudentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await memberService.getById(id)
      setMember(data)
    } catch (err) {
      setError(getApiError(err, t('members.detail.loadFailed')))
    } finally {
      setLoading(false)
    }
  }, [id, t])

  useEffect(() => {
    void load()
  }, [load])

  if (loading)
    return (
      <StaffPage>
        <StaffSkeleton rows={6} />
      </StaffPage>
    )

  if (error && !member)
    return (
      <StaffPage>
        <StaffErrorState message={error} onRetry={load} />
      </StaffPage>
    )

  if (!member) return null

  const activeSubscription = member.subscriptions.find((s) => s.status === 'active') ?? null
  const subscriptionHistory = member.subscriptions.filter((s) => s.status !== 'active')

  return (
    <StaffPage>
      <StaffPageHeader
        eyebrow={member.memberCode}
        title={member.fullName}
        description={`${member.email} · ${member.phone ?? t('members.detail.phoneNotSet')}`}
        actions={
          <ButtonLink variant="secondary" leftIcon={<ArrowLeft size={16} />} to="/staff/members">
            {t('members.detail.backToList')}
          </ButtonLink>
        }
      />
      {error && <StaffErrorState message={error} onRetry={load} />}

      <div className="grid gap-5 lg:grid-cols-2">
        <StaffCard as="section" variant="compact" padding="md">
          <CardTitle as="h2" size="md" className="mb-5">{t('members.detail.personalInfo')}</CardTitle>
          <Info label={t('members.detail.memberCode')} value={member.memberCode} />
          <Info label={t('members.detail.email')} value={member.email} />
          <Info label={t('members.detail.phone')} value={member.phone ?? t('members.detail.phoneNotUpdated')} />
          <Info label={t('members.detail.dateOfBirth')} value={formatDate(member.dateOfBirth)} />
          <Info label={t('members.detail.address')} value={member.address ?? t('members.detail.addressNotUpdated')} />
          <Info
            label={t('members.detail.trainer')}
            value={member.primaryTrainer?.fullName ?? t('members.detail.trainerNotAssigned')}
          />
          <Info label={t('members.detail.joinedAt')} value={formatDate(member.createdAt)} />
        </StaffCard>

        <StaffCard as="section" variant="compact" padding="md">
          <CardTitle as="h2" size="md" className="mb-5">{t('members.detail.currentPackage')}</CardTitle>
          {activeSubscription ? (
            <>
              <Info label={t('members.detail.package')} value={activeSubscription.packageName} />
              <Info label={t('members.detail.startDate')} value={formatDate(activeSubscription.startDate)} />
              <Info label={t('members.detail.endDate')} value={formatDate(activeSubscription.endDate)} />
              <div className="flex items-start justify-between gap-5 border-b border-line-subtle py-3 last:border-0">
                <span className="text-sm text-fg-dim">{t('members.detail.status')}</span>
                <SubscriptionStatusBadge status={activeSubscription.status} />
              </div>
            </>
          ) : (
            <StaffEmptyState
              title={t('members.detail.noActivePackage')}
              description={t('members.detail.noActivePackageDesc')}
            />
          )}
        </StaffCard>
      </div>

      {subscriptionHistory.length > 0 && (
        <StaffCard as="section" variant="compact" padding="md">
          <CardTitle as="h2" size="md" className="mb-5">{t('members.detail.packageHistory')}</CardTitle>
          <div className="overflow-x-auto">
            <Table className="w-full border-collapse text-left text-sm">
              <TableHeader className="border-b border-line-subtle text-xs uppercase tracking-wider text-fg-dim">
                <TableRow>
                  <TableHead className="py-3 pr-6">{t('members.detail.colPackage')}</TableHead>
                  <TableHead className="py-3 pr-6">{t('members.detail.colStart')}</TableHead>
                  <TableHead className="py-3 pr-6">{t('members.detail.colEnd')}</TableHead>
                  <TableHead className="py-3 pr-6">{t('members.detail.colStatus')}</TableHead>
                  <TableHead className="py-3">{t('members.detail.colCancelledAt')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptionHistory.map((sub) => (
                  <TableRow key={sub.subscriptionId} className="border-t border-line-subtle">
                    <TableCell className="py-3 pr-6 font-medium text-fg-primary">{sub.packageName}</TableCell>
                    <TableCell className="py-3 pr-6 text-fg-secondary">
                      {formatDate(sub.startDate)}
                    </TableCell>
                    <TableCell className="py-3 pr-6 text-fg-secondary">
                      {formatDate(sub.endDate)}
                    </TableCell>
                    <TableCell className="py-3 pr-6">
                      <SubscriptionStatusBadge status={sub.status} />
                    </TableCell>
                    <TableCell className="py-3 text-fg-secondary text-sm">
                      {sub.cancelledAt ? formatDate(sub.cancelledAt) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </StaffCard>
      )}
    </StaffPage>
  )
}

function Info({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-line-subtle py-3 last:border-0">
      <span className="text-sm text-fg-dim">{label}</span>
      <span className="text-right text-sm font-medium text-fg-primary">{value}</span>
    </div>
  )
}
