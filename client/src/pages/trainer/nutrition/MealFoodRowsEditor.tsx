import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Input, Select } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { NUTRITION_FOOD_UNIT_OPTIONS } from './nutrition-labels'

export interface FoodRowDraft {
  id: string
  foodName: string
  quantity: string
  unit: string
}

export interface MealFoodRowsEditorProps {
  rows: FoodRowDraft[]
  error?: string
  onChangeRow: (id: string, patch: Partial<Omit<FoodRowDraft, 'id'>>) => void
  onAddRow: () => void
  onRemoveRow: (id: string) => void
}

export function MealFoodRowsEditor({
  rows,
  error,
  onChangeRow,
  onAddRow,
  onRemoveRow,
}: Readonly<MealFoodRowsEditorProps>) {
  const { t } = useTranslation('trainer')
  const unitOptions = NUTRITION_FOOD_UNIT_OPTIONS.map((opt) => ({
    value: opt.value,
    label: t(opt.labelKey, opt.fallback),
  }))

  return (
    <Box className="space-y-2.5">
      <Flex align="center" justify="between" gap={2}>
        <p className="text-sm font-medium text-fg-primary">
          {t('nutrition.fields.foodItems', 'Danh sách thực phẩm & khối lượng')}{' '}
          <strong className="text-status-danger-fg">*</strong>
        </p>
        <Button type="button" variant="outline-green" size="sm" onClick={onAddRow}>
          <Plus size={14} aria-hidden="true" />
          {t('nutrition.actions.addFoodRow', 'Thêm dòng')}
        </Button>
      </Flex>

      <ul className="space-y-2">
        {rows.map((row, idx) => (
          <li
            key={row.id}
            className="rounded-xl border border-line-subtle bg-surface-sunken p-2.5"
          >
            <Grid cols={1} smCols={12} gap={2} className="items-center">
              <Flex align="center" gap={2} className="sm:col-span-6">
                <Box className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-action-accent-soft text-xs font-bold text-action-accent">
                  {idx + 1}
                </Box>
                <Input
                  aria-label={t('nutrition.fields.foodRowNameAria', 'Tên thực phẩm dòng {{n}}', {
                    n: idx + 1,
                  })}
                  value={row.foodName}
                  onChange={(e) => onChangeRow(row.id, { foodName: e.target.value })}
                  placeholder={t('nutrition.fields.foodNamePlaceholder', 'Ví dụ: Ức gà phi lê')}
                />
              </Flex>
              <Box className="sm:col-span-3">
                <Input
                  aria-label={t('nutrition.fields.foodRowQtyAria', 'Khối lượng dòng {{n}}', {
                    n: idx + 1,
                  })}
                  type="number"
                  min={0.01}
                  step="any"
                  value={row.quantity}
                  onChange={(e) => onChangeRow(row.id, { quantity: e.target.value })}
                  placeholder="150"
                />
              </Box>
              <Flex align="center" gap={2} className="sm:col-span-3">
                <Box className="flex-1">
                  <Select
                    aria-label={t('nutrition.fields.foodRowUnitAria', 'Đơn vị dòng {{n}}', {
                      n: idx + 1,
                    })}
                    value={row.unit}
                    onValueChange={(value) => onChangeRow(row.id, { unit: value })}
                    options={unitOptions}
                  />
                </Box>
                <Button
                  type="button"
                  variant="icon"
                  size="sm"
                  disabled={rows.length <= 1}
                  onClick={() => onRemoveRow(row.id)}
                  aria-label={t('nutrition.actions.removeFoodRow', 'Xóa dòng thực phẩm')}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </Button>
              </Flex>
            </Grid>
          </li>
        ))}
      </ul>

      {error ? <p className="text-xs text-status-danger-fg">{error}</p> : null}
    </Box>
  )
}
