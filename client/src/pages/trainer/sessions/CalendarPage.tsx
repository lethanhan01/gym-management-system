import { useState } from 'react'
import { ButtonLink } from '@/components/ui/actions'
import { Page, PageHeader } from '@/components/ui/layout'
import { useTranslation } from 'react-i18next'
import { CalendarPlus } from 'lucide-react'
import { SessionDetailModal } from '@/components/trainer/SessionDetailModal'
import { CalendarGridView } from './CalendarGridView'
import { CalendarToolbar } from './CalendarToolbar'
import { SessionListSection } from './SessionListSection'
import { useTrainerCalendar } from './useTrainerCalendar'
import { useTrainerSessionList } from './useTrainerSessionList'

export default function TrainerSessionsPage() {
  const { t } = useTranslation('trainer')
  const cal = useTrainerCalendar()
  const list = useTrainerSessionList()
  const [openedId, setOpenedId] = useState<string | null>(null)

  return (
    <Page>
      <PageHeader
        eyebrow={t('sessions.calendar.eyebrow')}
        title={t('sessions.calendar.title')}
        description={t('sessions.calendar.description')}
        actions={
          <ButtonLink variant="primary" to="/trainer/sessions/create">
            <CalendarPlus size={16} /> {t('sessions.calendar.createSession')}
          </ButtonLink>
        }
      />

      <CalendarToolbar
        calView={cal.calView}
        setCalView={cal.setCalView}
        setAnchor={cal.setAnchor}
        moveCalendar={cal.moveCalendar}
        calRange={cal.calRange}
      />

      <CalendarGridView
        loading={cal.calLoading}
        error={cal.calError}
        onRetry={cal.calReload}
        days={cal.calDays}
        view={cal.calView}
        todayStr={cal.todayStr}
        sessionsByDay={cal.sessionsByDay}
        onSelectSession={setOpenedId}
      />

      <SessionListSection list={list} onOpen={setOpenedId} />

      {openedId && (
        <SessionDetailModal
          sessionId={openedId}
          onClose={() => setOpenedId(null)}
          onUpdate={() => {
            void cal.calReload()
            void list.listReload()
          }}
        />
      )}
    </Page>
  )
}
