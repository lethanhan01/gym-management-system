import { lazy, Suspense } from 'react'
import type { EmojiClickData, Theme } from 'emoji-picker-react'
import { Loader2 } from 'lucide-react'
import { Box } from '@/components/ui/layout'
import { useResolvedTheme } from '@/stores/themeStore'

// Dynamic import bên trong sub-component để giải phóng ChatInput khỏi runtime bundle của emoji-picker-react
const EmojiPicker = lazy(() => import('emoji-picker-react'))

export interface LazyEmojiPickerProps {
  onEmojiClick: (data: EmojiClickData) => void
}

/**
 * LazyEmojiPicker: Tải động emoji-picker-react khi người dùng mở popover.
 * Chiều cao cố định 340px với Skeleton fallback giúp triệt tiêu hoàn toàn Layout Shift (CLS = 0).
 */
export function LazyEmojiPicker({ onEmojiClick }: Readonly<LazyEmojiPickerProps>) {
  const resolvedTheme = useResolvedTheme()

  return (
    <Suspense
      fallback={
        <output
          aria-label="Loading emoji picker"
          className="flex h-84 w-72 sm:w-80 items-center justify-center rounded-2xl bg-surface-card border border-line-subtle text-fg-primary shadow-2xl"
        >
          <Loader2 className="h-6 w-6 animate-spin text-action-accent" />
        </output>
      }
    >
      <Box className="w-72 max-w-80">
        <EmojiPicker
          theme={resolvedTheme as unknown as Theme}
          onEmojiClick={onEmojiClick}
          lazyLoadEmojis
          previewConfig={{ showPreview: false }}
          height={340}
          width="100%"
        />
      </Box>
    </Suspense>
  )
}

export default LazyEmojiPicker
