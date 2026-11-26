import { useTranslation } from 'react-i18next'
import { Avatar } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export interface ChatTypingIndicatorProps {
  activeTypers: Array<{ fullName: string; timestamp: number }>
}

export function ChatTypingIndicator({
  activeTypers,
}: Readonly<ChatTypingIndicatorProps>) {
  const { t } = useTranslation('chat')
  if (activeTypers.length === 0) return null

  const firstTyper = activeTypers[0]

  return (
    <Flex align="center" gap={2} className="text-xs text-fg-secondary pl-2 pt-1 animate-fade-in">
      <Avatar
        name={firstTyper.fullName}
        size="xs"
        className="shrink-0"
      />
      <Flex align="center" className="gap-1.5 rounded-2xl bg-surface-card border border-white/5 py-2 px-3">
        <strong className="font-medium text-white/80">{firstTyper.fullName}</strong>
        <Text className="text-xs text-fg-subtle">{t('someoneTyping', 'đang nhập...')}</Text>
        <Flex inline align="center" gap={1} className="ml-1" aria-hidden="true">
          <Box className="h-1.5 w-1.5 rounded-full bg-[var(--rogym-teal)] animate-bounce [animation-delay:-0.3s]" />
          <Box className="h-1.5 w-1.5 rounded-full bg-[var(--rogym-teal)] animate-bounce [animation-delay:-0.15s]" />
          <Box className="h-1.5 w-1.5 rounded-full bg-[var(--rogym-teal)] animate-bounce" />
        </Flex>
      </Flex>
    </Flex>
  )
}
