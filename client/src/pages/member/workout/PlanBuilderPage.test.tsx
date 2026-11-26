import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MemberPlanBuilderPage from './PlanBuilderPage'
import workoutService from '@/services/workout.service'
import type { WorkoutPlan } from '@/types/workout'

vi.mock('@/services/workout.service', () => ({
  default: {
    getPlan: vi.fn(),
    getSuggestedPlans: vi.fn(),
    getAssignments: vi.fn(),
    createPlan: vi.fn(),
    updatePlan: vi.fn(),
    assignPlan: vi.fn(),
    addPlanDay: vi.fn(),
    deletePlanDay: vi.fn(),
    addPlanExercise: vi.fn(),
    deletePlanExercise: vi.fn(),
  },
}))

vi.mock('@/stores/authStore', () => ({
  useAuthStore: vi.fn((selector) =>
    selector({
      user: { memberId: '10' },
    })
  ),
}))

// Mock ExerciseSearchPicker and ExerciseTargetFields to keep test focused on page flow
vi.mock('@/components/workout/ExerciseSearchPicker', () => ({
  ExerciseSearchPicker: ({ onSelectExercise }: { onSelectExercise: (ex: unknown) => void }) => (
    <button
      type="button"
      data-testid="mock-exercise-picker"
      onClick={() =>
        onSelectExercise({
          exerciseId: 101,
          name: 'Bench Press',
          bodyPart: { name: 'Chest' },
        })
      }
    >
      Select Bench Press
    </button>
  ),
}))

const mockSuggestedPlan: WorkoutPlan = {
  planId: 'plan-pt-1',
  name: 'Giáo án mẫu Hypertrophy',
  description: 'Giáo án tăng cơ toàn thân do PT thiết kế',
  status: 'active',
  creatorType: 'staff',
  creatorStaffId: 'staff-1',
  creatorMemberId: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  deletedAt: null,
  days: [
    {
      planDayId: 'day-pt-1',
      planId: 'plan-pt-1',
      weekNumber: 1,
      dayOfWeek: 1,
      dayNumber: 1,
      name: 'Ngực & Tay sau',
      notes: null,
      exercises: [
        {
          planExerciseId: 'ex-pt-1',
          planDayId: 'day-pt-1',
          exerciseId: '101',
          orderIndex: 0,
          targetSets: 3,
          targetReps: 10,
          targetDurationSec: null,
          targetWeightKg: '60',
          restSeconds: 90,
          notes: null,
          exercise: {
            exerciseId: '101',
            name: 'Bench Press',
            bodyPartId: 1,
            targetMuscleId: null,
            equipmentId: null,
            description: null,
            instructions: null,
            gifUrl: null,
            createdByStaffId: null,
            createdAt: '2026-01-01T00:00:00.000Z',
            deletedAt: null,
            bodyPart: { bodyPartId: 1, name: 'Chest' },
          },
        },
      ],
    },
  ],
}

const mockExistingPlan: WorkoutPlan = {
  planId: 'plan-123',
  name: 'Giáo án cá nhân 2026',
  description: 'Tập 3 buổi 1 tuần',
  status: 'draft',
  creatorType: 'member',
  creatorStaffId: null,
  creatorMemberId: '10',
  createdAt: '2026-01-01T00:00:00.000Z',
  deletedAt: null,
  days: [
    {
      planDayId: 'day-1',
      planId: 'plan-123',
      weekNumber: 1,
      dayOfWeek: 1,
      dayNumber: 1,
      name: 'Thân trên',
      notes: null,
      exercises: [],
    },
  ],
}

function renderPlanBuilder(initialPath = '/member/workout/plans/new') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/member/workout/plans/new" element={<MemberPlanBuilderPage />} />
        <Route path="/member/workout/plans/builder/:planId" element={<MemberPlanBuilderPage />} />
        <Route
          path="/member/workout/plan"
          element={<div data-testid="plan-list-page">Plan List</div>}
        />
      </Routes>
    </MemoryRouter>
  )
}

describe('MemberPlanBuilderPage', () => {
  const user = userEvent.setup()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(workoutService.getSuggestedPlans).mockResolvedValue([mockSuggestedPlan])
    vi.mocked(workoutService.getAssignments).mockResolvedValue([])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders create plan name phase with accessible form (noValidate, aria-label) and loads suggested plans', async () => {
    renderPlanBuilder()

    // Form primitive assertion
    const form = screen.getByRole('form', { name: /tạo giáo án mới/i })
    expect(form).toBeInTheDocument()
    expect(form).toHaveAttribute('noValidate')

    // Form inputs
    expect(screen.getByPlaceholderText(/VD: Giảm mỡ/i)).toBeInTheDocument()
    expect(await screen.findByText('Giáo án mẫu Hypertrophy')).toBeInTheDocument()
  })

  it('toggles detail accordion on suggested plan card via Button variant="plain"', async () => {
    renderPlanBuilder()

    await waitFor(() => {
      expect(screen.getByText('Giáo án mẫu Hypertrophy')).toBeInTheDocument()
    })

    // Click toggle detail button
    const toggleButton = screen.getByRole('button', { name: /xem chi tiết ngày tập/i })
    expect(toggleButton).toBeInTheDocument()

    await user.click(toggleButton)

    // Expanded detail should show day and exercise name
    expect(await screen.findByText(/ngực & tay sau/i)).toBeInTheDocument()
    expect(screen.getByText('Bench Press')).toBeInTheDocument()

    // Click again to hide
    const hideButton = screen.getByRole('button', { name: /ẩn chi tiết/i })
    await user.click(hideButton)
    expect(screen.queryByText('Bench Press')).not.toBeInTheDocument()
  })

  it('submits name phase form and transitions to build phase', async () => {
    vi.mocked(workoutService.createPlan).mockResolvedValue(mockExistingPlan)

    renderPlanBuilder()

    const nameInput = screen.getByPlaceholderText(/VD: Giảm mỡ/i)
    await user.type(nameInput, 'Giáo án mới 2026')

    const submitBtn = screen.getByRole('button', { name: /tiếp theo/i })
    expect(submitBtn).toBeEnabled()

    await user.click(submitBtn)

    await waitFor(() => {
      expect(workoutService.createPlan).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Giáo án mới 2026',
        })
      )
    })

    // Now in build phase
    expect(await screen.findByText('Giáo án cá nhân 2026')).toBeInTheDocument()
  })

  it('renders edit mode in build phase, allows opening AddExerciseForm and AddDayForm with proper Form semantics', async () => {
    vi.mocked(workoutService.getPlan).mockResolvedValue(mockExistingPlan)

    renderPlanBuilder('/member/workout/plans/builder/plan-123')

    await waitFor(() => {
      expect(workoutService.getPlan).toHaveBeenCalledWith({ id: 'plan-123' })
    })

    expect(await screen.findByText('Giáo án cá nhân 2026')).toBeInTheDocument()
    expect(screen.getByText(/thân trên/i)).toBeInTheDocument()

    // 1. Open AddExerciseForm
    const addExerciseBtn = screen.getByRole('button', { name: /\+ thêm bài tập/i })
    await user.click(addExerciseBtn)

    const addExForm = screen.getByRole('form', { name: /thêm bài tập vào buổi/i })
    expect(addExForm).toBeInTheDocument()
    expect(addExForm).toHaveAttribute('noValidate')

    // Close AddExerciseForm
    const cancelExBtn = screen.getByRole('button', { name: 'Hủy' })
    await user.click(cancelExBtn)
    expect(screen.queryByRole('form', { name: /thêm bài tập vào buổi/i })).not.toBeInTheDocument()

    // 2. Open AddDayForm
    const addDayBtn = screen.getByRole('button', { name: /\+ thêm ngày tập/i })
    await user.click(addDayBtn)

    const addDayForm = screen.getByRole('form', { name: /thêm ngày tập mới/i })
    expect(addDayForm).toBeInTheDocument()
    expect(addDayForm).toHaveAttribute('noValidate')

    // Cancel AddDayForm
    const cancelDayBtn = screen.getByRole('button', { name: 'Hủy' })
    await user.click(cancelDayBtn)
    expect(screen.queryByRole('form', { name: /thêm ngày tập mới/i })).not.toBeInTheDocument()
  })
})
