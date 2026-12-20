import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary, WorkoutPlan } from '@/types/workout'
import WorkoutSessionPage from './WorkoutSessionPage'

const mockAssignment: WorkoutAssignmentSummary = {
  assignmentId: 'assign-1',
  memberId: '10',
  planId: 'plan-1',
  assignedByStaffId: 'staff-1',
  startDate: '2026-10-01',
  status: 'active',
  endedAt: null,
  notes: null,
  createdAt: '2026-10-01T00:00:00.000Z',
  plan: {
    planId: 'plan-1',
    name: 'Giáo án Tăng cơ',
    description: null,
    status: 'active',
    days: [
      {
        planDayId: 'day-1',
        name: 'Ngày 1: Ngực & Tay sau',
        dayNumber: 1,
        weekNumber: 1,
        dayOfWeek: 1,
      },
    ],
  },
}

const mockPlan: WorkoutPlan = {
  planId: 'plan-1',
  creatorStaffId: 'staff-1',
  creatorMemberId: null,
  creatorType: 'staff',
  name: 'Giáo án Tăng cơ',
  description: 'Mô tả',
  status: 'active',
  createdAt: '2026-10-01T00:00:00.000Z',
  deletedAt: null,
  days: [
    {
      planDayId: 'day-1',
      planId: 'plan-1',
      dayNumber: 1,
      weekNumber: 1,
      dayOfWeek: 1,
      name: 'Ngày 1: Ngực & Tay sau',
      notes: null,
      exercises: [
        {
          planExerciseId: 'pe-1',
          planDayId: 'day-1',
          exerciseId: 'ex-1',
          orderIndex: 1,
          targetSets: 2,
          targetReps: 10,
          targetDurationSec: null,
          targetWeightKg: '50',
          restSeconds: 60,
          notes: null,
          exercise: {
            exerciseId: 'ex-1',
            name: 'Bench Press',
            bodyPartId: 1,
            targetMuscleId: null,
            equipmentId: null,
            description: null,
            instructions: ['Nằm thẳng trên ghế', 'Đẩy tạ dứt khoát'],
            gifUrl: null,
            createdByStaffId: null,
            createdAt: '2026-01-01',
            deletedAt: null,
            bodyPart: { bodyPartId: 1, name: 'Chest' },
          },
        },
      ],
    },
  ],
}

describe('WorkoutSessionPage Component', () => {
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

  it('renders workout session exercises and completes session', async () => {
    const user = userEvent.setup()
    vi.spyOn(workoutService, 'getAssignments').mockResolvedValue([mockAssignment])
    vi.spyOn(workoutService, 'getPlan').mockResolvedValue(mockPlan)
    vi.spyOn(workoutService, 'createLog').mockResolvedValue({
      logId: 'new-log',
      assignmentId: 'assign-1',
      memberId: '10',
      planDayId: 'day-1',
      durationMin: 45,
      loggedAt: new Date().toISOString(),
      notes: null,
    })

    render(
      <MemoryRouter initialEntries={['/member/workout/session/day-1']}>
        <Routes>
          <Route path="/member/workout/session/:id" element={<WorkoutSessionPage />} />
        </Routes>
      </MemoryRouter>
    )

    // Wait for exercise to render
    await waitFor(() => {
      expect(screen.getByText('Bench Press')).toBeInTheDocument()
    })

    expect(screen.getByText(/Target: 2 sets/i)).toBeInTheDocument()

    // Complete the first set
    const completeButtons = screen.getAllByRole('button', { name: 'Mark completed' })
    expect(completeButtons).toHaveLength(2)

    await user.click(completeButtons[0])

    // Finish button should now be enabled
    const finishBtn = screen.getByRole('button', { name: /Kết thúc buổi tập/i })
    expect(finishBtn).toBeEnabled()

    await user.click(finishBtn)

    // Should transition to completed view
    await waitFor(() => {
      expect(screen.getByText('Buổi tập hoàn tất!')).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /Về kế hoạch/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Xem lịch sử/i })).toBeInTheDocument()
  })

  it('renders error state when member has no active assignments', async () => {
    vi.spyOn(workoutService, 'getAssignments').mockResolvedValue([])

    render(
      <MemoryRouter initialEntries={['/member/workout/session/day-1']}>
        <Routes>
          <Route path="/member/workout/session/:id" element={<WorkoutSessionPage />} />
        </Routes>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Bạn không có kế hoạch tập đang hoạt động.')).toBeInTheDocument()
    })
  })
})
