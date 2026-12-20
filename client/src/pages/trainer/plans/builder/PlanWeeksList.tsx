import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Box, Flex, PageEmptyState } from '@/components/ui/layout'
import { PlanDayCard } from './PlanDayCard'
import type { WorkoutPlanDay, WorkoutPlanExercise } from '@/types/workout'

interface PlanWeeksListProps {
  days: WorkoutPlanDay[]
  groupedWeeks: { week: number; days: WorkoutPlanDay[] }[]
  dayLabels: string[]
  readonly: boolean
  onOpenCreateDay: () => void
  onEditDay: (day: WorkoutPlanDay) => void
  onDeleteDay: (day: WorkoutPlanDay) => void
  onAddExercise: (day: WorkoutPlanDay) => void
  onEditExercise: (day: WorkoutPlanDay, exercise: WorkoutPlanExercise) => void
  onDeleteExercise: (day: WorkoutPlanDay, exercise: WorkoutPlanExercise) => void
}

export function PlanWeeksList({
  days,
  groupedWeeks,
  dayLabels,
  readonly,
  onOpenCreateDay,
  onEditDay,
  onDeleteDay,
  onAddExercise,
  onEditExercise,
  onDeleteExercise,
}: Readonly<PlanWeeksListProps>) {
  const { t } = useTranslation('trainer')

  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-fg-primary">{t('plans.builder.structureTitle')}</h2>
        {!readonly && (
          <Button variant="primary" onClick={onOpenCreateDay}>
            <Plus size={16} /> {t('plans.builder.addDay')}
          </Button>
        )}
      </header>

      {!days.length ? (
        <PageEmptyState
          title={t('plans.builder.noDay')}
          description={t('plans.builder.noDayDesc')}
          action={
            !readonly ? (
              <Button
                variant="primary"
                onClick={onOpenCreateDay}
              >
                {t('plans.builder.addFirstDay')}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Box className="space-y-7">
          {groupedWeeks.map(({ week, days: weekDays }) => (
            <section key={week} className="space-y-4">
              <header className="flex items-center gap-3">
                <Flex
                  align="center"
                  justify="center"
                  className="h-9 w-9 rounded-xl bg-action-accent-soft font-bold text-action-accent"
                >
                  {week}
                </Flex>
                <Box>
                  <h2 className="text-lg font-bold text-fg-primary">
                    {t('plans.builder.weekLabel', { number: week })}
                  </h2>
                  <p className="text-xs text-fg-dim">
                    {t('plans.builder.dayScheduled', { count: weekDays.length })}
                  </p>
                </Box>
              </header>
              {weekDays.map((day) => (
                <PlanDayCard
                  key={day.planDayId}
                  day={day}
                  dayLabels={dayLabels}
                  readonly={readonly}
                  onEditDay={onEditDay}
                  onDeleteDay={onDeleteDay}
                  onAddExercise={onAddExercise}
                  onEditExercise={onEditExercise}
                  onDeleteExercise={onDeleteExercise}
                />
              ))}
            </section>
          ))}
        </Box>
      )}
    </>
  )
}
