import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { authService } from '@/services/auth.service'
import { staffService } from '@/services/staff.service'
import type { StaffProfile } from '@/types/staff'
import { useAuthStore } from '@/stores/authStore'
import { Box, Flex, Page, PageErrorState, PageHeader, PageSkeleton } from '@/components/ui/layout'
import { toast } from '@/lib/toast'
import { ProfileAppearanceCard } from '@/components/profile/ProfileAppearanceCard'
import { StaffProfileInfoCard } from './profile/StaffProfileInfoCard'
import { StaffPasswordCard } from './profile/StaffPasswordCard'

export default function StaffProfilePage() {
  const { t } = useTranslation('staff')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const setAuth = useAuthStore((state) => state.setAuth)
  const token = useAuthStore((state) => state.token)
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
      <Box className="grid gap-5 xl:grid-cols-2">
        <StaffProfileInfoCard
          profile={profile}
          fallbackFullName={user?.fullName}
          fallbackEmail={user?.email}
          isEditing={isEditing}
          editFullName={editFullName}
          editPhone={editPhone}
          nameError={nameError}
          profileSaving={profileSaving}
          onChangeFullName={setEditFullName}
          onChangePhone={setEditPhone}
          onStartEdit={startEdit}
          onCancelEdit={cancelEdit}
          onSave={handleSaveProfile}
          onLogout={logout}
        />

        <Flex direction="column" className="gap-5">
          <ProfileAppearanceCard />
          <StaffPasswordCard
            currentPassword={currentPassword}
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            saving={saving}
            onChangeCurrentPassword={setCurrentPassword}
            onChangeNewPassword={setNewPassword}
            onChangeConfirmPassword={setConfirmPassword}
            onSubmit={changePassword}
          />
        </Flex>
      </Box>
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
