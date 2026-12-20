import { Beef, Droplets, Flame, GlassWater, Wheat } from 'lucide-react'
import { StatCard } from '@/components/ui/data-display'
import { Grid } from '@/components/ui/layout'

export interface NutritionMacroStatGridProps {
  readonly targetCalories: number | null
  readonly targetProteinG: number | null
  readonly targetCarbsG: number | null
  readonly targetFatG: number | null
  readonly targetWaterMl: number | null
  readonly waterLabel: string
}

export function NutritionMacroStatGrid({
  targetCalories,
  targetProteinG,
  targetCarbsG,
  targetFatG,
  targetWaterMl,
  waterLabel,
}: NutritionMacroStatGridProps) {
  return (
    <Grid cols={2} smCols={3} lgCols={5} gap={3}>
      <StatCard
        className="p-4"
        icon={<Flame size={18} aria-hidden="true" />}
        label="Calories"
        value={targetCalories != null ? `${targetCalories} kcal` : '—'}
      />
      <StatCard
        className="p-4"
        icon={<Beef size={18} aria-hidden="true" />}
        label="Protein"
        value={targetProteinG != null ? `${targetProteinG} g` : '—'}
      />
      <StatCard
        className="p-4"
        icon={<Wheat size={18} aria-hidden="true" />}
        label="Carbs"
        value={targetCarbsG != null ? `${targetCarbsG} g` : '—'}
      />
      <StatCard
        className="p-4"
        icon={<Droplets size={18} aria-hidden="true" />}
        label="Fat"
        value={targetFatG != null ? `${targetFatG} g` : '—'}
      />
      <StatCard
        className="p-4"
        icon={<GlassWater size={18} aria-hidden="true" />}
        label={waterLabel}
        value={targetWaterMl != null ? `${targetWaterMl} ml` : '—'}
      />
    </Grid>
  )
}
