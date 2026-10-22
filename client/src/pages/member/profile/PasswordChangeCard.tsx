import { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/data-display'
import { Form } from '@/components/ui/forms'
import { Box } from '@/components/ui/layout'
import { ProfilePasswordField } from '@/components/profile/ProfilePasswordField'

export interface PasswordChangeCardProps {
  currentPassword: string
  setCurrentPassword: (val: string) => void
  newPassword: string
  setNewPassword: (val: string) => void
  confirmPassword: string
  setConfirmPassword: (val: string) => void
  saving: boolean
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
}

export function PasswordChangeCard({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  saving,
  onSubmit,
}: Readonly<PasswordChangeCardProps>) {
  const { t } = useTranslation('member')

  return (
    <Card as="article" variant="compact" className="flex flex-col justify-between p-6">
      <Box>
        <Box as="header" className="mb-5 border-b border-border-default pb-4">
          <CardHeader icon={<KeyRound size={20} />}>
            <CardTitle size="md">{t('profile.sectionPassword')}</CardTitle>
            <CardDescription>{t('profile.fieldNewPassword')}</CardDescription>
          </CardHeader>
        </Box>

        <CardContent className="p-0">
          <Form
            id="password-form"
            noValidate
            aria-label={t('profile.changePasswordTitle', 'Đổi mật khẩu')}
            className="space-y-4"
            onSubmit={onSubmit}
          >
            <ProfilePasswordField
              label={t('profile.fieldCurrentPassword')}
              value={currentPassword}
              onChange={setCurrentPassword}
            />
            <ProfilePasswordField
              label={t('profile.fieldNewPassword')}
              value={newPassword}
              onChange={setNewPassword}
            />
            <ProfilePasswordField
              label={t('profile.fieldConfirmPassword')}
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
          </Form>
        </CardContent>
      </Box>

      <CardFooter className="mt-6 border-t border-border-default p-0 pt-4">
        <Button
          form="password-form"
          type="submit"
          variant="primary"
          loading={saving}
          leftIcon={<KeyRound size={16} />}
          className="w-full"
        >
          {t('profile.buttonUpdatePassword')}
        </Button>
      </CardFooter>
    </Card>
  )
}
