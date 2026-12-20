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

    const monTab = screen.getByRole('tab', { name: /Thứ 2/i })
    expect(monTab).toHaveTextContent('1 bữa')
    expect(monTab).toHaveTextContent('450 kcal')

    const wedTab = screen.getByRole('tab', { name: /Thứ 4/i })
    expect(wedTab).toHaveTextContent('Chưa có bữa')

    await user.click(monTab)
    expect(monTab).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('1 bữa · 450 / 1900 kcal')).toBeInTheDocument()
    expect(screen.getAllByText('P 35g · C 50g · F 10g')).toHaveLength(2)
    expect(screen.getByText('Yến mạch Whey T2')).toBeInTheDocument()
    expect(screen.getByText('Yến mạch cán dẹt')).toBeInTheDocument()
    expect(screen.getByText('60g')).toBeInTheDocument()
    expect(screen.getByText('1 muỗng')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Thứ 3/i }))
    expect(screen.getByText('1 bữa · 550 / 1900 kcal')).toBeInTheDocument()
    expect(screen.getAllByText('P 50g · C 55g · F 12g')).toHaveLength(2)
    expect(screen.getByText('Ức gà gạo lứt T3')).toBeInTheDocument()
    expect(screen.getByText('200g')).toBeInTheDocument()

    await user.click(wedTab)
    expect(screen.getByText('Chưa có bữa ăn nào cho ngày này.')).toBeInTheDocument()
    expect(screen.queryByText(/0 bữa/)).not.toBeInTheDocument()

    // Bấm nút Hôm nay trên thanh lịch tuần để quay về ngày hôm nay
    await user.click(screen.getByRole('button', { name: 'Hôm nay' }))
    const todayTabs = screen.getAllByRole('tab').filter((el) => el.getAttribute('aria-selected') === 'true')
    expect(todayTabs).toHaveLength(1)
    expect(todayTabs[0]).toHaveTextContent('Hôm nay')
  })

  it('renders daily schedule without weekday tabs, omits target when null, and preserves meal notes tooltip', async () => {
    mockGetActiveConversation.mockResolvedValue({ eligibility: 'READY', conversation: null })
    mockGetMemberAssignments.mockResolvedValue([
      {
        assignmentId: '502',
        memberId: '40',
        planId: '11',
        assignedByStaffId: '20',
        assignedByTrainerName: 'Coach Alex',
        startDate: '2026-11-28',
        status: 'active',
        endedAt: null,
        notes: null,
        createdAt: '2026-11-28T00:00:00Z',
        plan: {
          planId: '11',
          creatorStaffId: '20',
          name: 'Thực đơn Hằng ngày',
          description: null,
          goalType: 'maintenance',
          scheduleMode: 'daily',
          targetCalories: null,
          targetProteinG: null,
          targetCarbsG: null,
          targetFatG: null,
          targetWaterMl: 2000,
          status: 'active',
          createdAt: '2026-11-28T00:00:00Z',
          updatedAt: '2026-11-28T00:00:00Z',
          mealsSummary: {
            totalMeals: 2,
            dailyTotals: { calories: 750, proteinG: 65, carbsG: 80, fatG: 18, mealCount: 2 },
            byDay: {},
          },
          meals: [
            {
              mealId: '11',
              planId: '11',
              dayOfWeek: null,
              mealType: 'breakfast',
              orderIndex: 1,
              name: 'Trứng ốp la bánh mì',
              portion: null,
              calories: 450,
              proteinG: 35,
              carbsG: 45,
              fatG: 12,
              notes: '07:30 - Ghi chú chi tiết của PT cho bữa sáng',
              items: [
                {
                  itemId: '201',
                  mealId: '11',
                  orderIndex: 1,
                  foodName: 'Trứng gà',
                  quantity: 2,
                  unit: 'quả',
                },
              ],
            },
            {
              mealId: '12',
              planId: '11',
              dayOfWeek: null,
              mealType: 'post_workout',
              orderIndex: 2,
              name: 'Whey phục hồi',
              portion: null,
              calories: 300,
              proteinG: 30,
              carbsG: 35,
              fatG: 6,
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

    expect(await screen.findByText('Thực đơn Hằng ngày')).toBeInTheDocument()
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(screen.getByText('2 bữa · 750 kcal')).toBeInTheDocument()
    expect(screen.getByText('P 65g · C 80g · F 18g')).toBeInTheDocument()

    const noteEl = screen.getByText('07:30 - Ghi chú chi tiết của PT cho bữa sáng')
    expect(noteEl).toHaveAttribute('title', '07:30 - Ghi chú chi tiết của PT cho bữa sáng')
    expect(noteEl).toHaveClass('md:line-clamp-2')
  })
})
