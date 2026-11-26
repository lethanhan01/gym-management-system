import { Building2, EyeOff, MessageSquare, Star, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '@/utils/date'
import type { Feedback } from '@/types/feedback'
import { Badge, Card, StatusBadge } from '@/components/ui/data-display'
import { feedbackTypeLabel, severityLabel, severityTone } from './feedback.helpers'

interface FeedbackListCardProps {
  feedback: Feedback
  onSelect: (fb: Feedback) => void
}

export function FeedbackListCard({ feedback: fb, onSelect }: Readonly<FeedbackListCardProps>) {
  const { t } = useTranslation('staff')
  const score = fb.rating ?? 5

  return (
    <Card
      variant="interactive"
      className="w-full p-5 text-left transition-all"
      onClick={() => onSelect(fb)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquare size={17} />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-warning-bg border border-status-warning-border text-status-warning-fg font-bold text-xs">
                <Star size={12} className="fill-status-warning-solid text-status-warning-fg" />
                <span>{score}/5</span>
              </div>

              {fb.isAnonymous && (
                <span className="flex items-center gap-1 text-[11px] text-fg-muted font-medium px-2 py-0.5 rounded-sm bg-surface-sunken">
                  <EyeOff size={11} />
                  {t('feedback.anonymous')}
                </span>
              )}

              <span className="text-xs text-fg-muted font-medium">
                {fb.member?.fullName || t('feedback.memberFallback')}
              </span>
            </div>

            <p className="line-clamp-2 text-sm font-medium text-fg-primary">{fb.content}</p>

            {fb.tags && fb.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {fb.tags.map((tag) => (
                  <span key={tag} className="text-[11px] px-2 py-0.5 rounded-sm bg-surface-sunken text-fg-secondary">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-fg-dim">
              <span>{feedbackTypeLabel(fb.feedbackType, t)}</span>
              <span>·</span>
              <span>{formatDate(fb.createdAt)}</span>

              {fb.subjectStaffName && (
                <>
                  <span>·</span>
                  <span className="text-status-success-fg font-medium flex items-center gap-1">
                    <User size={12} />
                    {t('feedback.trainerPrefix', { name: fb.subjectStaffName })}
                  </span>
                </>
              )}

              {fb.subjectRoomName && (
                <>
                  <span>·</span>
                  <span className="text-fg-secondary flex items-center gap-1">
                    <Building2 size={12} />
                    {fb.subjectRoomName}
                  </span>
                </>
              )}

              {fb.imageUrls && fb.imageUrls.length > 0 && (
                <>
                  <span>·</span>
                  <span className="text-status-info-fg font-medium">
                    📷 {t('feedback.imageCount', { count: fb.imageUrls.length })}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <StatusBadge status={fb.status} />
          <Badge tone={severityTone(fb.severity)} size="xs">
            {severityLabel(fb.severity, t)}
          </Badge>
        </div>
      </div>

      {fb.response && (
        <div className="mt-3 rounded-lg bg-surface-sunken px-3 py-2 text-xs text-fg-secondary line-clamp-2">
          {t('feedback.responseLabel', { text: fb.response })}
        </div>
      )}
    </Card>
  )
}
