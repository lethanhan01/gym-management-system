import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import { useCopyNutritionDay } from '@/hooks/queries/useNutritionQueries'
import type { NutritionMealsSummary } from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Checkbox, Form } from '@/components/ui/forms'
import { Box, Flex } from '@/components/ui/layout'
import { Modal } from '@/components/ui/overlay'
import { WEEKDAY_OPTIONS } from './nutrition-labels'

export interface CopyNutritionDayModalProps {
  open: boolean
  planId: string
  sourceDay: number | null
  mealsSummary: NutritionMealsSummary
  onClose: () => void
}

interface CopyNutritionDayFormProps {
  readonly planId: string
  readonly sourceDay: number
  readonly sourceDayLabel: string
  readonly mealsSummary: NutritionMealsSummary
  readonly onClose: () => void
}

function CopyNutritionDayForm({
  planId,
  sourceDay,
  sourceDayLabel,
  mealsSummary,
  onClose,
}: CopyNutritionDayFormProps) {
  const { t } = useTranslation('trainer')
  const copyMutation = useCopyNutritionDay(planId)
  const [selectedDays, setSelectedDays] = useState<number[]>([])
  const [error, setError] = useState<string | undefined>()

  const targetOptions = useMemo(
    () => WEEKDAY_OPTIONS.filter((item) => item.value !== sourceDay),
    [sourceDay]
  )

  const overwriteDayLabels = useMemo(() => {
    return selectedDays
      .filter((day) => (mealsSummary.byDay[String(day)]?.mealCount ?? 0) > 0)
      .map((day) => {
        const meta = WEEKDAY_OPTIONS.find((opt) => opt.value === day)
        return meta ? t(meta.fullKey, meta.fullFallback) : String(day)
      })
  }, [selectedDays, mealsSummary.byDay, t])

  function toggleDay(day: number, checked: boolean) {
    setError(undefined)
    setSelectedDays((prev) =>
      checked ? Array.from(new Set([...prev, day])) : prev.filter((item) => item !== day)
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (selectedDays.length === 0) {
      setError(t('nutrition.copyDayModal.selectRequired', 'Vui lòng chọn ít nhất 1 ngày đích'))
      return
    }

    try {
      await copyMutation.mutateAsync({
        dayOfWeek: sourceDay,
        dto: { targetDays: selectedDays },
      })
      toast.success(
        t('nutrition.toast.dayCopied', 'Đã sao chép thực đơn từ {{day}} sang {{count}} ngày', {
          day: sourceDayLabel,
          count: selectedDays.length,
        })
      )
      onClose()
    } catch (err) {
      toast.error(
        getApiError(err, t('nutrition.errors.copyDayFailed', 'Không thể sao chép thực đơn ngày'))
      )
    }
  }

  return (
    <Form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Box className="space-y-2.5">
        {targetOptions.map((day) => {
          const count = mealsSummary.byDay[String(day.value)]?.mealCount ?? 0
          const checked = selectedDays.includes(day.value)
          const desc =
            count > 0
              ? t('nutrition.copyDayModal.hasMeals', 'Đang có {{count}} bữa (sẽ bị ghi đè)', {
                  count,
                })
              : t('nutrition.copyDayModal.emptyDay', 'Chưa có bữa ăn nào')
          return (
            <Checkbox
              key={day.value}
              checked={checked}
              onCheckedChange={(next) => toggleDay(day.value, Boolean(next))}
              label={t(day.fullKey, day.fullFallback)}
              description={desc}
            />
          )
        })}
      </Box>

      {overwriteDayLabels.length > 0 ? (
        <aside className="flex items-start gap-2.5 rounded-xl border border-status-warning-border bg-status-warning-bg p-3 text-xs text-status-warning-fg">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            {t(
              'nutrition.copyDayModal.overwriteWarning',
              'Các ngày sau đã có dữ liệu và sẽ bị ghi đè toàn bộ bữa ăn: {{days}}.',
              { days: overwriteDayLabels.join(', ') }
            )}
          </p>
        </aside>
      ) : null}

      {error ? <p className="text-xs text-status-danger-fg">{error}</p> : null}

      <Flex justify="end" gap={2} className="border-t border-line-subtle pt-3">
        <Button type="button" variant="outline-white" onClick={onClose}>
          {t('nutrition.actions.cancel', 'Hủy')}
        </Button>
        <SubmitButton loading={copyMutation.isPending} disabled={selectedDays.length === 0}>
          {t('nutrition.copyDayModal.submit', 'Sao chép thực đơn')}
        </SubmitButton>
      </Flex>
    </Form>
  )
}

export function CopyNutritionDayModal({
  open,
  planId,
  sourceDay,
  mealsSummary,
  onClose,
}: Readonly<CopyNutritionDayModalProps>) {
  const { t } = useTranslation('trainer')
  const sourceDayMeta = WEEKDAY_OPTIONS.find((item) => item.value === sourceDay)
  const sourceDayLabel = sourceDayMeta
    ? t(sourceDayMeta.fullKey, sourceDayMeta.fullFallback)
    : ''

  return (
    <Modal
      open={open && sourceDay != null}
      onClose={onClose}
      size="md"
      title={t('nutrition.copyDayModal.title', 'Sao chép thực đơn {{day}}', {
        day: sourceDayLabel,
      })}
      description={t(
        'nutrition.copyDayModal.description',
        'Chọn các ngày đích muốn áp dụng cùng thực đơn (gồm toàn bộ bữa ăn và danh sách thực phẩm).'
      )}
    >
      {open && sourceDay != null ? (
        <CopyNutritionDayForm
          key={`${planId}-${sourceDay}`}
          planId={planId}
          sourceDay={sourceDay}
          sourceDayLabel={sourceDayLabel}
          mealsSummary={mealsSummary}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  )
}
