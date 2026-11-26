import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyRound } from 'lucide-react'
import { SubmitButton } from '@/components/ui/actions'
import { Form } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { ProfilePasswordField } from '@/components/profile/ProfilePasswordField'

interface StaffPasswordCardProps {
  readonly currentPassword: string
  readonly newPassword: string
  readonly confirmPassword: string
  readonly saving: boolean
  readonly onChangeCurrentPassword: (value: string) => void
  readonly onChangeNewPassword: (value: string) => void
  readonly onChangeConfirmPassword: (value: string) => void
  readonly onSubmit: (event: FormEvent) => void
}

export function StaffPasswordCard({
  currentPassword,
  newPassword,
  confirmPassword,
  saving,
  onChangeCurrentPassword,
  onChangeNewPassword,
  onChangeConfirmPassword,
  onSubmit,
}: StaffPasswordCardProps) {
  const { t } = useTranslation('staff')

  return (
    <section className="rogym-card rogym-card--compact p-6 flex flex-col">
      <header className="mb-5 flex items-center gap-3">
        <Flex align="center" justify="center" className="h-12 w-12 rounded-xl bg-primary/10 text-primary">
          <KeyRound size={22} />
        </Flex>
        <h2 className="rogym-eyebrow">{t('profile.changePassword')}</h2>
      </header>
      <Form className="flex flex-col flex-1" noValidate onSubmit={onSubmit}>
        <Box className="space-y-4">
          <ProfilePasswordField
            label={t('profile.currentPassword')}
            value={currentPassword}
            onChange={onChangeCurrentPassword}
          />
          <ProfilePasswordField
            label={t('profile.newPassword')}
            value={newPassword}
            onChange={onChangeNewPassword}
          />
          <ProfilePasswordField
            label={t('profile.confirmPassword')}
            value={confirmPassword}
            onChange={onChangeConfirmPassword}
          />
        </Box>
        <Box className="mt-auto pt-4">
          <SubmitButton loading={saving}>
            <KeyRound size={16} /> {t('profile.updatePassword')}
          </SubmitButton>
        </Box>
      </Form>
    </section>
  )
}
