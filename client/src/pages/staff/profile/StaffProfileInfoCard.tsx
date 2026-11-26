import { useTranslation } from 'react-i18next'
import { LogOut, Save, UserRound } from 'lucide-react'
import type { StaffProfile } from '@/types/staff'
import { Button } from '@/components/ui/actions'
import { FormField, Input } from '@/components/ui/forms'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'

interface StaffProfileInfoCardProps {
  readonly profile: StaffProfile | null
  readonly fallbackFullName?: string
  readonly fallbackEmail?: string
  readonly isEditing: boolean
  readonly editFullName: string
  readonly editPhone: string
  readonly nameError: string | null
  readonly profileSaving: boolean
  readonly onChangeFullName: (value: string) => void
  readonly onChangePhone: (value: string) => void
  readonly onStartEdit: () => void
  readonly onCancelEdit: () => void
  readonly onSave: () => void
  readonly onLogout: () => void
}

export function StaffProfileInfoCard({
  profile,
  fallbackFullName,
  fallbackEmail,
  isEditing,
  editFullName,
  editPhone,
  nameError,
  profileSaving,
  onChangeFullName,
  onChangePhone,
  onStartEdit,
  onCancelEdit,
  onSave,
  onLogout,
}: StaffProfileInfoCardProps) {
  const { t } = useTranslation('staff')

  return (
    <section className="rogym-card rogym-card--compact p-6 flex flex-col">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRound size={22} />
        </div>
        <h2 className="rogym-eyebrow">{t('profile.personalInfo')}</h2>
      </div>

      {isEditing ? (
        <div className="border-b border-line-subtle py-3">
          <FormField
            label={t('profile.fullName')}
            htmlFor="staff-profile-full-name"
            error={nameError}
            fullWidth
          >
            <Input
              id="staff-profile-full-name"
              type="text"
              value={editFullName}
              onChange={(e) => onChangeFullName(e.target.value)}
              required
            />
          </FormField>
        </div>
      ) : (
        <ProfileInfoRow
          label={t('profile.fullName')}
          value={profile?.fullName ?? fallbackFullName ?? '--'}
        />
      )}

      <ProfileInfoRow label={t('profile.staffCode')} value={profile?.staffCode ?? '--'} />
      <ProfileInfoRow
        label={t('profile.email')}
        value={profile?.email ?? fallbackEmail ?? '--'}
      />

      {isEditing ? (
        <div className="border-b border-line-subtle py-3">
          <FormField label={t('profile.phone')} htmlFor="staff-profile-phone" fullWidth>
            <Input
              id="staff-profile-phone"
              type="tel"
              value={editPhone}
              onChange={(e) => onChangePhone(e.target.value)}
              placeholder="0901234567"
            />
          </FormField>
        </div>
      ) : (
        <ProfileInfoRow
          label={t('profile.phone')}
          value={profile?.phone ?? t('profile.phoneNotSet')}
        />
      )}

      <ProfileInfoRow label={t('profile.position')} value={profile?.position ?? 'staff'} />

      <div className="mt-auto pt-6 flex gap-3">
        {isEditing ? (
          <>
            <Button
              type="button"
              variant="outline-white"
              className="flex-1"
              onClick={onCancelEdit}
              disabled={profileSaving}
            >
              {t('profile.cancel')}
            </Button>
            <Button
              type="button"
              variant="primary"
              className="flex-1"
              onClick={onSave}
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
              onClick={onStartEdit}
            >
              {t('profile.edit')}
            </Button>
            <Button
              type="button"
              variant="danger"
              className="flex-1"
              onClick={onLogout}
              leftIcon={<LogOut size={16} />}
            >
              {t('profile.logout')}
            </Button>
          </>
        )}
      </div>
    </section>
  )
}
