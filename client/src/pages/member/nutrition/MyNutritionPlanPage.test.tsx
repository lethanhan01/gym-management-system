import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { renderWithQueryClient } from '@/test/query-test-utils'
import MyNutritionPlanPage from './MyNutritionPlanPage'

const mockGetProfile = vi.fn()
const mockGetMemberAssignments = vi.fn()
const mockGetActiveConversation = vi.fn()

vi.mock('@/services/member.service', () => ({
  memberService: {
    getProfile: (...args: unknown[]) => mockGetProfile(...args),
  },
}))

vi.mock('@/services/nutrition.service', () => ({
  default: {
    getMemberAssignments: (...args: unknown[]) => mockGetMemberAssignments(...args),
  },
}))

vi.mock('@/services/chat.service', () => ({
  default: {
    getActiveConversation: (...args: unknown[]) => mockGetActiveConversation(...args),
  },
}))

describe('MyNutritionPlanPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetProfile.mockResolvedValue({ memberId: '40', fullName: 'Nguyen Van A' })
  })

  it('shows smart EmptyState CTA based on PT eligibility when no active plan (Q7)', async () => {
    mockGetMemberAssignments.mockResolvedValue([])
    mockGetActiveConversation.mockResolvedValue({ eligibility: 'PT_NOT_SELECTED', conversation: null })

    renderWithQueryClient(
      <MemoryRouter>
        <MyNutritionPlanPage />
      </MemoryRouter>
    )

    expect(await screen.findByText(/Bạn chưa được gán giáo án dinh dưỡng/i)).toBeInTheDocument()
    const cta = await screen.findByRole('link', { name: /Chọn huấn luyện viên PT/i })
    expect(cta).toHaveAttribute('href', '/member/choose-trainer')
  })

  it('renders active weekly nutrition plan macros and switches day tabs', async () => {
    const user = userEvent.setup()
    mockGetActiveConversation.mockResolvedValue({ eligibility: 'READY', conversation: null })
    mockGetMemberAssignments.mockResolvedValue([
      {
        assignmentId: '501',
        memberId: '40',
        planId: '10',
        assignedByStaffId: '20',
        assignedByTrainerName: 'Coach Alex',
        startDate: '2026-11-28',
        status: 'active',
        endedAt: null,
        notes: 'Uống đủ 2.5L nước',
        createdAt: '2026-11-28T00:00:00Z',
        plan: {
          planId: '10',
          creatorStaffId: '20',
          name: 'Thực đơn Giảm mỡ Tuần',
          description: null,
          goalType: 'fat_loss',
          scheduleMode: 'weekly',
          targetCalories: 1900,
          targetProteinG: 150,
          targetCarbsG: 170,
          targetFatG: 55,
          targetWaterMl: 2500,
          status: 'active',
          createdAt: '2026-11-28T00:00:00Z',
          updatedAt: '2026-11-28T00:00:00Z',
          mealsSummary: { totalMeals: 2, dailyTotals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, mealCount: 0 }, byDay: {} },
          meals: [
            {
              mealId: '1',
              planId: '10',
              dayOfWeek: 1,
              mealType: 'breakfast',
              orderIndex: 1,
              name: 'Yến mạch Whey T2',
              portion: '60g Yến mạch + 1 muỗng Whey Protein',
              calories: 450,
              proteinG: 35,
              carbsG: 50,
              fatG: 10,
              notes: null,
              items: [
                {
                  itemId: '101',
                  mealId: '1',
                  orderIndex: 1,
                  foodName: 'Yến mạch cán dẹt',
                  quantity: 60,
                  unit: 'g',
                },
                {
                  itemId: '102',
                  mealId: '1',
                  orderIndex: 2,
                  foodName: 'Whey Protein',
                  quantity: 1,
                  unit: 'muỗng',
                },
              ],
            },
            {
              mealId: '2',
              planId: '10',
              dayOfWeek: 2,
              mealType: 'lunch',
              orderIndex: 1,
              name: 'Ức gà gạo lứt T3',
              portion: '200g',
              calories: 550,
              proteinG: 50,
              carbsG: 55,
              fatG: 12,
              notes: null,
              items: [],
            },
          ],
        },
      },
    ])

    renderWithQueryClient(
      <MemoryRouter>
        <MyNutritionPlanPage />
      </MemoryRouter>
    )

    expect(await screen.findByText('Thực đơn Giảm mỡ Tuần')).toBeInTheDocument()
    expect(screen.getByText('1900 kcal')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'T2' }))
    expect(screen.getByText('Yến mạch Whey T2')).toBeInTheDocument()
    expect(screen.getByText('Yến mạch cán dẹt')).toBeInTheDocument()
    expect(screen.getByText('60g')).toBeInTheDocument()
    expect(screen.getByText('1 muỗng')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'T3' }))
    expect(screen.getByText('Ức gà gạo lứt T3')).toBeInTheDocument()
    expect(screen.getByText('200g')).toBeInTheDocument()
  })
})
