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
import { Flex } from '@/components/ui/layout'
import { NUTRITION_MEAL_TYPE_OPTIONS, NUTRITION_MEAL_TYPE_TONES } from './nutrition-labels'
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
    <li className="flex flex-col gap-2.5 rounded-xl border border-line-subtle bg-surface-sunken p-3.5">
      <header className="space-y-1">
        <Flex align="center" justify="between" gap={2}>
          <Badge tone={NUTRITION_MEAL_TYPE_TONES[meal.mealType]} size="xs">
            {mealTypeLabel}
          </Badge>
          <Flex align="center" gap={1} className="shrink-0">
            <strong className="text-sm font-semibold tabular-nums text-fg-primary">
              {meal.calories ?? 0} kcal
            </strong>
            {!isReadOnly ? (
              <>
                <Button
                  type="button"
                  variant="icon"
                  size="sm"
                  onClick={() => onEditMeal(meal)}
                  aria-label={t('nutrition.actions.edit', 'Sửa')}
                >
                  <Pencil size={13} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="icon"
                  size="sm"
                  onClick={() => onDeleteMeal(meal.mealId)}
                  disabled={isDeletingMeal}
                  aria-label={t('nutrition.actions.delete', 'Xóa')}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </Button>
              </>
            ) : null}
          </Flex>
        </Flex>
        <h3 className="text-sm font-semibold leading-snug text-fg-primary">{meal.name}</h3>
      </header>

      {items.length > 0 ? (
        <ul className="divide-y divide-line-subtle border-y border-line-subtle py-0.5">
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
        <p className="border-y border-line-subtle py-1.5 text-xs text-fg-secondary">
          {meal.portion}
        </p>
      ) : null}

      <footer className="mt-auto space-y-1.5 pt-0.5">
        <p className="text-xs font-medium tabular-nums text-fg-secondary">
          P {meal.proteinG ?? 0}g · C {meal.carbsG ?? 0}g · F {meal.fatG ?? 0}g
        </p>
        {meal.notes ? (
          <p className="text-xs leading-relaxed text-fg-muted md:line-clamp-2" title={meal.notes}>
            {meal.notes}
          </p>
        ) : null}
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
      </footer>
    </li>
  )
}
