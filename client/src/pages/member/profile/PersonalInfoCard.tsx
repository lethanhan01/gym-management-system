import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  ChevronRight,
  Edit3,
  Save,
  UserCheck,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Avatar, Badge, Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/data-display'
import { Box } from '@/components/ui/layout'
import { LineIcon, Text } from '@/components/ui/typography'
import { formatDate } from '@/utils/date'
import { ProfileInfoRow } from '@/components/profile/ProfileInfoRow'
import type { MemberProfile } from '@/services/member.service'
import { PersonalInfoEditFields } from './PersonalInfoEditFields'

export interface PersonalInfoCardProps {
  profile: MemberProfile | null
  displayName: string
  memberCodeText: string
  memberAvatarSrc: string | null
  rawEmail: string
  isLineAccount: boolean
  isEditing: boolean
  editFullName: string
  setEditFullName: (val: string) => void
  editDateOfBirth: string
  setEditDateOfBirth: (val: string) => void
  editPhone: string
  setEditPhone: (val: string) => void
  editAddress: string
  setEditAddress: (val: string) => void
  profileSaving: boolean
  onStartEdit: () => void
  onCancelEdit: () => void
  onSaveProfile: () => void
}

export function PersonalInfoCard({
  profile,
  displayName,
  memberCodeText,
  memberAvatarSrc,
  rawEmail,
  isLineAccount,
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
  onStartEdit,
  onCancelEdit,
  onSaveProfile,
}: PersonalInfoCardProps) {
  const { t } = useTranslation('member')
  const navigate = useNavigate()

  return (
    <Card as="article" variant="compact" className="flex flex-col justify-between p-6">
      <Box as="header" className="mb-6 border-b border-border-default pb-5">
        <CardHeader
          responsive={false}
          icon={
            <Avatar
              src={memberAvatarSrc}
              name={displayName}
              size="lg"
              shape="rounded"
              tone="accent"
              border
            />
          }
          actions={
            !isEditing && (
              <Button
                variant="outline-white"
                size="compact"
                type="button"
                responsiveIconOnly
                className="shrink-0 max-sm:h-9 max-sm:w-9 max-sm:justify-center max-sm:p-0"
                onClick={onStartEdit}
                leftIcon={<Edit3 size={15} />}
                aria-label={t('profile.buttonEdit')}
                title={t('profile.buttonEdit')}
              >
                {t('profile.buttonEdit')}
              </Button>
            )
          }
        >
          <CardTitle size="md" truncate title={displayName}>
            {displayName}
          </CardTitle>
          <Box className="pt-0.5">
            <Badge tone="neutral" size="sm" className="font-mono">
              {memberCodeText}
            </Badge>
          </Box>
        </CardHeader>
      </Box>

      <CardContent className="space-y-1 p-0">
        {isEditing ? (
          <PersonalInfoEditFields
            editFullName={editFullName}
            setEditFullName={setEditFullName}
            editPhone={editPhone}
            setEditPhone={setEditPhone}
            editDateOfBirth={editDateOfBirth}
            setEditDateOfBirth={setEditDateOfBirth}
            editAddress={editAddress}
            setEditAddress={setEditAddress}
          />
        ) : (
          <>
            <ProfileInfoRow label={t('profile.fieldName')} value={displayName} />
            <ProfileInfoRow
              label={t('profile.fieldMemberId')}
              value={<Text as="span" className="font-mono text-fg-primary">{memberCodeText}</Text>}
            />
            <ProfileInfoRow
              label={t('profile.fieldEmail')}
              value={
                isLineAccount ? (
                  <Badge tone="success" size="sm">
                    <LineIcon className="mr-1 inline h-3.5 w-3.5 fill-current" />
                    <Text as="span">{t('profile.lineLinkedBadge')}</Text>
                  </Badge>
                ) : (
                  rawEmail || '--'
                )
              }
            />
            <ProfileInfoRow
              label={t('profile.fieldPhone')}
              value={profile?.phone ?? t('profile.notUpdated')}
            />
            <ProfileInfoRow
              label={t('profile.fieldBirthday')}
              value={
                profile?.dateOfBirth ? formatDate(profile.dateOfBirth) : t('profile.notUpdated')
              }
            />
            <ProfileInfoRow
              label={t('profile.fieldAddress')}
              value={profile?.address ?? t('profile.notUpdated')}
            />
          </>
        )}

        <ProfileInfoRow
          label={t('profile.fieldTrainer')}
          value={
            profile?.trainerName ? (
              <Button
                variant="outline-white"
                size="xs"
                type="button"
                className="group inline-flex items-center gap-1.5 rounded-lg border border-border-default px-3 py-1 text-xs font-semibold text-fg-primary hover:border-action-accent/50 hover:bg-action-primary/10 hover:text-action-accent transition-all"
                onClick={() => navigate('/member/choose-trainer')}
                title={t('profile.buttonChangePt')}
              >
                <UserCheck size={13} className="text-action-accent shrink-0" />
                <Text as="span" truncate className="max-w-[160px] sm:max-w-[200px] font-medium">{profile.trainerName}</Text>
                <ChevronRight size={13} className="text-fg-muted group-hover:text-action-accent group-hover:translate-x-0.5 transition-all shrink-0" />
              </Button>
            ) : (
              <Button
                variant="outline-white"
                size="xs"
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border-dashed border-border-default text-xs text-fg-muted hover:border-action-accent/50 hover:text-action-accent transition-all"
                onClick={() => navigate('/member/choose-trainer')}
              >
                <Text as="span">+ {t('profile.buttonChoosePt')}</Text>
              </Button>
            )
          }
        />
      </CardContent>

      {isEditing && (
        <CardFooter className="mt-6 flex gap-3 border-t border-border-default p-0 pt-4">
          <Button
            variant="outline-white"
            type="button"
            className="flex-1"
            onClick={onCancelEdit}
            disabled={profileSaving}
            leftIcon={<X size={15} />}
          >
            {t('profile.buttonCancel')}
          </Button>
          <Button
            variant="primary"
            type="button"
            className="flex-1"
            onClick={onSaveProfile}
            loading={profileSaving}
            leftIcon={<Save size={15} />}
          >
            {t('profile.buttonSave')}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
