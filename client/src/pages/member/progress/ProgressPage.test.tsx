import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { memberProgressService } from '@/services/member-progress.service'
import type { MemberProgress } from '@/types/member-progress'
import { memberService } from '@/services/member.service'
import workoutService from '@/services/workout.service'
import type { WorkoutAssignmentSummary } from '@/types/workout'
import ProgressPage from './ProgressPage'

const mockProgressList: MemberProgress[] = [
  {
    progressId: 'p-1',
    memberId: '10',
    weight: 72.5,
    height: 175,
    bmi: 23.7,
    goal: 'Tăng cơ giảm mỡ',
    notes: 'Tuần này tập tốt',
    recordedAt: '2026-10-15T08:00:00.000Z',
    staffId: null,
    staffName: null,
  },
]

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
    name: 'Giáo án chuẩn',
    description: null,
    status: 'active',
    days: [],
  },
  progress: {
    totalTargetSets: 20,
    completedSets: 15,
    percentage: 75,
    totalDays: 4,
    completedDays: 3,
    totalSessionsLogged: 5,
  },
}

describe('ProgressPage Component', () => {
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

  it('renders stats, active plan progress, and history list', async () => {
    vi.spyOn(memberProgressService, 'listProgress').mockResolvedValue(mockProgressList)
    vi.spyOn(workoutService, 'getAssignments').mockResolvedValue([mockAssignment])

    render(
      <MemoryRouter>
        <ProgressPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByText(/72\.5(\s*)kg/)).toHaveLength(2)
    })

    expect(screen.getByText('23.7')).toBeInTheDocument()
    expect(screen.getByText('Giáo án chuẩn')).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
    expect(screen.getByText('Tăng cơ giảm mỡ')).toBeInTheDocument()
  })

  it('allows opening the self report form and recording metrics', async () => {
    const user = userEvent.setup()
    vi.spyOn(memberProgressService, 'listProgress').mockResolvedValue([])
    vi.spyOn(workoutService, 'getAssignments').mockResolvedValue([])
    vi.spyOn(memberService, 'recordSelfProgress').mockResolvedValue({
      progressId: 'p-new',
      memberId: '10',
      weight: '70',
      bmi: '22.9',
      goal: null,
      notes: null,
      recordedAt: new Date().toISOString(),
      staffId: null,
    })

    render(
      <MemoryRouter>
        <ProgressPage />
      </MemoryRouter>
    )

    // Form is displayed directly when empty
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Ghi chỉ số/i })).toBeInTheDocument()
    })

    const weightInput = screen.getByPlaceholderText(/65.5/i)
    await user.type(weightInput, '70')

    const saveBtn = screen.getByRole('button', { name: /Lưu chỉ số/i })
    await user.click(saveBtn)

    await waitFor(() => {
      expect(memberService.recordSelfProgress).toHaveBeenCalledWith({
        weight: 70,
        height: undefined,
      })
    })
  })
})
