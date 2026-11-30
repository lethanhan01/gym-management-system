import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import type { NutritionMealItemInput, NutritionPlanMealItem } from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Form, Input, Select } from '@/components/ui/forms'
import { Box, Flex, Grid } from '@/components/ui/layout'
import { formatFoodQuantity, NUTRITION_FOOD_UNIT_OPTIONS } from './nutrition-labels'

function useUnitOptions() {
  const { t } = useTranslation('trainer')
  return NUTRITION_FOOD_UNIT_OPTIONS.map((opt) => ({
    value: opt.value,
    label: t(opt.labelKey, opt.fallback),
  }))
}

export interface NutritionMealItemRowProps {
  index: number
  item: NutritionPlanMealItem
  isReadOnly: boolean
  isPending: boolean
  onSave: (itemId: string, dto: Partial<NutritionMealItemInput>) => Promise<void>
  onDelete: (itemId: string) => Promise<void>
}

export function NutritionMealItemRow({
  index,
  item,
  isReadOnly,
  isPending,
  onSave,
  onDelete,
}: Readonly<NutritionMealItemRowProps>) {
  const { t } = useTranslation('trainer')
  const unitOptions = useUnitOptions()

  const [editing, setEditing] = useState(false)
  const [foodName, setFoodName] = useState(item.foodName)
  const [quantity, setQuantity] = useState(String(item.quantity))
  const [unit, setUnit] = useState(item.unit)
  const [error, setError] = useState<string | undefined>()

  function openEdit() {
    setFoodName(item.foodName)
    setQuantity(String(item.quantity))
    setUnit(item.unit)
    setError(undefined)
    setEditing(true)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const cleanName = foodName.trim()
    const parsedQty = Number(quantity)
    if (!cleanName || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError(t('nutrition.errors.foodRowInvalid', 'Nhập tên thực phẩm và khối lượng > 0'))
      return
    }
    await onSave(item.itemId, { foodName: cleanName, quantity: parsedQty, unit })
    setEditing(false)
  }

  if (editing && !isReadOnly) {
    return (
      <li className="rounded-lg border border-line-subtle bg-surface-card p-2.5">
        <Form onSubmit={handleSubmit} noValidate className="space-y-2">
          <Grid cols={1} smCols={12} gap={2}>
            <Box className="sm:col-span-6">
              <Input
                aria-label={t('nutrition.fields.foodName', 'Tên thực phẩm')}
                value={foodName}
                onChange={(e) => {
                  setFoodName(e.target.value)
                  setError(undefined)
                }}
                placeholder={t('nutrition.fields.foodNamePlaceholder', 'Ví dụ: Ức gà phi lê')}
              />
            </Box>
            <Box className="sm:col-span-3">
              <Input
                aria-label={t('nutrition.fields.quantity', 'Khối lượng')}
                type="number"
                min={0.01}
                step="any"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value)
                  setError(undefined)
                }}
              />
            </Box>
            <Box className="sm:col-span-3">
              <Select
                aria-label={t('nutrition.fields.unit', 'Đơn vị')}
                value={unit}
                onValueChange={setUnit}
                options={unitOptions}
              />
            </Box>
          </Grid>
          {error ? <p className="text-xs text-status-danger-fg">{error}</p> : null}
          <Flex justify="end" gap={2}>
            <Button type="button" variant="outline-white" size="sm" onClick={() => setEditing(false)}>
              <X size={14} aria-hidden="true" />
              {t('nutrition.actions.cancel', 'Hủy')}
            </Button>
            <SubmitButton size="sm" loading={isPending}>
              <Check size={14} aria-hidden="true" />
              {t('nutrition.actions.save', 'Lưu')}
            </SubmitButton>
          </Flex>
        </Form>
      </li>
    )
  }

  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-line-subtle bg-surface-card px-3 py-2">
      <Flex align="center" gap={2} className="min-w-0 flex-1">
        <Box className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-action-accent-soft text-xs font-bold text-action-accent">
          {index + 1}
        </Box>
        <p className="truncate text-sm font-medium text-fg-primary">{item.foodName}</p>
      </Flex>
      <Flex align="center" gap={2} className="shrink-0">
        <Badge tone="neutral" size="xs">
          {formatFoodQuantity(item.quantity, item.unit)}
        </Badge>
        {!isReadOnly ? (
          <Flex align="center" gap={1}>
            <Button
              type="button"
              variant="icon"
              size="sm"
              onClick={openEdit}
              aria-label={t('nutrition.actions.editFoodItem', 'Sửa dòng thực phẩm')}
            >
              <Pencil size={13} aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="icon"
              size="sm"
              onClick={() => void onDelete(item.itemId)}
              disabled={isPending}
              aria-label={t('nutrition.actions.deleteFoodItem', 'Xóa dòng thực phẩm')}
            >
              <Trash2 size={13} aria-hidden="true" />
            </Button>
          </Flex>
        ) : null}
      </Flex>
    </li>
  )
}

export interface InlineAddFoodFormProps {
  isPending: boolean
  onAdd: (dto: NutritionMealItemInput) => Promise<void>
  onCancel: () => void
}

export function InlineAddFoodForm({
  isPending,
  onAdd,
  onCancel,
}: Readonly<InlineAddFoodFormProps>) {
  const { t } = useTranslation('trainer')
  const unitOptions = useUnitOptions()

  const [foodName, setFoodName] = useState('')
  const [quantity, setQuantity] = useState('100')
  const [unit, setUnit] = useState('g')
  const [error, setError] = useState<string | undefined>()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const cleanName = foodName.trim()
    const parsedQty = Number(quantity)
    if (!cleanName || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError(t('nutrition.errors.foodRowInvalid', 'Nhập tên thực phẩm và khối lượng > 0'))
      return
    }
    await onAdd({ foodName: cleanName, quantity: parsedQty, unit })
    setFoodName('')
    setQuantity('100')
    setUnit('g')
    setError(undefined)
  }

  return (
    <Form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-2 rounded-lg border border-border-default bg-surface-card p-3"
    >
      <Grid cols={1} smCols={12} gap={2}>
        <Box className="sm:col-span-6">
          <Input
            aria-label={t('nutrition.fields.foodName', 'Tên thực phẩm')}
            value={foodName}
            onChange={(e) => {
              setFoodName(e.target.value)
              setError(undefined)
            }}
            placeholder={t('nutrition.fields.foodNamePlaceholder', 'Ví dụ: Ức gà phi lê')}
            autoFocus
          />
        </Box>
        <Box className="sm:col-span-3">
          <Input
            aria-label={t('nutrition.fields.quantity', 'Khối lượng')}
            type="number"
            min={0.01}
            step="any"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value)
              setError(undefined)
            }}
            placeholder="150"
          />
        </Box>
        <Box className="sm:col-span-3">
          <Select
            aria-label={t('nutrition.fields.unit', 'Đơn vị')}
            value={unit}
            onValueChange={setUnit}
            options={unitOptions}
          />
        </Box>
      </Grid>
      {error ? <p className="text-xs text-status-danger-fg">{error}</p> : null}
      <Flex justify="end" gap={2}>
        <Button type="button" variant="outline-white" size="sm" onClick={onCancel}>
          {t('nutrition.actions.cancel', 'Hủy')}
        </Button>
        <SubmitButton size="sm" loading={isPending}>
          <Plus size={14} aria-hidden="true" />
          {t('nutrition.actions.addFoodItemConfirm', 'Thêm thực phẩm')}
        </SubmitButton>
      </Flex>
    </Form>
  )
}
