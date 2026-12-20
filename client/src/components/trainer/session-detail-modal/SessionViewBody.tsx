import { useTranslation } from 'react-i18next'
import { CalendarClock, MapPin, UserRound } from 'lucide-react'
import { formatDateTime } from '@/utils/date'
import {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
} from '@/components/ui/data-display'
import { Box } from '@/components/ui/layout'
import type { SessionViewBodyProps } from './session-detail.types'

export function SessionViewBody({ session, error }: Readonly<SessionViewBodyProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Box className="space-y-4">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-fg"
        >
          {error}
        </p>
      )}

      <DescriptionList layout="vertical" className="divide-y divide-line-subtle">
        <DescriptionItem className="flex items-start gap-3 py-3 first:pt-0">
          <UserRound size={16} className="mt-0.5 shrink-0 text-action-accent" aria-hidden="true" />
          <Box className="min-w-0 flex-1">
            <DescriptionTerm>{t('sessionModal.labelStudent')}</DescriptionTerm>
            <DescriptionDetails>{session.memberName}</DescriptionDetails>
          </Box>
        </DescriptionItem>

        <DescriptionItem className="flex items-start gap-3 py-3">
          <CalendarClock size={16} className="mt-0.5 shrink-0 text-action-accent" aria-hidden="true" />
          <Box className="min-w-0 flex-1">
            <DescriptionTerm>{t('sessionModal.labelStart')}</DescriptionTerm>
            <DescriptionDetails>{formatDateTime(session.startTime)}</DescriptionDetails>
          </Box>
        </DescriptionItem>

        <DescriptionItem className="flex items-start gap-3 py-3">
          <CalendarClock size={16} className="mt-0.5 shrink-0 text-action-accent" aria-hidden="true" />
          <Box className="min-w-0 flex-1">
            <DescriptionTerm>{t('sessionModal.labelEnd')}</DescriptionTerm>
            <DescriptionDetails>{formatDateTime(session.endTime)}</DescriptionDetails>
          </Box>
        </DescriptionItem>

        <DescriptionItem className="flex items-start gap-3 py-3 last:pb-0">
          <MapPin size={16} className="mt-0.5 shrink-0 text-action-accent" aria-hidden="true" />
          <Box className="min-w-0 flex-1">
            <DescriptionTerm>{t('sessionModal.labelRoom')}</DescriptionTerm>
            <DescriptionDetails>{session.roomName ?? t('sessionModal.noRoom')}</DescriptionDetails>
          </Box>
        </DescriptionItem>
      </DescriptionList>
    </Box>
  )
}
