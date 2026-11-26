import { Skeleton } from '@/components/ui/feedback'
import { Box, Flex } from '@/components/ui/layout'

export function ChatWindowSkeleton() {
  return (
    <Box className="space-y-4 py-6">
      <Flex align="start" gap={3}>
        <Skeleton className="h-9 w-9 rounded-full shrink-0" />
        <Box className="space-y-2 max-w-[60%]">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-14 w-64 rounded-2xl" />
        </Box>
      </Flex>
      <Flex align="start" justify="end" gap={3}>
        <Flex direction="column" align="end" className="space-y-2 max-w-[60%]">
          <Skeleton className="h-12 w-48 rounded-2xl" />
        </Flex>
      </Flex>
      <Flex align="start" gap={3}>
        <Skeleton className="h-9 w-9 rounded-full shrink-0" />
        <Box className="space-y-2 max-w-[60%]">
          <Skeleton className="h-20 w-72 rounded-2xl" />
        </Box>
      </Flex>
    </Box>
  )
}
