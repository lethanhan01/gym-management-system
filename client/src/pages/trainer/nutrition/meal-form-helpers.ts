import type { TFunction } from 'i18next'
import type { NutritionMealItemInput, NutritionPlanMeal } from '@/types/nutrition'
import type { FoodRowDraft } from './MealFoodRowsEditor'

export function createEmptyMealRow(seed?: Partial<Omit<FoodRowDraft, 'id'>>): FoodRowDraft {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    foodName: seed?.foodName ?? '',
    quantity: seed?.quantity ?? '100',
    unit: seed?.unit ?? 'g',
  }
}

export function parseIntNullable(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null
}

export function toInitialMealRows(editingMeal: NutritionPlanMeal | null): FoodRowDraft[] {
  if (!editingMeal) return [createEmptyMealRow()]
  const existing = editingMeal.items ?? []
  if (existing.length > 0) {
    return existing.map((item) =>
      createEmptyMealRow({
        foodName: item.foodName,
        quantity: String(item.quantity),
        unit: item.unit,
      })
    )
  }
  return [createEmptyMealRow({ foodName: editingMeal.name, quantity: '', unit: 'g' })]
}

export function parseMealFoodRows(
  foodRows: FoodRowDraft[],
  t: TFunction<'trainer'>
): { items?: NutritionMealItemInput[]; error?: string } {
  const parsedItems: NutritionMealItemInput[] = []
  for (let idx = 0; idx < foodRows.length; idx += 1) {
    const row = foodRows[idx]
    const cleanName = row.foodName.trim()
    const parsedQty = Number(row.quantity)
    if (!cleanName && !row.quantity.trim()) continue
    if (!cleanName || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      return {
        error: t(
          'nutrition.errors.foodRowInvalidAt',
          'Dòng thực phẩm số {{n}} cần có tên thực phẩm và khối lượng lớn hơn 0',
          { n: idx + 1 }
        ),
      }
    }
    parsedItems.push({
      orderIndex: parsedItems.length + 1,
      foodName: cleanName,
      quantity: parsedQty,
      unit: row.unit.trim() || 'g',
    })
  }

  if (parsedItems.length === 0) {
    return {
      error: t('nutrition.errors.foodItemsRequired', 'Vui lòng nhập ít nhất 1 dòng thực phẩm'),
    }
  }
  return { items: parsedItems }
}
