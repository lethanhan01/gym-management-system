import { FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { getApiError } from '@/lib/api-error'
import { initLiff } from '@/lib/liff'
import { toast } from '@/lib/toast'
import { authService } from '@/services/auth.service'
import { memberService } from '@/services/member.service'
import type { MemberProfile } from '@/types/member'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { getCleanLiffRedirectUri } from '@/pages/liff/liff-redirect'
import { isSyntheticLineEmail } from './profile-utils'

export function useMemberProfile() {
  const { t } = useTranslation('member')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const clearSubscription = useSubscriptionStore((state) => state.clear)

  const [profile, setProfile] = useState<MemberProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [editFullName, setEditFullName] = useState('')
  const [editDateOfBirth, setEditDateOfBirth] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editAddress, setEditAddress] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const [lineLinked, setLineLinked] = useState(false)
  const [lineLinking, setLineLinking] = useState(false)
  const [lineError, setLineError] = useState<string | null>(null)

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)

  const memberId = user?.memberId ?? ''

  useEffect(() => {
    setProfileError(null)
    memberService
      .getProfile(memberId)
      .then((data) => setProfile(data))
      .catch((err) => setProfileError(getApiError(err, t('profile.errorLoad'))))
      .finally(() => setLoading(false))
  }, [t, memberId])

  function handleRetryProfile() {
    setLoading(true)
    setProfileError(null)
    memberService
      .getProfile(memberId)
      .then((data) => setProfile(data))
      .catch((err) => setProfileError(getApiError(err, t('profile.errorLoad'))))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    authService
      .me()
      .then((me) => {
        setLineLinked(Boolean(me.lineLinked))
      })
      .catch(() => {})
  }, [])

  function startEdit() {
    setEditFullName(profile?.fullName ?? user?.fullName ?? '')
    setEditDateOfBirth(profile?.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : '')
    setEditPhone(profile?.phone ?? '')
    setEditAddress(profile?.address ?? '')
    setIsEditing(true)
  }

  function cancelEdit() {
    setIsEditing(false)
  }

  async function handleSaveProfile() {
    const trimmedName = editFullName.trim()
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      toast.error(t('profile.errorFullNameInvalid'))
      return
    }

    if (editDateOfBirth) {
      const birthDate = new Date(editDateOfBirth)
      if (Number.isNaN(birthDate.getTime()) || birthDate > new Date()) {
        toast.error(t('profile.errorBirthdayInvalid'))
        return
      }
    }

    setProfileSaving(true)
    try {
      const updated = await memberService.updateProfile(user?.memberId ?? '', {
        fullName: trimmedName,
        phone: editPhone.trim() || undefined,
        dateOfBirth: editDateOfBirth || null,
        address: editAddress.trim() || null,
      })
      setProfile(updated)
      if (user) {
        useAuthStore.getState().setUser({
          ...user,
          fullName: updated.fullName,
        })
      }
      setIsEditing(false)
      toast.success(t('profile.successUpdateProfile'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.errorSave')))
    } finally {
      setProfileSaving(false)
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (newPassword.length < 8) {
      toast.error(t('profile.errorPasswordTooShort'))
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error(t('profile.errorPasswordMismatch'))
      return
    }
    setSaving(true)
    try {
      await authService.changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success(t('profile.successPasswordChange'))
    } catch (err) {
      toast.error(getApiError(err, t('profile.errorPasswordChange')))
    } finally {
      setSaving(false)
    }
  }

  async function handleLinkLine() {
    setLineLinking(true)
    setLineError(null)
    try {
      const liff = await initLiff()
      if (!liff.isLoggedIn()) {
        liff.login({ redirectUri: getCleanLiffRedirectUri(window.location.href) })
        return
      }
      const idToken = liff.getIDToken()
      if (!idToken) throw new Error(t('profile.lineGetTokenFailed'))
      const linkRes = await authService.linkLine(idToken)
      setLineLinked(true)
      const newAvatar = linkRes.avatarUrl ?? null
      if (newAvatar) {
        if (user) setUser({ ...user, avatarUrl: newAvatar, lineLinked: true })
        if (profile) setProfile({ ...profile, avatarUrl: newAvatar })
      } else if (user) {
        setUser({ ...user, lineLinked: true })
      }
    } catch (err) {
      setLineError(getApiError(err, t('profile.lineLinkFailed')))
    } finally {
      setLineLinking(false)
    }
  }

  async function handleUnlinkLine() {
    setLineLinking(true)
    setLineError(null)
    try {
      await authService.unlinkLine()
      setLineLinked(false)
      if (user) setUser({ ...user, avatarUrl: null, lineLinked: false })
      if (profile) setProfile({ ...profile, avatarUrl: null })
    } catch (err) {
      setLineError(getApiError(err, t('profile.lineUnlinkFailed')))
    } finally {
      setLineLinking(false)
    }
  }

  function handleLogout() {
    setLogoutConfirmOpen(false)
    clearSubscription()
    clearAuth()
    navigate('/login', { replace: true })
  }

  const rawEmail = profile?.email ?? user?.email ?? ''
  const isLineAccount = isSyntheticLineEmail(rawEmail)
  const displayName = profile?.fullName ?? user?.fullName ?? '--'
  const memberCodeText = profile?.memberCode ?? '--'
  const memberAvatarSrc = profile?.avatarUrl ?? user?.avatarUrl ?? null

  return {
    t,
    profile,
    loading,
    profileError,
    handleRetryProfile,
    isEditing,
    editFullName,
    setEditFullName,
    editDateOfBirth,
    setEditDateOfBirth,
    editPhone,
    setEditPhone,
    editAddress,
    setEditAddress,
    profileSaving,
    startEdit,
    cancelEdit,
    handleSaveProfile,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    saving,
    changePassword,
    lineLinked,
    lineLinking,
    lineError,
    handleLinkLine,
    handleUnlinkLine,
    logoutConfirmOpen,
    setLogoutConfirmOpen,
    handleLogout,
    rawEmail,
    isLineAccount,
    displayName,
    memberCodeText,
    memberAvatarSrc,
  }
}
