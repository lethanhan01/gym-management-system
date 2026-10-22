import { useTranslation } from 'react-i18next'
import { LogOut, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/data-display'
import { Box } from '@/components/ui/layout'

export interface AccountManagementCardProps {
  onLogoutClick: () => void
}

export function AccountManagementCard({ onLogoutClick }: AccountManagementCardProps) {
  const { t } = useTranslation('member')

  return (
    <Card as="article" variant="compact" className="flex flex-col justify-between p-6">
      <Box as="header" className="mb-4 border-b border-border-default pb-4">
        <CardHeader
          icon={
            <Box className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-danger-subtle text-status-danger-fg">
              <UserRound size={20} />
            </Box>
          }
        >
          <CardTitle size="md">{t('profile.sectionAccount')}</CardTitle>
          <CardDescription>{t('profile.logoutDescription')}</CardDescription>
        </CardHeader>
      </Box>

      <CardContent className="p-0 pt-2">
        <Button
          variant="danger"
          type="button"
          className="w-full sm:w-auto"
          onClick={onLogoutClick}
          leftIcon={<LogOut size={16} />}
        >
          {t('profile.buttonLogout')}
        </Button>
      </CardContent>
    </Card>
  )
}
