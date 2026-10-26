import { useTranslation } from 'react-i18next'
import { Avatar } from '@/components/ui/data-display'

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
    <div className="flex items-center gap-2 text-xs text-fg-secondary pl-2 pt-1 animate-fade-in">
      <Avatar
        name={firstTyper.fullName}
        size="xs"
        className="shrink-0"
      />
      {/* rogym-convention-exempt: NO_REDUNDANT_BORDER_PADDING [Typing indicator pill styling] */}
      <div className="flex items-center gap-1.5 rounded-2xl bg-surface-card border border-white/5 py-2 px-3">
        <span className="font-medium text-white/80">{firstTyper.fullName}</span>
        <span className="text-fg-subtle">{t('someoneTyping', 'đang nhập...')}</span>
        <span className="flex gap-1 items-center ml-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--rogym-teal)] animate-bounce [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--rogym-teal)] animate-bounce [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--rogym-teal)] animate-bounce" />
        </span>
      </div>
    </div>
  )
}
