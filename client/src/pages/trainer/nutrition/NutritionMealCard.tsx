import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { getApiError } from '@/lib/api-error'
import { toast } from '@/lib/toast'
import {
  useAddNutritionMealItem,
  useDeleteNutritionMealItem,
  useUpdateNutritionMealItem,
} from '@/hooks/queries/useNutritionQueries'
import type { NutritionMealItemInput, NutritionPlanMeal } from '@/types/nutrition'
import { Button } from '@/components/ui/actions'
import { Badge } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { NUTRITION_MEAL_TYPE_OPTIONS } from './nutrition-labels'
import { InlineAddFoodForm, NutritionMealItemRow } from './NutritionMealItemRow'

export interface NutritionMealCardProps {
  planId: string
  meal: NutritionPlanMeal
  isReadOnly: boolean
  isDeletingMeal: boolean
  onEditMeal: (meal: NutritionPlanMeal) => void
  onDeleteMeal: (mealId: string) => void
}

export function NutritionMealCard({
  planId,
  meal,
  isReadOnly,
  isDeletingMeal,
  onEditMeal,
  onDeleteMeal,
}: Readonly<NutritionMealCardProps>) {
  const { t } = useTranslation('trainer')
  const [addingItem, setAddingItem] = useState(false)

  const addItemMutation = useAddNutritionMealItem(planId)
  const updateItemMutation = useUpdateNutritionMealItem(planId)
  const deleteItemMutation = useDeleteNutritionMealItem(planId)

  const itemPending =
    addItemMutation.isPending || updateItemMutation.isPending || deleteItemMutation.isPending

  const mealTypeMeta = NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === meal.mealType)
  const mealTypeLabel = mealTypeMeta ? t(mealTypeMeta.labelKey, mealTypeMeta.fallback) : meal.mealType
  const items = meal.items ?? []

  async function handleAddItem(dto: NutritionMealItemInput) {
    try {
      await addItemMutation.mutateAsync({ mealId: meal.mealId, dto })
      toast.success(t('nutrition.toast.foodItemAdded', 'Đã thêm dòng thực phẩm'))
      setAddingItem(false)
    } catch (err) {
      toast.error(
        getApiError(err, t('nutrition.errors.foodItemSaveFailed', 'Không thể lưu dòng thực phẩm'))
      )
    }
  }

  async function handleSaveItem(itemId: string, dto: Partial<NutritionMealItemInput>) {
    try {
      await updateItemMutation.mutateAsync({ mealId: meal.mealId, itemId, dto })
      toast.success(t('nutrition.toast.foodItemUpdated', 'Đã cập nhật dòng thực phẩm'))
    } catch (err) {
      toast.error(
        getApiError(err, t('nutrition.errors.foodItemSaveFailed', 'Không thể lưu dòng thực phẩm'))
      )
    }
  }

  async function handleDeleteItem(itemId: string) {
    try {
      await deleteItemMutation.mutateAsync({ mealId: meal.mealId, itemId })
      toast.success(t('nutrition.toast.foodItemDeleted', 'Đã xóa dòng thực phẩm'))
    } catch (err) {
      toast.error(
        getApiError(err, t('nutrition.errors.foodItemDeleteFailed', 'Không thể xóa dòng thực phẩm'))
      )
    }
  }

  return (
    <article className="space-y-3 rounded-xl border border-line-subtle bg-surface-sunken p-4">
      <Flex as="header" align="start" justify="between" wrap="wrap" gap={3}>
        <Box className="min-w-0 flex-1 space-y-1">
          <Flex align="center" gap={2} wrap="wrap">
            <Badge tone="info" size="xs">
              {mealTypeLabel}
            </Badge>
            <strong className="text-sm text-fg-primary">{meal.name}</strong>
          </Flex>
          <p className="text-xs text-fg-secondary">
            {meal.calories ?? 0} kcal · P {meal.proteinG ?? 0}g · C {meal.carbsG ?? 0}g · F{' '}
            {meal.fatG ?? 0}g
          </p>
        </Box>

        {!isReadOnly ? (
          <Flex align="center" gap={2} className="shrink-0">
            <Button type="button" variant="outline-white" size="sm" onClick={() => onEditMeal(meal)}>
              <Pencil size={14} aria-hidden="true" />
              {t('nutrition.actions.edit', 'Sửa')}
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => onDeleteMeal(meal.mealId)}
              disabled={isDeletingMeal}
            >
              <Trash2 size={14} aria-hidden="true" />
              {t('nutrition.actions.delete', 'Xóa')}
            </Button>
          </Flex>
        ) : null}
      </Flex>

      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, idx) => (
            <NutritionMealItemRow
              key={item.itemId}
              index={idx}
              item={item}
              isReadOnly={isReadOnly}
              isPending={itemPending}
              onSave={handleSaveItem}
              onDelete={handleDeleteItem}
            />
          ))}
        </ul>
      ) : meal.portion ? (
        <p className="rounded-lg border border-line-subtle bg-surface-card px-3 py-2 text-xs text-fg-secondary">
          {meal.portion}
        </p>
      ) : null}

      {meal.notes ? <p className="text-xs text-fg-dim">{meal.notes}</p> : null}

      {!isReadOnly ? (
        addingItem ? (
          <InlineAddFoodForm
            isPending={addItemMutation.isPending}
            onAdd={handleAddItem}
            onCancel={() => setAddingItem(false)}
          />
        ) : (
          <Button
            type="button"
            variant="text-accent"
            size="sm"
            onClick={() => setAddingItem(true)}
          >
            <Plus size={14} aria-hidden="true" />
            {t('nutrition.actions.addFoodItem', 'Thêm thực phẩm')}
          </Button>
        )
      ) : null}
    </article>
  )
}
