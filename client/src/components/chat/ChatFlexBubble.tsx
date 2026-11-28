import { ExternalLink, ChevronRight } from 'lucide-react'
import type { ChatFlexMessage } from '@/types/chat'
import { ButtonAnchor, ButtonLink } from '@/components/ui/actions'
import { Badge, Image } from '@/components/ui/data-display'
import { Box, Flex, Separator } from '@/components/ui/layout'
import { extractFlexViewModel, resolveFlexActionUrl } from './chat-flex-utils'

export interface ChatFlexBubbleProps {
  flex: ChatFlexMessage
  viewerRole?: string
  fallbackText?: string
}

export function ChatFlexBubble({
  flex,
  viewerRole,
  fallbackText,
}: Readonly<ChatFlexBubbleProps>) {
  const vm = extractFlexViewModel(flex)

  if (!vm) {
    return (
      <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
        {fallbackText || flex.altText}
      </p>
    )
  }

  return (
    <article className="w-full min-w-60 max-w-sm overflow-hidden rounded-xl border border-line-subtle bg-surface-card text-fg-primary">
      <header className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-surface-sunken">
        <strong className="text-xs font-bold tracking-wider text-action-accent">
          {vm.brand}
        </strong>
        {vm.badgeLabel ? (
          <Badge tone={vm.badgeTone} size="xs" truncate>
            {vm.badgeLabel}
          </Badge>
        ) : null}
      </header>

      {vm.heroImageUrl ? (
        <Box className="w-full overflow-hidden border-y border-line-subtle">
          <Image
            src={vm.heroImageUrl}
            alt={vm.title}
            fit="cover"
            className="h-32 w-full"
            containerClassName="w-full"
          />
        </Box>
      ) : null}

      <section className="space-y-2.5 px-3.5 py-3">
        <h3 className="text-sm font-bold leading-snug text-fg-primary break-words">
          {vm.title}
        </h3>

        {vm.rows.length > 0 ? (
          <>
            <Separator />
            <dl className="space-y-1.5 text-xs">
              {vm.rows.map((row, idx) => (
                <Flex key={`${row.label}-${idx}`} align="start" gap={2}>
                  <dt className="w-24 shrink-0 text-fg-secondary break-words">
                    {row.label}
                  </dt>
                  <dd className="min-w-0 flex-1 font-semibold text-fg-primary whitespace-pre-wrap break-words">
                    {row.value}
                  </dd>
                </Flex>
              ))}
            </dl>
          </>
        ) : null}
      </section>

      {vm.buttons.length > 0 ? (
        <footer className="flex flex-col gap-2 border-t border-line-subtle px-3.5 py-2.5 bg-surface-sunken/50">
          {vm.buttons.map((btn, idx) => {
            const action = resolveFlexActionUrl(btn.uri, viewerRole)
            if (!action) return null

            const variant = btn.style === 'primary' ? 'primary' : 'outline-white'

            if (action.kind === 'internal') {
              return (
                <ButtonLink
                  key={`${btn.label}-${idx}`}
                  to={action.to}
                  variant={variant}
                  size="sm"
                  className="min-h-11 sm:min-h-9 w-full justify-center"
                >
                  {btn.label}
                  <ChevronRight size={14} aria-hidden="true" />
                </ButtonLink>
              )
            }

            return (
              <ButtonAnchor
                key={`${btn.label}-${idx}`}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                variant={variant}
                size="sm"
                className="min-h-11 sm:min-h-9 w-full justify-center"
              >
                {btn.label}
                <ExternalLink size={14} aria-hidden="true" />
              </ButtonAnchor>
            )
          })}
        </footer>
      ) : null}
    </article>
  )
}
