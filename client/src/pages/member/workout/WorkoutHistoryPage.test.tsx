import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import workoutService from '@/services/workout.service'
import type { WorkoutLog } from '@/types/workout'
import WorkoutHistoryPage from './WorkoutHistoryPage'

const mockLogs: WorkoutLog[] = [
  {
    logId: 'log-1',
    assignmentId: 'assign-1',
    durationMin: 45,
    memberId: '10',
    planDayId: '11',
    loggedAt: '2026-10-15T08:00:00.000Z',
    notes: 'Buổi tập tốt',
    planDay: {
      planDayId: '11',
      planId: '1',
      dayNumber: 1,
      weekNumber: 1,
      dayOfWeek: 1,
      name: 'Ngực & Tay sau',
      notes: null,
    },
    sets: [
      {
        logSetId: 'set-1',
        logId: 'log-1',
        planExerciseId: 'pe-1',
        setNumber: 1,
        actualReps: 10,
        actualWeightKg: '60',
        actualDurationSec: null,
        completed: true,
        planExercise: {
          planExerciseId: 'pe-1',
          planDayId: '11',
          exerciseId: 'ex-1',
          orderIndex: 1,
          targetSets: 3,
          targetReps: 10,
          targetWeightKg: '60',
          targetDurationSec: null,
          restSeconds: 60,
          notes: null,
          exercise: {
            exerciseId: 'ex-1',
            name: 'Bench Press',
            bodyPartId: 1,
            targetMuscleId: null,
            equipmentId: null,
            description: null,
            instructions: null,
            gifUrl: null,
            createdByStaffId: null,
            createdAt: '2026-01-01',
            deletedAt: null,
            bodyPart: { bodyPartId: 1, name: 'Chest' },
          },
        },
      },
    ],
  },
]

describe('WorkoutHistoryPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({
      user: {
        userId: 'user-1',
        memberId: '10',
        email: 'member@test.com',
        roles: ['member'],
        fullName: 'Test Member',
      },
      token: 'mock-token',
      isAuthenticated: true,
      hasHydrated: true,
    })
  })

  it('renders workout logs, KPIs and expands exercise detail on click', async () => {
    const user = userEvent.setup()
    vi.spyOn(workoutService, 'getLogs').mockResolvedValue(mockLogs)

    render(
      <MemoryRouter>
        <WorkoutHistoryPage />
      </MemoryRouter>
    )

    // Wait for data load
    await waitFor(() => {
      expect(screen.getByText('Ngực & Tay sau')).toBeInTheDocument()
    })

    // Verify KPIs
    expect(screen.getByText('Bench Press')).toBeInTheDocument()
    expect(screen.getByText('1/1 set')).toBeInTheDocument()

    // Click to expand session details
    const expandBtn = screen.getByRole('button', { name: /Xem chi tiết buổi tập Ngực & Tay sau/i })
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false')

    await user.click(expandBtn)
    expect(expandBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('KG target')).toBeInTheDocument()
    expect(screen.getAllByText('60 kg')).toHaveLength(2)
  })

  it('renders empty state when no sessions are logged', async () => {
    vi.spyOn(workoutService, 'getLogs').mockResolvedValue([])

    render(
      <MemoryRouter>
        <WorkoutHistoryPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Chưa có buổi tập nào')).toBeInTheDocument()
    })
  })
})
