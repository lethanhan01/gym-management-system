import { useTranslation } from 'react-i18next'
import { UtensilsCrossed } from 'lucide-react'
import { Badge } from '@/components/ui/data-display'
import { Select } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'

interface LatestMemberProgress {
  readonly weight?: number | string | null
  readonly height?: number | string | null
  readonly bmi?: number | string | null
  readonly goal?: string | null
}

interface NutritionConsultSnapshotProps {
  readonly locale: 'vi' | 'ja'
  readonly onChangeLocale: (locale: 'vi' | 'ja') => void
  readonly latestProgress?: LatestMemberProgress
  readonly currentPlanName?: string
}

export function NutritionConsultSnapshot({
  locale,
  onChangeLocale,
  latestProgress,
  currentPlanName,
}: NutritionConsultSnapshotProps) {
  const { t } = useTranslation('chat')

  return (
    <section className="rounded-xl border border-line-subtle bg-surface-sunken p-3 text-xs space-y-1.5">
      <Flex align="center" justify="between" wrap="wrap" gap={2}>
        <strong className="text-fg-primary flex items-center gap-1.5">
          <UtensilsCrossed size={14} aria-hidden="true" />
          {t('nutritionConsult.snapshotTitle', 'Chỉ số học viên mới nhất')}
        </strong>
        <Select
          aria-label={t('nutritionConsult.localeLabel', 'Ngôn ngữ thẻ')}
          value={locale}
          onValueChange={(v) => onChangeLocale(v === 'ja' ? 'ja' : 'vi')}
          size="sm"
          options={[
            { value: 'vi', label: 'Tiếng Việt (VI)' },
            { value: 'ja', label: '日本語 (JA)' },
          ]}
        />
      </Flex>
      {latestProgress ? (
        <Flex wrap="wrap" gap={2}>
          {latestProgress.weight ? (
            <Badge tone="neutral" size="xs">
              {t('nutritionConsult.weight', 'Cân nặng')}: {latestProgress.weight} kg
            </Badge>
          ) : null}
          {latestProgress.height ? (
            <Badge tone="neutral" size="xs">
              {t('nutritionConsult.height', 'Chiều cao')}: {latestProgress.height} cm
            </Badge>
          ) : null}
          {latestProgress.bmi ? (
            <Badge tone="info" size="xs">
              BMI: {latestProgress.bmi}
            </Badge>
          ) : null}
          {latestProgress.goal ? (
            <Badge tone="success" size="xs">
              {t('nutritionConsult.goal', 'Mục tiêu')}: {latestProgress.goal}
            </Badge>
          ) : null}
        </Flex>
      ) : (
        <p className="text-fg-secondary">
          {t('nutritionConsult.noProgress', 'Chưa có dữ liệu cân nặng / BMI gần đây.')}
        </p>
      )}
      <p className="text-fg-secondary">
        {t('nutritionConsult.currentPlan', 'Giáo án dinh dưỡng hiện tại')}:{' '}
        <strong className="text-fg-primary">
          {currentPlanName ?? t('nutritionConsult.noPlan', 'Chưa gán')}
        </strong>
      </p>
    </section>
  )
}
