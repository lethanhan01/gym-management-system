import { useTranslation } from 'react-i18next'
import { FormField, Input, Textarea } from '@/components/ui/forms'
import { Box, Grid } from '@/components/ui/layout'

interface NutritionConsultAdviceTabProps {
  readonly topic: string
  readonly advice: string
  readonly targetCalories: string
  readonly targetProteinG: string
  readonly targetCarbsG: string
  readonly targetFatG: string
  readonly topicError?: string
  readonly adviceError?: string
  readonly onChangeTopic: (value: string) => void
  readonly onChangeAdvice: (value: string) => void
  readonly onChangeCalories: (value: string) => void
  readonly onChangeProtein: (value: string) => void
  readonly onChangeCarbs: (value: string) => void
  readonly onChangeFat: (value: string) => void
}

export function NutritionConsultAdviceTab({
  topic,
  advice,
  targetCalories,
  targetProteinG,
  targetCarbsG,
  targetFatG,
  topicError,
  adviceError,
  onChangeTopic,
  onChangeAdvice,
  onChangeCalories,
  onChangeProtein,
  onChangeCarbs,
  onChangeFat,
}: NutritionConsultAdviceTabProps) {
  const { t } = useTranslation('chat')

  return (
    <Box className="space-y-3">
      <FormField
        label={t('nutritionConsult.topicLabel', 'Chủ đề tư vấn')}
        htmlFor="nutrition-consult-topic"
        required
        error={topicError}
      >
        <Input
          id="nutrition-consult-topic"
          value={topic}
          onChange={(e) => onChangeTopic(e.target.value)}
          placeholder={t('nutritionConsult.topicPlaceholder', 'Ví dụ: Bổ sung đạm sau buổi tập')}
        />
      </FormField>

      <Grid cols={2} smCols={4} gap={2}>
        <FormField label="Kcal" htmlFor="nutrition-consult-kcal">
          <Input
            id="nutrition-consult-kcal"
            type="number"
            min={0}
            max={10000}
            value={targetCalories}
            onChange={(e) => onChangeCalories(e.target.value)}
            placeholder="2000"
          />
        </FormField>
        <FormField label="Protein (g)" htmlFor="nutrition-consult-protein">
          <Input
            id="nutrition-consult-protein"
            type="number"
            min={0}
            max={1000}
            value={targetProteinG}
            onChange={(e) => onChangeProtein(e.target.value)}
            placeholder="150"
          />
        </FormField>
        <FormField label="Carbs (g)" htmlFor="nutrition-consult-carbs">
          <Input
            id="nutrition-consult-carbs"
            type="number"
            min={0}
            max={2000}
            value={targetCarbsG}
            onChange={(e) => onChangeCarbs(e.target.value)}
            placeholder="200"
          />
        </FormField>
        <FormField label="Fat (g)" htmlFor="nutrition-consult-fat">
          <Input
            id="nutrition-consult-fat"
            type="number"
            min={0}
            max={500}
            value={targetFatG}
            onChange={(e) => onChangeFat(e.target.value)}
            placeholder="60"
          />
        </FormField>
      </Grid>

      <FormField
        label={t('nutritionConsult.adviceLabel', 'Lời khuyên chi tiết')}
        htmlFor="nutrition-consult-advice"
        required
        error={adviceError}
      >
        <Textarea
          id="nutrition-consult-advice"
          rows={4}
          value={advice}
          onChange={(e) => onChangeAdvice(e.target.value)}
          placeholder={t(
            'nutritionConsult.advicePlaceholder',
            'Nhập hướng dẫn dinh dưỡng, khẩu phần hoặc lưu ý cụ thể...'
          )}
        />
      </FormField>
    </Box>
  )
}
