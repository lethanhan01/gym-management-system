import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { KeyRound, LogOut, Save, UserRound } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { authService } from '@/services/auth.service'
import { staffService } from '@/services/staff.service'
import type { StaffProfile } from '@/types/staff'
import { useAuthStore } from '@/stores/authStore'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, FormField, Input } from '@/components/ui/forms'
import { Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { toast } from '@/lib/toast'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'
import { ProfilePasswordField } from '@/components/profile/ProfilePasswordField'
import { ProfileAppearanceCard } from '@/components/profile/ProfileAppearanceCard'

export default function StaffProfilePage() {
  const { t } = useTranslation('staff')
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  const clearAuth = useAuthStore(state => state.clearAuth)
  const setAuth = useAuthStore(state => state.setAuth)
  const token = useAuthStore(state => state.token)
  const [profile, setProfile] = useState<StaffProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [editFullName, setEditFullName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    staffService
      .getMe()
      .then(setProfile)
      .catch((err) => setError(getApiError(err, t('profile.loadFailed'))))
      .finally(() => setLoading(false))
  }, [t])

  function startEdit() {
    setEditFullName(profile?.fullName ?? '')
    setEditPhone(profile?.phone ?? '')
    setIsEditing(true)
  }

  function cancelEdit() {
    setIsEditing(false)
    setNameError(null)
  }

  async function handleSaveProfile() {
    const nameTrimmed = editFullName.trim()
    setNameError(null)
    if (!nameTrimmed) {
      setNameError(t('profile.fullNameRequired'))
      return
    }
    setProfileSaving(true)
    try {
      const updated = await staffService.update(profile!.staffId, {
        fullName: nameTrimmed,
        phone: editPhone.trim() || null,
      })
      setProfile(updated)
      if (user && token) {
        setAuth({ ...user, fullName: updated.fullName }, token)
      }
      setIsEditing(false)
      toast.success(t('profile.saveSuccess', { defaultValue: 'Cập nhật thành công' }))
    } catch (err) {
      toast.error(getApiError(err, t('profile.saveFailed')))
    } finally {
      setProfileSaving(false)
    }
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault()
    if (newPassword.length < 8) {
      toast.error(t('profile.passwordMinLength'))
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error(t('profile.passwordMismatch'))
      return
    }
    setSaving(true)
    try {
      await authService.changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success(t('profile.changePasswordSuccess'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.changePasswordFailed')))
    } finally {
      setSaving(false)
    }
  }

  function logout() {
    clearAuth()
    navigate('/login', { replace: true })
  }

  let profileContent: React.ReactNode
  if (loading) {
    profileContent = <PageSkeleton rows={5} />
  } else if (error) {
    profileContent = <PageErrorState message={error} />
  } else {
    profileContent = (
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rogym-card rogym-card--compact p-6 flex flex-col">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserRound size={22} />
            </div>
            <h2 className="rogym-eyebrow">{t('profile.personalInfo')}</h2>
          </div>

          {isEditing ? (
            <div className="border-b border-line-subtle py-3">
              <FormField label={t('profile.fullName')} htmlFor="staff-profile-full-name" error={nameError} fullWidth>
                <Input
                  id="staff-profile-full-name"
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  required
                />
              </FormField>
            </div>
          ) : (
            <ProfileInfoRow label={t('profile.fullName')} value={profile?.fullName ?? user?.fullName ?? '--'} />
          )}

          <ProfileInfoRow label={t('profile.staffCode')} value={profile?.staffCode ?? '--'} />
          <ProfileInfoRow label={t('profile.email')} value={profile?.email ?? user?.email ?? '--'} />

          {isEditing ? (
            <div className="border-b border-line-subtle py-3">
              <FormField label={t('profile.phone')} htmlFor="staff-profile-phone" fullWidth>
                <Input
                  id="staff-profile-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="0901234567"
                />
              </FormField>
            </div>
          ) : (
            <ProfileInfoRow label={t('profile.phone')} value={profile?.phone ?? t('profile.phoneNotSet')} />
          )}

          <ProfileInfoRow label={t('profile.position')} value={profile?.position ?? 'staff'} />

          <div className="mt-auto pt-6 flex gap-3">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  variant="outline-white"
                  className="flex-1"
                  onClick={cancelEdit}
                  disabled={profileSaving}
                >
                  {t('profile.cancel')}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  className="flex-1"
                  onClick={handleSaveProfile}
                  disabled={profileSaving}
                  loading={profileSaving}
                  leftIcon={<Save size={16} />}
                >
                  {t('profile.save')}
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline-white"
                  className="flex-1"
                  onClick={startEdit}
                >
                  {t('profile.edit')}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  className="flex-1"
                  onClick={logout}
                  leftIcon={<LogOut size={16} />}
                >
                  {t('profile.logout')}
                </Button>
              </>
            )}
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <ProfileAppearanceCard />
          <section className="rogym-card rogym-card--compact p-6 flex flex-col">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <KeyRound size={22} />
              </div>
              <h2 className="rogym-eyebrow">{t('profile.changePassword')}</h2>
            </div>
            <Form className="flex flex-col flex-1" noValidate onSubmit={changePassword}>
              <div className="space-y-4">
                <ProfilePasswordField
                  label={t('profile.currentPassword')}
                  value={currentPassword}
                  onChange={setCurrentPassword}
                />
                <ProfilePasswordField
                  label={t('profile.newPassword')}
                  value={newPassword}
                  onChange={setNewPassword}
                />
                <ProfilePasswordField
                  label={t('profile.confirmPassword')}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                />
              </div>
              <div className="mt-auto pt-4">
                <SubmitButton loading={saving}>
                  <KeyRound size={16} /> {t('profile.updatePassword')}
                </SubmitButton>
              </div>
            </Form>
          </section>
        </div>
      </div>
    )
  }

  return (
    <Page>
      <PageHeader
        eyebrow={t('profile.eyebrow')}
        title={t('profile.title')}
        description={t('profile.description')}
      />
      {profileContent}
    </Page>
  )
}
