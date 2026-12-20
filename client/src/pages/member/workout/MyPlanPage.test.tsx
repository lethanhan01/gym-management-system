import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MyPlanPage from './MyPlanPage'
import workoutService from '@/services/workout.service'
import { useAuthStore } from '@/stores/authStore'
import i18n from '@/lib/i18n'

vi.mock('@/services/workout.service', () => ({
  default: {
    getAssignments: vi.fn(),
    getPlans: vi.fn(),
    getPlan: vi.fn(),
    deletePlan: vi.fn(),
    assignPlan: vi.fn(),
    updatePlan: vi.fn(),
  },
}))

describe('MyPlanPage', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    useAuthStore.setState({
      user: {
        userId: 'u1',
        memberId: '101',
        email: 'member@test.com',
        roles: ['member'],
        fullName: 'Nguyen Van A',
      },
      token: 'test-token',
      isAuthenticated: true,
    })
    await i18n.changeLanguage('vi')
  })

  it('renders empty state when no plans or assignments exist', async () => {
    vi.mocked(workoutService.getAssignments).mockResolvedValue([])
    vi.mocked(workoutService.getPlans).mockResolvedValue([])

    render(
      <MemoryRouter>
        <MyPlanPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Bạn chưa có kế hoạch tập')).toBeInTheDocument()
    })
  })

  it('renders active PT and personal plans properly', async () => {
    vi.mocked(workoutService.getAssignments).mockResolvedValue([
      {
        assignmentId: 'as-1',
        memberId: '101',
        planId: 'plan-pt-1',
        assignedByStaffId: 'staff-1',
        startDate: '2026-10-01',
        endedAt: '2026-10-31',
        status: 'active',
        notes: null,
        createdAt: '2026-10-01T00:00:00.000Z',
        plan: {
          planId: 'plan-pt-1',
          name: 'Kế hoạch PT chuyên sâu',
          description: null,
          status: 'active',
          days: [],
        },
      },
      {
        assignmentId: 'as-2',
        memberId: '101',
        planId: 'plan-self-1',
        assignedByStaffId: null,
        startDate: '2026-10-01',
        endedAt: '2026-10-31',
        status: 'active',
        notes: null,
        createdAt: '2026-10-01T00:00:00.000Z',
        plan: {
          planId: 'plan-self-1',
          name: 'Kế hoạch Tự tập Cardio',
          description: null,
          status: 'active',
          days: [],
        },
      },
    ])
    vi.mocked(workoutService.getPlans).mockResolvedValue([])
    vi.mocked(workoutService.getPlan).mockImplementation(async ({ id }) => ({
      planId: id,
      creatorStaffId: id === 'plan-pt-1' ? 'staff-1' : null,
      creatorMemberId: id === 'plan-pt-1' ? null : '101',
      creatorType: id === 'plan-pt-1' ? 'staff' : 'member',
      name: id === 'plan-pt-1' ? 'Kế hoạch PT chuyên sâu' : 'Kế hoạch Tự tập Cardio',
      description: null,
      status: 'active',
      createdAt: '2026-10-01T00:00:00.000Z',
      deletedAt: null,
      days: [],
    }))

    render(
      <MemoryRouter>
        <MyPlanPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Kế hoạch PT chuyên sâu')).toBeInTheDocument()
      expect(screen.getByText('Kế hoạch Tự tập Cardio')).toBeInTheDocument()
    })
  })
})
