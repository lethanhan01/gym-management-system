import { Award, Clock, Eye, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar, Badge, Card } from '@/components/ui/data-display'
import { localizeSpecialty } from '@/pages/member/feedback/feedback-i18n'

export interface TrainerPreviewCardProps {
  avatarSrc: string | null
  liveFullName: string
  isEditing: boolean
  liveExperience: number | ''
  liveSpecialty: string
  ratingAverage: number | null
  totalReviews: number
  liveBio: string
}

export function TrainerPreviewCard({
  avatarSrc,
  liveFullName,
  isEditing,
  liveExperience,
  liveSpecialty,
  ratingAverage,
  totalReviews,
  liveBio,
}: Readonly<TrainerPreviewCardProps>) {
  const { t } = useTranslation('trainer')

  return (
    <Card as="article" className="p-6 rogym-card flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 border-b border-line-subtle pb-3">
        <div className="flex items-center gap-2">
          <Eye size={18} className="text-action-accent" />
          <h3 className="font-semibold text-fg-primary text-sm">
            {t('profile.preview.title')}
          </h3>
        </div>
        <Badge tone="success" size="xs">
          {t('profile.preview.badge')}
        </Badge>
      </div>

      <p className="text-xs text-fg-muted">
        {t('profile.preview.description')}
      </p>

      {/* Preview Card Body (phỏng theo thẻ chọn PT của học viên) */}
      <div className="p-5 rounded-2xl bg-surface-sunken border border-line-subtle shadow-lg flex flex-col items-center text-center gap-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-action-accent/5 rounded-full blur-2xl pointer-events-none" />

        <Avatar
          src={avatarSrc}
          name={liveFullName}
          size="lg"
          shape="circle"
          tone="accent"
          className="shadow-md ring-2 ring-action-accent/40"
        />

        <div className="space-y-1 w-full">
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-fg-primary tracking-wide">
              {liveFullName || '--'}
            </h4>
            {isEditing && (
              <span className="inline-flex items-center text-[10px] text-status-warning-fg font-mono bg-status-warning-bg px-1.5 py-0.5 rounded-sm border border-status-warning-border">
                Live Preview
              </span>
            )}
          </div>

          {liveExperience !== '' && Number(liveExperience) > 0 ? (
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-fg-secondary flex items-center gap-0.5">
                <Clock size={11} />
                {liveExperience} {t('profile.professionalInfo.years')}
              </span>
            </div>
          ) : null}

          {liveSpecialty && (
            <p className="text-xs text-action-accent font-medium flex items-center justify-center gap-1 pt-0.5">
              <Award size={12} />
              <span>{localizeSpecialty(liveSpecialty)}</span>
            </p>
          )}
        </div>

        {/* Rating & Review summary block */}
        <div className="w-full pt-1 flex flex-col items-center gap-1.5">
          {ratingAverage != null && ratingAverage > 0 ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-warning-bg border border-status-warning-border text-status-warning-fg text-xs font-semibold">
              <Star size={13} className="fill-status-warning-fg text-status-warning-fg" />
              <span>{ratingAverage.toFixed(1)}</span>
              <span className="text-fg-muted text-[11px] font-normal">
                ({t('profile.preview.reviewsCount', { count: totalReviews })})
              </span>
            </div>
          ) : (
            <Badge tone="neutral" size="xs">
              {t('profile.preview.newBadge')}
            </Badge>
          )}
        </div>

        {/* Bio snippet on card */}
        {liveBio ? (
          <p className="text-xs text-fg-secondary italic line-clamp-3 bg-surface-card p-2.5 rounded-lg border border-line-subtle w-full text-center mt-1">
            &ldquo;{liveBio}&rdquo;
          </p>
        ) : (
          <p className="text-[11px] text-fg-muted italic mt-1">
            {t('profile.professionalInfo.noBio')}
          </p>
        )}
      </div>
    </Card>
  )
}
