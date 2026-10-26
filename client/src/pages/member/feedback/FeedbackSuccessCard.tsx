import { useTranslation } from 'react-i18next'
import { CheckCircle2 } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'

interface FeedbackSuccessCardProps {
  onReset: () => void
}

export function FeedbackSuccessCard({ onReset }: Readonly<FeedbackSuccessCardProps>) {
  const { t } = useTranslation('member')
  return (
    <Card
      as="article"
      variant="compact"
      padding="md"
      className="flex flex-col items-center text-center"
    >
      <Box className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-status-success-subtle ring-8 ring-status-success-subtle">
        <CheckCircle2 size={40} className="text-status-success-fg" />
      </Box>
      <Heading as="h2" size="xl">
        {t('feedback.send.successTitle')}
      </Heading>
      <Text size="sm" tone="muted" className="mt-2 max-w-md">
        {t('feedback.send.successDesc')}
      </Text>
      <Flex
        as="footer"
        direction="column"
        justify="center"
        gap={3}
        className="mt-8 sm:flex-row w-full max-w-xs sm:max-w-none"
      >
        <ButtonLink variant="primary" to="/member/feedback" size="sm" className="w-full sm:w-auto">
          {t('feedback.send.buttonViewMy')}
        </ButtonLink>
        <Button variant="outline-white" size="sm" className="w-full sm:w-auto" onClick={onReset}>
          {t('feedback.send.buttonSendAnother')}
        </Button>
      </Flex>
    </Card>
  )
}
