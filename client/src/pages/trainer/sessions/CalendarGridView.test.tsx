import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { TrainingSession, TrainingSessionStatus } from '@/types/training-session'
import { CalendarGridView } from './CalendarGridView'

function makeSession(
  overrides: Partial<TrainingSession> & { sessionId: string; status: TrainingSessionStatus }
): TrainingSession {
  return {
    memberId: 'm-1',
    memberName: 'Nguyễn Văn A',
    trainerStaffId: 't-1',
    trainerName: 'Coach B',
    roomId: 'r-1',
    roomName: 'Phòng PT 1',
    assignmentId: null,
    planDayId: null,
    workoutPlan: null,
    planDay: null,
    startTime: '2026-12-20T09:00:00+07:00',
    endTime: '2026-12-20T10:00:00+07:00',
    ...overrides,
  }
}

function makeWeekDays(): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(`2026-12-${14 + i}T00:00:00+07:00`))
}

describe('CalendarGridView', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders 7 week columns with dd/MM dates, today badge only on todayStr, and no legacy rogym-card class', () => {
    const days = makeWeekDays()

    const { container } = render(
      <CalendarGridView
        loading={false}
        error={null}
        onRetry={vi.fn()}
        days={days}
        view="week"
        todayStr="2026-12-20"
        sessionsByDay={new Map()}
        onSelectSession={vi.fn()}
      />
    )

    const sections = container.querySelectorAll('section')
    expect(sections).toHaveLength(7)

    // Chế độ Tuần hiển thị ngày dạng dd/MM, không lặp năm /2026
    expect(screen.getByText('14/12')).toBeInTheDocument()
    expect(screen.getByText('20/12')).toBeInTheDocument()
    expect(screen.queryByText('20/12/2026')).not.toBeInTheDocument()

    // Chỉ duy nhất cột Hôm nay có aria-selected="true" và badge Hôm nay
    const selectedSections = container.querySelectorAll('section[aria-selected="true"]')
    expect(selectedSections).toHaveLength(1)
    expect(screen.getAllByText('Hôm nay')).toHaveLength(1)

    // Không còn dead class rogym-card hay magic text-[10px] trên page
    expect(container.querySelector('.rogym-card')).toBeNull()
  })

  it('renders 1 column with full dd/MM/yyyy date in day view', () => {
    const days = [new Date('2026-12-20T00:00:00+07:00')]

    const { container } = render(
      <CalendarGridView
        loading={false}
        error={null}
        onRetry={vi.fn()}
        days={days}
        view="day"
        todayStr="2026-12-20"
        sessionsByDay={new Map()}
        onSelectSession={vi.fn()}
      />
    )

    expect(container.querySelectorAll('section')).toHaveLength(1)
    expect(screen.getByText('20/12/2026')).toBeInTheDocument()
  })

  it('renders session cards with status-specific styling and invokes onSelectSession on click', async () => {
    const user = userEvent.setup()
    const onSelectSession = vi.fn()
    const days = [new Date('2026-12-20T00:00:00+07:00')]
    const sessions: TrainingSession[] = [
      makeSession({ sessionId: 's-1', memberName: 'Học viên Scheduled', status: 'scheduled' }),
      makeSession({ sessionId: 's-2', memberName: 'Học viên InProgress', status: 'in_progress' }),
      makeSession({ sessionId: 's-3', memberName: 'Học viên Completed', status: 'completed' }),
      makeSession({ sessionId: 's-4', memberName: 'Học viên Cancelled', status: 'cancelled' }),
    ]

    render(
      <CalendarGridView
        loading={false}
        error={null}
        onRetry={vi.fn()}
        days={days}
        view="day"
        todayStr="2026-12-20"
        sessionsByDay={new Map([['2026-12-20', sessions]])}
        onSelectSession={onSelectSession}
      />
    )

    const scheduledBtn = screen.getByRole('button', { name: /Học viên Scheduled/i })
    const inProgressBtn = screen.getByRole('button', { name: /Học viên InProgress/i })
    const completedBtn = screen.getByRole('button', { name: /Học viên Completed/i })
    const cancelledBtn = screen.getByRole('button', { name: /Học viên Cancelled/i })

    expect(scheduledBtn.className).toContain('border-status-info-border')
    expect(inProgressBtn.className).toContain('border-line-accent-subtle')
    expect(completedBtn.className).toContain('border-status-neutral-border')
    expect(cancelledBtn.className).toContain('border-status-danger-border')

    await user.click(scheduledBtn)
    expect(onSelectSession).toHaveBeenCalledWith('s-1')
  })

  it('renders empty message when no sessions and calls onRetry on error state', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { rerender } = render(
      <CalendarGridView
        loading={false}
        error={null}
        onRetry={onRetry}
        days={[new Date('2026-12-20T00:00:00+07:00')]}
        view="day"
        todayStr="2026-12-20"
        sessionsByDay={new Map()}
        onSelectSession={vi.fn()}
      />
    )

    expect(screen.getByText('Không có lịch')).toBeInTheDocument()

    rerender(
      <CalendarGridView
        loading={false}
        error="Lỗi tải lịch"
        onRetry={onRetry}
        days={[]}
        view="week"
        todayStr="2026-12-20"
        sessionsByDay={new Map()}
        onSelectSession={vi.fn()}
      />
    )

    expect(screen.getByText('Lỗi tải lịch')).toBeInTheDocument()
    await user.click(screen.getByRole('button'))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
