import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LogOut, User } from 'lucide-react'
import type { OwnerProfile } from '@/types/owner'
import { Button } from '@/components/ui/actions'
import { Form, FormField, Input } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'

interface OwnerProfileInfoCardProps {
  profile: OwnerProfile | null
  onSaveLocalProfile: (updates: { fullName: string; phone: string | null }) => void
  onLogout: () => void
}

export function OwnerProfileInfoCard({
  profile,
  onSaveLocalProfile,
  onLogout,
}: OwnerProfileInfoCardProps) {
  const { t } = useTranslation('owner')
  const { t: tCommon } = useTranslation('common')

  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)

  function handleStartEdit() {
    setEditName(profile?.fullName ?? '')
    setEditPhone(profile?.phone ?? '')
    setSaveError(null)
    setIsEditing(true)
  }

  function handleCancelEdit() {
    setIsEditing(false)
    setEditName(profile?.fullName ?? '')
    setEditPhone(profile?.phone ?? '')
    setSaveError(null)
  }

  // NOTE: Backend hiện chỉ có GET /auth/me, chưa có API cập nhật hồ sơ Owner.
  // Thay đổi chỉ áp dụng cục bộ trên UI (technical debt backend đã ghi nhận).
  function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!editName.trim()) {
      setSaveError(t('profile.nameRequired'))
      return
    }
    setSaveError(null)
    onSaveLocalProfile({
      fullName: editName.trim(),
      phone: editPhone.trim() || null,
    })
    setIsEditing(false)
  }

  return (
    <section className="rogym-card rogym-card--compact flex flex-col p-6">
      <header className="mb-5 flex items-center gap-3">
        <Flex
          align="center"
          justify="center"
          className="h-12 w-12 rounded-xl bg-brand-secondary/15 text-brand-secondary"
        >
          <User size={22} />
        </Flex>
        <h2 className="rogym-eyebrow">{t('profile.personalInfo')}</h2>
      </header>

      {saveError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
        >
          {saveError}
        </p>
      )}

      {isEditing ? (
        <Form onSubmit={handleSave} className="flex flex-1 flex-col">
          <Box className="space-y-4">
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
          </Box>
          <Flex gap={3} className="mt-auto pt-6">
            <Button
              type="button"
              variant="outline-white"
              className="flex-1"
              onClick={handleCancelEdit}
            >
              {tCommon('button.cancel')}
            </Button>
            <Button type="submit" variant="primary" className="flex-1">
              {tCommon('button.save')}
            </Button>
          </Flex>
        </Form>
      ) : (
        <>
          <ProfileInfoRow label={t('profile.fullName')} value={profile?.fullName ?? '—'} />
          <ProfileInfoRow label={t('profile.email')} value={profile?.email ?? '—'} />
          <ProfileInfoRow label={t('profile.phone')} value={profile?.phone ?? '—'} />
          <ProfileInfoRow label={t('profile.role')} value={t('profile.roleOwner')} />
          <Flex direction="column" gap={3} className="mt-auto pt-6 sm:flex-row">
            <Button
              type="button"
              variant="outline-white"
              className="flex-1 whitespace-nowrap"
              onClick={handleStartEdit}
            >
              {tCommon('button.edit')}
            </Button>
            <Button
              type="button"
              variant="outline-white"
              className="flex-1 whitespace-nowrap"
              onClick={onLogout}
            >
              <LogOut size={16} /> {tCommon('nav.logout')}
            </Button>
          </Flex>
        </>
      )}
    </section>
  )
}
