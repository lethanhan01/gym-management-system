import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import type { NutritionMealItemInput, NutritionPlanMealItem } from '@/types/nutrition'
import { Button, SubmitButton } from '@/components/ui/actions'
import { Form, Input, Select } from '@/components/ui/forms'
import { Flex, Grid } from '@/components/ui/layout'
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
      <li className="py-1.5">
        <Form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-2 rounded-lg border border-line-subtle bg-surface-card p-2.5"
        >
          <Input
            aria-label={t('nutrition.fields.foodName', 'Tên thực phẩm')}
            value={foodName}
            onChange={(e) => {
              setFoodName(e.target.value)
              setError(undefined)
            }}
            placeholder={t('nutrition.fields.foodNamePlaceholder', 'Ví dụ: Ức gà phi lê')}
          />
          <Grid cols={2} gap={2}>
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
            <Select
              aria-label={t('nutrition.fields.unit', 'Đơn vị')}
              value={unit}
              onValueChange={setUnit}
              options={unitOptions}
            />
          </Grid>
          {error ? <p className="text-xs text-status-danger-fg">{error}</p> : null}
          <Flex justify="end" gap={2}>
            <Button
              type="button"
              variant="outline-white"
              size="sm"
              onClick={() => setEditing(false)}
            >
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
    <li className="flex items-center justify-between gap-2 py-1 text-xs">
      <p className="min-w-0 truncate text-fg-primary">
        <strong className="mr-1.5 font-semibold tabular-nums text-action-accent">
          {index + 1}.
        </strong>
        {item.foodName}
      </p>
      <Flex align="center" gap={1} className="shrink-0">
        <strong className="font-medium tabular-nums text-fg-secondary">
          {formatFoodQuantity(item.quantity, item.unit)}
        </strong>
        {!isReadOnly ? (
          <>
            <Button
              type="button"
              variant="icon"
              size="sm"
              onClick={openEdit}
              aria-label={t('nutrition.actions.editFoodItem', 'Sửa dòng thực phẩm')}
            >
              <Pencil size={12} aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="icon"
              size="sm"
              onClick={() => void onDelete(item.itemId)}
              disabled={isPending}
              aria-label={t('nutrition.actions.deleteFoodItem', 'Xóa dòng thực phẩm')}
            >
              <Trash2 size={12} aria-hidden="true" />
            </Button>
          </>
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
      className="space-y-2 rounded-lg border border-border-default bg-surface-card p-2.5"
    >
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
      <Grid cols={2} gap={2}>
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
        <Select
          aria-label={t('nutrition.fields.unit', 'Đơn vị')}
          value={unit}
          onValueChange={setUnit}
          options={unitOptions}
        />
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
