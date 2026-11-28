import type { Tone } from '@/lib/variants'
import type {
  NutritionGoalType,
  NutritionMealType,
  NutritionScheduleMode,
} from '@/types/nutrition'

export const NUTRITION_GOAL_TONES: Record<NutritionGoalType, Tone> = {
  fat_loss: 'warning',
  muscle_gain: 'success',
  maintenance: 'info',
  athletic: 'info',
  custom: 'neutral',
}

export const NUTRITION_GOAL_OPTIONS: Array<{
  value: NutritionGoalType
  labelKey: string
  fallback: string
}> = [
  { value: 'fat_loss', labelKey: 'nutrition.goals.fat_loss', fallback: 'Giảm mỡ' },
  { value: 'muscle_gain', labelKey: 'nutrition.goals.muscle_gain', fallback: 'Tăng cơ' },
  { value: 'maintenance', labelKey: 'nutrition.goals.maintenance', fallback: 'Duy trì' },
  { value: 'athletic', labelKey: 'nutrition.goals.athletic', fallback: 'Thể lực / Thi đấu' },
  { value: 'custom', labelKey: 'nutrition.goals.custom', fallback: 'Tùy chỉnh' },
]

export const NUTRITION_SCHEDULE_OPTIONS: Array<{
  value: NutritionScheduleMode
  labelKey: string
  fallback: string
}> = [
  { value: 'daily', labelKey: 'nutrition.scheduleModes.daily', fallback: 'Hằng ngày (mẫu chung)' },
  { value: 'weekly', labelKey: 'nutrition.scheduleModes.weekly', fallback: 'Theo thứ (T2 – CN)' },
]

export const NUTRITION_MEAL_TYPE_OPTIONS: Array<{
  value: NutritionMealType
  labelKey: string
  fallback: string
  sortWeight: number
}> = [
  { value: 'breakfast', labelKey: 'nutrition.mealTypes.breakfast', fallback: 'Bữa sáng', sortWeight: 1 },
  { value: 'snack', labelKey: 'nutrition.mealTypes.snack', fallback: 'Bữa phụ', sortWeight: 2 },
  { value: 'lunch', labelKey: 'nutrition.mealTypes.lunch', fallback: 'Bữa trưa', sortWeight: 3 },
  { value: 'pre_workout', labelKey: 'nutrition.mealTypes.pre_workout', fallback: 'Trước tập', sortWeight: 4 },
  { value: 'post_workout', labelKey: 'nutrition.mealTypes.post_workout', fallback: 'Sau tập', sortWeight: 5 },
  { value: 'dinner', labelKey: 'nutrition.mealTypes.dinner', fallback: 'Bữa tối', sortWeight: 6 },
]

export const WEEKDAY_OPTIONS: Array<{
  value: number
  shortKey: string
  shortFallback: string
  fullKey: string
  fullFallback: string
}> = [
  { value: 1, shortKey: 'nutrition.days.short.1', shortFallback: 'T2', fullKey: 'nutrition.days.full.1', fullFallback: 'Thứ 2' },
  { value: 2, shortKey: 'nutrition.days.short.2', shortFallback: 'T3', fullKey: 'nutrition.days.full.2', fullFallback: 'Thứ 3' },
  { value: 3, shortKey: 'nutrition.days.short.3', shortFallback: 'T4', fullKey: 'nutrition.days.full.3', fullFallback: 'Thứ 4' },
  { value: 4, shortKey: 'nutrition.days.short.4', shortFallback: 'T5', fullKey: 'nutrition.days.full.4', fullFallback: 'Thứ 5' },
  { value: 5, shortKey: 'nutrition.days.short.5', shortFallback: 'T6', fullKey: 'nutrition.days.full.5', fullFallback: 'Thứ 6' },
  { value: 6, shortKey: 'nutrition.days.short.6', shortFallback: 'T7', fullKey: 'nutrition.days.full.6', fullFallback: 'Thứ 7' },
  { value: 7, shortKey: 'nutrition.days.short.7', shortFallback: 'CN', fullKey: 'nutrition.days.full.7', fullFallback: 'Chủ nhật' },
]

/**
 * Lấy thứ hiện tại theo múi giờ Việt Nam (1 = Thứ 2 .. 7 = Chủ nhật)
 */
export function getTodayIsoWeekdayVN(): number {
  const vnDate = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' })
  )
  const jsDay = vnDate.getDay() // 0 = CN, 1 = T2 ... 6 = T7
  return jsDay === 0 ? 7 : jsDay
}

export function getMealTypeSortWeight(type: NutritionMealType): number {
  return NUTRITION_MEAL_TYPE_OPTIONS.find((item) => item.value === type)?.sortWeight ?? 99
}
