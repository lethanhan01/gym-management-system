import { lazy, Suspense } from 'react'
import { Loader2, Smile } from 'lucide-react'
import type { EmojiClickData } from 'emoji-picker-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/actions'
import { Popover, PopoverContent, PopoverTrigger, Tooltip } from '@/components/ui/overlay'
import { cn } from '@/utils/cn'

const LazyEmojiPicker = lazy(() =>
  import('./LazyEmojiPicker').then((mod) => ({ default: mod.LazyEmojiPicker }))
)

export interface ChatEmojiButtonProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onEmojiSelect: (data: EmojiClickData) => void
  disabled: boolean
}

export function ChatEmojiButton({
  isOpen,
  onOpenChange,
  onEmojiSelect,
  disabled,
}: Readonly<ChatEmojiButtonProps>) {
  const { t } = useTranslation('chat')

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <Tooltip content={t('emojiPicker', 'Biểu tượng cảm xúc')}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="icon"
            size="compact"
            disabled={disabled}
            aria-label={t('emojiPicker', 'Biểu tượng cảm xúc')}
            className={cn(
              'flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-all active:scale-95 shrink-0 disabled:opacity-40 disabled:pointer-events-none p-0 border-0',
              isOpen
                ? 'text-action-accent bg-surface-card-hover'
                : 'text-fg-secondary hover:text-fg-primary hover:bg-surface-card-hover'
            )}
          >
            <Smile size={20} aria-hidden="true" />
          </Button>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={10}
        className="p-0 border-0 bg-transparent shadow-2xl z-50 max-w-[calc(100vw-32px)]"
      >
        {isOpen && (
          <Suspense
            fallback={
              <output
                aria-label={t('loadingEmojiPicker', 'Đang tải biểu tượng cảm xúc')}
                className="flex h-84 w-72 sm:w-80 items-center justify-center rounded-2xl bg-surface-card border border-line-subtle text-fg-primary shadow-2xl"
              >
                <Loader2 className="h-6 w-6 animate-spin text-action-accent" aria-hidden="true" />
              </output>
            }
          >
            <LazyEmojiPicker onEmojiClick={onEmojiSelect} />
          </Suspense>
        )}
      </PopoverContent>
    </Popover>
  )
}
