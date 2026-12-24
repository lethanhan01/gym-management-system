import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithQueryClient } from '@/test/query-test-utils'
import type { NutritionPlan } from '@/types/nutrition'
import { AssignNutritionModal } from './AssignNutritionModal'

const mockAssignPlan = vi.fn()
const mockToastSuccess = vi.fn()
const mockToastError = vi.fn()

vi.mock('@/services/nutrition.service', () => ({
  default: {
    assignPlan: (...args: unknown[]) => mockAssignPlan(...args),
  },
}))

vi.mock('@/lib/toast', () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}))

const samplePlan: NutritionPlan = {
  planId: '10',
  creatorStaffId: '20',
  name: 'Thực đơn 1800 kcal',
  description: null,
  goalType: 'fat_loss',
  scheduleMode: 'daily',
  targetCalories: 1800,
  targetProteinG: 140,
  targetCarbsG: 160,
  targetFatG: 50,
  targetWaterMl: 2500,
  status: 'active',
  createdAt: '2026-11-28T00:00:00Z',
  updatedAt: '2026-11-28T00:00:00Z',
  meals: [],
  mealsSummary: {
    totalMeals: 0,
    dailyTotals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, mealCount: 0 },
    byDay: {},
  },
}

describe('AssignNutritionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uses system DatePickerInput, blocks empty startDate, and submits valid ISO date', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    mockAssignPlan.mockResolvedValue({ lineDeliveryStatus: 'sent' })

    renderWithQueryClient(
      <AssignNutritionModal
        open
        plan={samplePlan}
        fixedMemberId="40"
        fixedMemberName="Nguyen Van A"
        onClose={onClose}
      />
    )

    const dateInput = screen.getByRole('textbox', { name: /Ngày bắt đầu/i })
    expect(dateInput).toHaveAttribute('type', 'text')

    await user.clear(dateInput)
    await user.click(screen.getByRole('button', { name: /Gán học viên/i }))
    expect(await screen.findByText(/Vui lòng chọn ngày bắt đầu/i)).toBeInTheDocument()
    expect(mockAssignPlan).not.toHaveBeenCalled()

    await user.type(dateInput, '15/01/2027')
    await user.click(screen.getByRole('button', { name: /Gán học viên/i }))

    await waitFor(() => {
      expect(mockAssignPlan).toHaveBeenCalledWith('40', {
        planId: '10',
        startDate: '2027-01-15',
        notes: undefined,
      })
    })
    expect(mockToastSuccess).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })
})
