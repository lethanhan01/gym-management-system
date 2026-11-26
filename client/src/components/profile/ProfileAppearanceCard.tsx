import { useTranslation } from 'react-i18next'
import { Palette } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/data-display'
import { Flex } from '@/components/ui/layout'
import { ThemeSegmentedControl } from '@/components/ui/navigation'

export function ProfileAppearanceCard({ className }: Readonly<{ className?: string }>) {
  const { t } = useTranslation('common')

  return (
    <Card as="article" variant="compact" className={className}>
      <header className="mb-4 border-b border-line-subtle pb-4">
        <CardHeader
          responsive={false}
          icon={
            <Flex
              align="center"
              justify="center"
              className="h-10 w-10 rounded-xl bg-action-primary-soft text-action-primary border border-action-primary-soft-border"
            >
              <Palette size={20} />
            </Flex>
          }
        >
          <CardTitle size="md">{t('theme.appearanceTitle')}</CardTitle>
          <CardDescription>{t('theme.appearanceDesc')}</CardDescription>
        </CardHeader>
      </header>
      <CardContent className="p-0 pt-1">
        <ThemeSegmentedControl fullWidth />
      </CardContent>
    </Card>
  )
}
