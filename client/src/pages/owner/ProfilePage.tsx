import { FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { KeyRound, LogOut, User } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { authService } from '@/services/auth.service'
import { ownerService } from '@/services/owner.service'
import type { OwnerProfile } from '@/types/owner'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Input } from '@/components/ui/forms'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'
import { ProfilePasswordField } from '@/components/profile/ProfilePasswordField'
import { ProfileAppearanceCard } from '@/components/profile/ProfileAppearanceCard'

export default function OwnerProfilePage() {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')
  const navigate = useNavigate()
  const clearAuth = useAuthStore(state => state.clearAuth)
  const [profile, setProfile] = useState<OwnerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)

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
        setEditName(data.fullName)
        setEditPhone(data.phone ?? '')
      })
      .catch((err) => setError(getApiError(err, t('profile.loadFailed'))))
      .finally(() => setLoading(false))
  }, [t])

  // NOTE: Backend hiện chỉ có GET /auth/me, chưa có API cập nhật hồ sơ Owner.
  // Thay đổi chỉ áp dụng cục bộ trên UI (technical debt backend đã ghi nhận).
  function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!editName.trim()) {
      setSaveError(t('profile.nameRequired'))
      return
    }
    setSaveError(null)
    setProfile((prev) =>
      prev ? { ...prev, fullName: editName.trim(), phone: editPhone.trim() || null } : prev
    )
    setIsEditing(false)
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

  if (loading)
    return (
      <Page>
        <PageSkeleton rows={5} />
      </Page>
    )
  if (error)
    return (
      <Page>
        <PageErrorState message={error} />
      </Page>
    )

  return (
    <Page>
      <PageHeader
        eyebrow={t('profile.title')}
        title={t('profile.accountTitle')}
        description={t('profile.subtitle')}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Card 1: Personal Info */}
        <div className="rogym-card rogym-card--compact p-6 flex flex-col">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-secondary/15 text-brand-secondary">
              <User size={22} />
            </div>
            <h2 className="rogym-eyebrow">{t('profile.personalInfo')}</h2>
          </div>

          {saveError && (
            <div className="mb-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg">
              {saveError}
            </div>
          )}

          {isEditing ? (
            <Form onSubmit={handleSave} className="flex flex-col flex-1">
              <div className="space-y-4">
                <FormField htmlFor="owner-profile-full-name" label={t('profile.fullName')} fullWidth>
                  <Input
                    id="owner-profile-full-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </FormField>
                <FormField htmlFor="owner-profile-phone" label={t('profile.phone')} fullWidth>
                  <Input
                    id="owner-profile-phone"
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="0901234567"
                  />
                </FormField>
              </div>
              <div className="mt-auto pt-6 flex gap-3">
                <Button
                  type="button"
                  variant="outline-white"
                  className="flex-1"
                  onClick={() => {
                    setIsEditing(false)
                    setEditName(profile?.fullName ?? '')
                    setEditPhone(profile?.phone ?? '')
                    setSaveError(null)
                  }}
                >
                  {tCommon('button.cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                >
                  {tCommon('button.save')}
                </Button>
              </div>
            </Form>
          ) : (
            <>
              <ProfileInfoRow label={t('profile.fullName')} value={profile?.fullName ?? '—'} />
              <ProfileInfoRow label={t('profile.email')} value={profile?.email ?? '—'} />
              <ProfileInfoRow label={t('profile.phone')} value={profile?.phone ?? '—'} />
              <ProfileInfoRow label={t('profile.role')} value={t('profile.roleOwner')} />
              <div className="mt-auto pt-6 flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  variant="outline-white"
                  className="flex-1 whitespace-nowrap"
                  onClick={() => setIsEditing(true)}
                >
                  {tCommon('button.edit')}
                </Button>
                <Button
                  type="button"
                  variant="outline-white"
                  className="flex-1 whitespace-nowrap"
                  onClick={handleLogout}
                >
                  <LogOut size={16} /> {tCommon('nav.logout')}
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Card 2: Cài đặt hiển thị & Đổi mật khẩu */}
        <div className="flex flex-col gap-6">
          <ProfileAppearanceCard />
          <div className="rogym-card rogym-card--compact p-6 flex flex-col">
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

            <Form onSubmit={handleChangePassword} className="flex flex-col flex-1">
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
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  loading={pwSaving}
                >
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
