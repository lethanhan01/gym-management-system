import { useTranslation } from 'react-i18next'
import { Select } from '@/components/ui/forms'
import {
  getFeedbackStatusOptions,
  getFeedbackTypeOptions,
  getRatingFilterOptions,
} from './feedback.helpers'

interface FeedbackFiltersBarProps {
  status: string
  feedbackType: string
  rating: string
  onUpdateParam: (key: string, value: string) => void
}

export function FeedbackFiltersBar({
  status,
  feedbackType,
  rating,
  onUpdateParam,
}: Readonly<FeedbackFiltersBarProps>) {
  const { t } = useTranslation('staff')

  return (
    <section className="rogym-card rogym-card--compact flex flex-wrap gap-3 p-4">
      <Select
        id="staff-feedback-filter-status"
        value={status}
        onValueChange={(value) => onUpdateParam('status', value)}
        ariaLabel={t('feedback.filterByStatus')}
        options={getFeedbackStatusOptions(t)}
      />

      <Select
        id="staff-feedback-filter-type"
        value={feedbackType}
        onValueChange={(value) => onUpdateParam('type', value)}
        ariaLabel={t('feedback.filterByType')}
        options={getFeedbackTypeOptions(t)}
      />

      <Select
        id="staff-feedback-filter-rating"
        value={rating}
        onValueChange={(value) => onUpdateParam('rating', value)}
        ariaLabel={t('feedback.filterByRating')}
        options={getRatingFilterOptions(t)}
      />
    </section>
  )
}
