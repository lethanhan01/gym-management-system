import { type FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { authService } from '@/services/auth.service'
import { ownerService } from '@/services/owner.service'
import type { OwnerProfile } from '@/types/owner'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Form } from '@/components/ui/forms'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ProfilePasswordField } from '@/components/profile/ProfilePasswordField'
import { ProfileAppearanceCard } from '@/components/profile/ProfileAppearanceCard'
import { OwnerProfileInfoCard } from './profile/OwnerProfileInfoCard'

export default function OwnerProfilePage() {
  const { t } = useTranslation('owner')
  const navigate = useNavigate()
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const [profile, setProfile] = useState<OwnerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState<string | null>(null)
  const [pwSuccess, setPwSuccess] = useState(false)

  useEffect(() => {
    ownerService
      .getMe()
      .then((data) => {
        setProfile(data)
      })
      .catch((err) => setError(getApiError(err, t('profile.loadFailed'))))
      .finally(() => setLoading(false))
  }, [t])

  function handleSaveLocalProfile(updates: { fullName: string; phone: string | null }) {
    setProfile((prev) => (prev ? { ...prev, ...updates } : prev))
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault()
    if (newPw.length < 8) {
      setPwError(t('profile.passwordMinLength'))
      return
    }
    if (newPw !== confirmPw) {
      setPwError(t('profile.passwordMismatch'))
      return
    }
    setPwSaving(true)
    setPwError(null)
    setPwSuccess(false)
    try {
      await authService.changePassword(currentPw, newPw)
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
      setPwSuccess(true)
    } catch (err) {
      setPwError(getApiError(err, t('profile.changePasswordFailed')))
    } finally {
      setPwSaving(false)
    }
  }

  function handleLogout() {
    clearAuth()
    navigate('/login', { replace: true })
  }

  if (loading) {
    return (
      <Page>
        <PageSkeleton rows={5} />
      </Page>
    )
  }

  if (error) {
    return (
      <Page>
        <PageErrorState message={error} />
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('profile.title')}
        title={t('profile.accountTitle')}
        description={t('profile.subtitle')}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <OwnerProfileInfoCard
          profile={profile}
          onSaveLocalProfile={handleSaveLocalProfile}
          onLogout={handleLogout}
        />

        <div className="flex flex-col gap-6">
          <ProfileAppearanceCard />
          <div className="rogym-card rogym-card--compact flex flex-col p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-secondary/15 text-brand-secondary">
                <KeyRound size={22} />
              </div>
              <h2 className="rogym-eyebrow">{t('profile.changePassword')}</h2>
            </div>

            {pwError && (
              <div className="mb-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
                {pwError}
              </div>
            )}
            {pwSuccess && (
              <div className="mb-4 rounded-xl border border-status-success-border bg-status-success-bg p-3 text-sm text-status-success-fg">
                {t('profile.changePasswordSuccess')}
              </div>
            )}

            <Form
              onSubmit={(e) => {
                void handleChangePassword(e)
              }}
              className="flex flex-1 flex-col"
            >
              <div className="space-y-4">
                <ProfilePasswordField
                  label={t('profile.currentPassword')}
                  value={currentPw}
                  onChange={setCurrentPw}
                />
                <ProfilePasswordField
                  label={t('profile.newPassword')}
                  value={newPw}
                  onChange={setNewPw}
                />
                <ProfilePasswordField
                  label={t('profile.confirmPassword')}
                  value={confirmPw}
                  onChange={setConfirmPw}
                />
              </div>
              <div className="mt-auto pt-4">
                <Button type="submit" variant="primary" className="w-full" loading={pwSaving}>
                  {t('profile.changePasswordBtn')}
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </Page>
  )
}
