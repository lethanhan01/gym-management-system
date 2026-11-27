import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/data-display'
import { Alert } from '@/components/ui/feedback'
import { Box, Flex } from '@/components/ui/layout'
import { LineIcon, Text } from '@/components/ui/typography'

export interface LineAccountCardProps {
  lineLinked: boolean
  lineLinking: boolean
  lineError: string | null
  onLink: () => void
  onUnlink: () => void
}

export function LineAccountCard({
  lineLinked,
  lineLinking,
  lineError,
  onLink,
  onUnlink,
}: Readonly<LineAccountCardProps>) {
  const { t } = useTranslation('member')

  return (
    <Card as="article" variant="compact" className="p-6">
      <Box as="header" className="mb-4 border-b border-line-default pb-4">
        <CardHeader
          icon={
            <Box className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-action-primary/15 text-action-primary">
              <LineIcon className="h-5 w-5 fill-current" />
            </Box>
          }
          actions={
            lineLinked ? (
              <Badge tone="success" size="sm" className="hidden sm:inline-flex">
                {t('profile.lineLinkedBadge')}
              </Badge>
            ) : undefined
          }
        >
          <CardTitle size="md">{t('profile.sectionLine')}</CardTitle>
          <CardDescription>
            {lineLinked ? t('profile.lineLinkedDesc') : t('profile.lineNotLinked')}
          </CardDescription>
        </CardHeader>
      </Box>

      <CardContent className="p-0">
        {lineError && <Alert tone="danger" description={lineError} className="mb-4" />}

        <Flex
          direction="column"
          gap={4}
          className="sm:flex-row sm:items-center sm:justify-between"
        >
          <Box className="text-sm text-fg-secondary">
            {lineLinked ? (
              <Text as="span" className="flex items-center gap-1.5 font-medium text-action-primary">
                <Text as="span" className="h-2 w-2 rounded-full bg-action-primary" />
                {t('profile.lineLinkedBadge')}
              </Text>
            ) : (
              <Text as="span" tone="muted">{t('profile.lineNotLinked')}</Text>
            )}
          </Box>

          {lineLinked ? (
            <Button
              variant="outline-white"
              size="compact"
              type="button"
              loading={lineLinking}
              loadingText={t('profile.processing')}
              onClick={onUnlink}
            >
              {t('profile.buttonUnlinkLine')}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="compact"
              type="button"
              loading={lineLinking}
              loadingText={t('profile.processing')}
              onClick={onLink}
              leftIcon={<LineIcon className="h-4 w-4 fill-current" />}
            >
              {t('profile.buttonLinkLine')}
            </Button>
          )}
        </Flex>
      </CardContent>
    </Card>
  )
}
