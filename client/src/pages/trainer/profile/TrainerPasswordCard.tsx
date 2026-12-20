import { type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyRound } from 'lucide-react'
import { SubmitButton } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Form } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { ProfilePasswordField } from '@/components/profile/ProfilePasswordField'

export interface TrainerPasswordCardProps {
  currentPassword: string
  setCurrentPassword: (v: string) => void
  newPassword: string
  setNewPassword: (v: string) => void
  confirmPassword: string
  setConfirmPassword: (v: string) => void
  savingPassword: boolean
  changePassword: (e: FormEvent) => void
}

export function TrainerPasswordCard({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  savingPassword,
  changePassword,
}: Readonly<TrainerPasswordCardProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Card as="article" className="p-6 rogym-card flex flex-col justify-between">
      <header className="mb-5 flex items-center gap-3 border-b border-line-subtle pb-3">
        <Flex
          align="center"
          justify="center"
          className="h-10 w-10 rounded-xl bg-action-primary/10 text-action-accent"
        >
          <KeyRound size={20} />
        </Flex>
        <h3 className="font-semibold text-fg-primary text-sm">
          {t('profile.changePassword.title')}
        </h3>
      </header>

      <Form noValidate className="flex flex-col flex-1" onSubmit={changePassword}>
        <Box className="space-y-4">
          <ProfilePasswordField
            label={t('profile.changePassword.currentPassword')}
            value={currentPassword}
            onChange={setCurrentPassword}
          />
          <ProfilePasswordField
            label={t('profile.changePassword.newPassword')}
            value={newPassword}
            onChange={setNewPassword}
          />
          <ProfilePasswordField
            label={t('profile.changePassword.confirmPassword')}
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
        </Box>
        <Box className="mt-6 pt-2">
          <SubmitButton loading={savingPassword}>
            <KeyRound size={16} /> {t('profile.changePassword.submit')}
          </SubmitButton>
        </Box>
      </Form>
    </Card>
  )
}
