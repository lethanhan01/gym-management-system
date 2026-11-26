import { useTranslation } from 'react-i18next'
import { FormField, Input } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'
import type { StaffProfile } from '@/types/staff'

interface TrainerBasicInfoFieldsProps {
  isEditing: boolean
  profile: StaffProfile | null
  userEmail?: string
  liveFullName: string
  editFullName: string
  setEditFullName: (v: string) => void
  editPhone: string
  setEditPhone: (v: string) => void
}

export function TrainerBasicInfoFields({
  isEditing,
  profile,
  userEmail,
  liveFullName,
  editFullName,
  setEditFullName,
  editPhone,
  setEditPhone,
}: Readonly<TrainerBasicInfoFieldsProps>) {
  const { t } = useTranslation('trainer')
  return (
    <Box className="space-y-3">
      {isEditing ? (
        <Box className="border-b border-line-subtle py-3">
          <FormField
            label={t('profile.personalInfo.fullName')}
            htmlFor="trainer-full-name"
            fullWidth
            required
          >
            <Input
              id="trainer-full-name"
              type="text"
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              placeholder={t('profile.personalInfo.fullName')}
              required
            />
          </FormField>
        </Box>
      ) : (
        <ProfileInfoRow label={t('profile.personalInfo.fullName')} value={liveFullName} />
      )}

      {isEditing ? (
        <Box className="border-b border-line-subtle py-3">
          <FormField label={t('profile.personalInfo.phone')} htmlFor="trainer-phone" fullWidth>
            <Input
              id="trainer-phone"
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              placeholder="0901234567"
            />
          </FormField>
        </Box>
      ) : (
        <ProfileInfoRow
          label={t('profile.personalInfo.phone')}
          value={profile?.phone ?? t('profile.personalInfo.noPhone')}
        />
      )}

      <ProfileInfoRow
        label={t('profile.personalInfo.email')}
        value={profile?.email ?? userEmail ?? '--'}
      />

      <ProfileInfoRow
        label={t('profile.personalInfo.staffCode')}
        value={
          <code className="font-mono text-sm px-2 py-0.5 rounded-sm bg-surface-elevated border border-line-subtle text-fg-primary">
            {profile?.staffCode ?? '--'}
          </code>
        }
      />
    </Box>
  )
}
