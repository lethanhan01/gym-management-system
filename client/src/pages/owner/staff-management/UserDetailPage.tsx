import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/authStore'
import { formatDate } from '@/utils/date'
import { ButtonLink } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import {
  Box,
  Grid,
  Page,
  PageEmptyState,
  PageErrorState,
  PageHeader,
  PageSkeleton,
} from '@/components/ui/layout'
import { ConfirmDialog } from '@/components/ui/overlay'
import { useOwnerUserDetail } from './useOwnerUserDetail'
import { UserAccountForm } from './UserAccountForm'
import { UserRoleSection } from './UserRoleSection'

export default function UserDetailPage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const currentUser = useAuthStore((s) => s.user)

  const {
    isNew,
    staff,
    schedules,
    loading,
    error,
    form,
    setForm,
    saving,
    formErrors,
    deleting,
    showDeleteConfirm,
    setShowDeleteConfirm,
    loadStaff,
    handleSave,
    handleDelete,
  } = useOwnerUserDetail()

  const shiftLabel: Record<string, string> = {
    morning: t('staffManagement.detail.shifts.morning'),
    afternoon: t('staffManagement.detail.shifts.afternoon'),
    evening: t('staffManagement.detail.shifts.evening'),
    night: t('staffManagement.detail.shifts.night'),
  }

  if (loading) {
    return (
      <Page>
        <PageSkeleton rows={4} />
      </Page>
    )
  }

  if (error) {
    return (
      <Page>
        <PageErrorState message={error} onRetry={loadStaff} />
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('staffManagement.detail.eyebrow')}
        title={
          isNew
            ? t('staffManagement.detail.createTitle')
            : t('staffManagement.detail.editTitle', { name: staff?.fullName ?? '' })
        }
        description={
          isNew
            ? t('staffManagement.detail.createDesc')
            : t('staffManagement.detail.editDesc', { code: staff?.staffCode })
        }
        actions={
          !isNew && staff ? (
            <ButtonLink variant="outline-white" to="/owner/staff">
              <ArrowLeft size={16} /> {tCommon('button.back')}
            </ButtonLink>
          ) : undefined
        }
      />

      <Grid gap={6} className="lg:grid-cols-[1fr_340px]">
        <Box className="space-y-6">
          <UserAccountForm
            isNew={isNew}
            form={form}
            setForm={setForm}
            formErrors={formErrors}
            saving={saving}
            onSubmit={handleSave}
          />

          {!isNew && (
            <Card variant="compact">
              <header className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-content-primary">
                  {t('staffManagement.detail.scheduleTitle')}
                </h2>
              </header>
              {schedules.length === 0 ? (
                <PageEmptyState title={t('staffManagement.detail.noSchedule')} description="" />
              ) : (
                <ul className="space-y-2">
                  {schedules.map((s) => (
                    <li
                      key={s.scheduleId}
                      className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-subtle px-4 py-3"
                    >
                      <Box>
                        <p className="text-sm font-semibold text-content-primary">
                          <time dateTime={s.workDate}>{formatDate(s.workDate)}</time>
                        </p>
                        <p className="text-xs text-content-muted">
                          {shiftLabel[s.shift] ?? s.shift}
                        </p>
                      </Box>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </Box>

        {!isNew && staff && (
          <UserRoleSection
            staff={staff}
            canTerminate={staff.staffId !== currentUser?.staffId}
            onRequestTerminate={() => setShowDeleteConfirm(true)}
          />
        )}
      </Grid>

      {showDeleteConfirm && (
        <ConfirmDialog
          open={showDeleteConfirm}
          title={t('staffManagement.detail.terminate')}
          variant="danger"
          loading={deleting}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
          description={t('staffManagement.detail.terminateConfirm', {
            name: staff?.fullName ?? '',
          })}
          confirmLabel={t('staffManagement.detail.terminateConfirmBtn')}
        />
      )}
    </Page>
  )
}
