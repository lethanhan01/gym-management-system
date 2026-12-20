import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarDays, Plus } from 'lucide-react'
import { ButtonLink } from '@/components/ui/actions'
import { Flex } from '@/components/ui/layout'

export const TrainerDashboardActions = memo(function TrainerDashboardActions() {
  const { t } = useTranslation('trainer')
  return (
    <Flex className="w-full flex-col gap-2 sm:w-auto sm:flex-row">
      <ButtonLink variant="outline" className="justify-center" to="/trainer/sessions">
        <CalendarDays size={16} /> {t('dashboard.viewSchedule')}
      </ButtonLink>
      <ButtonLink variant="primary" className="justify-center" to="/trainer/sessions/create">
        <Plus size={16} /> {t('dashboard.createSession')}
      </ButtonLink>
    </Flex>
  )
})
