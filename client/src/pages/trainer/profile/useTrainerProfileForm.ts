import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { authService } from '@/services/auth.service'
import { staffService } from '@/services/staff.service'
import type { StaffProfile } from '@/types/staff'
import { useAuthStore } from '@/stores/authStore'

export function useTrainerProfileForm() {
  const { t } = useTranslation('trainer')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const [profile, setProfile] = useState<StaffProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)

  // Live editable fields
  const [editFullName, setEditFullName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editSpecialty, setEditSpecialty] = useState('')
  const [editExperienceYears, setEditExperienceYears] = useState<number | ''>('')
  const [editBio, setEditBio] = useState('')

  // Avatar states
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarRemoveOpen, setAvatarRemoveOpen] = useState(false)
  const [avatarRemoving, setAvatarRemoving] = useState(false)

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  function syncEditFields(data: StaffProfile) {
    setEditFullName(data.fullName ?? '')
    setEditPhone(data.phone ?? '')
    setEditSpecialty(data.specialty ?? '')
    setEditExperienceYears(data.experienceYears ?? '')
    setEditBio(data.bio ?? '')
  }

  useEffect(() => {
    staffService
      .getMe()
      .then((data) => {
        setProfile(data)
        syncEditFields(data)
      })
      .catch((err) => toast.error(getApiError(err, t('profile.error.loadFailed'))))
      .finally(() => setLoading(false))
  }, [t])

  function startEdit() {
    if (profile) syncEditFields(profile)
    setIsEditing(true)
  }

  function cancelEdit() {
    if (profile) syncEditFields(profile)
    setIsEditing(false)
  }

  async function handleAvatarFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // 1. Validate format using regex test
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      toast.error(t('profile.error.avatarFormat'))
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // 2. Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('profile.error.avatarSize'))
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setAvatarUploading(true)
    try {
      const res = await staffService.uploadAvatar(file)
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              avatarFileId: res.avatarFileId,
              avatarUrl: res.avatarUrl,
            }
          : null
      )
      if (user) {
        setUser({ ...user, avatarUrl: res.avatarUrl })
      }
      toast.success(t('profile.avatar.uploadSuccess'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.error.saveFailed')))
    } finally {
      setAvatarUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleConfirmRemoveAvatar() {
    setAvatarRemoving(true)
    try {
      await staffService.deleteAvatar()
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              avatarFileId: null,
              avatarUrl: null,
            }
          : null
      )
      if (user) {
        setUser({ ...user, avatarUrl: null })
      }
      setAvatarRemoveOpen(false)
      toast.success(t('profile.avatar.removeSuccess'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.error.saveFailed')))
    } finally {
      setAvatarRemoving(false)
    }
  }

  async function handleSaveProfile() {
    const trimmedName = editFullName.trim()
    if (!trimmedName) {
      toast.error(t('profile.error.nameRequired'))
      return
    }
    if (trimmedName.length < 2 || trimmedName.length > 200) {
      toast.error(t('profile.error.nameInvalid'))
      return
    }

    let expNum: number | null = null
    if (editExperienceYears !== '') {
      expNum = Number(editExperienceYears)
      if (Number.isNaN(expNum) || expNum < 0 || expNum > 50) {
        toast.error(t('profile.error.experienceInvalid'))
        return
      }
    }

    const trimmedBio = editBio.trim()
    if (trimmedBio.length > 1000) {
      toast.error(t('profile.error.bioTooLong'))
      return
    }

    setProfileSaving(true)
    try {
      const updated = await staffService.updateMe({
        fullName: trimmedName,
        phone: editPhone.trim() || null,
        specialty: editSpecialty.trim() || null,
        experienceYears: expNum,
        bio: trimmedBio || null,
      })

      setProfile(updated)
      syncEditFields(updated)
      if (user) {
        setUser({ ...user, fullName: updated.fullName })
      }
      setIsEditing(false)
      toast.success(t('profile.success.saved'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.error.saveFailed')))
    } finally {
      setProfileSaving(false)
    }
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault()
    if (newPassword.length < 8 || newPassword !== confirmPassword) {
      toast.error(
        newPassword !== confirmPassword
          ? t('profile.error.passwordMismatch')
          : t('profile.error.passwordTooShort')
      )
      return
    }
    setSavingPassword(true)
    try {
      await authService.changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success(t('profile.changePassword.success'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.error.changePasswordFailed')))
    } finally {
      setSavingPassword(false)
    }
  }

  function logout() {
    clearAuth()
    navigate('/login', { replace: true })
  }

  const liveFullName = isEditing ? editFullName : (profile?.fullName ?? user?.fullName ?? '--')
  const liveSpecialty = isEditing ? editSpecialty : (profile?.specialty ?? '')
  const liveExperience = isEditing ? editExperienceYears : (profile?.experienceYears ?? '')
  const liveBio = isEditing ? editBio : (profile?.bio ?? '')
  const avatarSrc = profile?.avatarUrl ?? user?.avatarUrl ?? null
  const ratingAverage = profile?.ratingAverage ?? null
  const totalReviews = profile?.totalReviews ?? 0

  return {
    t,
    user,
    profile,
    loading,
    isEditing,
    profileSaving,
    editFullName,
    setEditFullName,
    editPhone,
    setEditPhone,
    editSpecialty,
    setEditSpecialty,
    editExperienceYears,
    setEditExperienceYears,
    editBio,
    setEditBio,
    fileInputRef,
    avatarUploading,
    avatarRemoveOpen,
    setAvatarRemoveOpen,
    avatarRemoving,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    savingPassword,
    startEdit,
    cancelEdit,
    handleAvatarFileChange,
    handleConfirmRemoveAvatar,
    handleSaveProfile,
    changePassword,
    logout,
    liveFullName,
    liveSpecialty,
    liveExperience,
    liveBio,
    avatarSrc,
    ratingAverage,
    totalReviews,
  }
}
