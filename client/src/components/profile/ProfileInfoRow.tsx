import type { ReactNode } from 'react'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

export function ProfileInfoRow({
  label,
  value,
  isPlaceholder,
}: Readonly<{
  label: string
  value: ReactNode
  isPlaceholder?: boolean
}>) {
  const isString = typeof value === 'string'
  const isMuted =
    isPlaceholder ||
    (isString &&
      (value === '--' ||
        value === '—' ||
        value === '未登録' ||
        value === 'Chưa cập nhật' ||
        value === 'Chưa phân công' ||
        value === 'Not updated' ||
        value === 'Not assigned'))

  return (
    <Flex
      align="center"
      justify="between"
      gap={4}
      className="border-b border-line-divider py-3 text-sm"
    >
      <Text as="span" size="sm" className="shrink-0 min-w-24 sm:min-w-32 text-fg-subtle">
        {label}
      </Text>
      <Box
        className={`min-w-0 flex-1 text-right font-medium break-words ${isMuted ? 'text-fg-disabled italic' : 'text-fg-primary'}`}
      >
        {value}
      </Box>
    </Flex>
  )
}

