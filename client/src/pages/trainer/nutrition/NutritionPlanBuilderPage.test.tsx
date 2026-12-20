import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { renderWithQueryClient } from '@/test/query-test-utils'
import type { NutritionPlan } from '@/types/nutrition'
import NutritionPlanBuilderPage from './NutritionPlanBuilderPage'

const mockGetPlan = vi.fn()
const mockAddMeal = vi.fn()
const mockAddMealItem = vi.fn()
const mockCopyDay = vi.fn()

vi.mock('@/services/nutrition.service', () => ({
  default: {
    getPlan: (...args: unknown[]) => mockGetPlan(...args),
    addMeal: (...args: unknown[]) => mockAddMeal(...args),
    updateMeal: vi.fn(),
    deleteMeal: vi.fn(),
    addMealItem: (...args: unknown[]) => mockAddMealItem(...args),
    updateMealItem: vi.fn(),
    deleteMealItem: vi.fn(),
    copyDay: (...args: unknown[]) => mockCopyDay(...args),
    updatePlan: vi.fn(),
    duplicatePlan: vi.fn(),
  },
}))

const sampleWeeklyDraftPlan: NutritionPlan = {
  planId: '77',
  creatorStaffId: '20',
  name: 'Thực đơn Siết mỡ Nháp',
  description: 'Kế hoạch 7 ngày',
  goalType: 'fat_loss',
  scheduleMode: 'weekly',
  targetCalories: 1900,
  targetProteinG: 155,
  targetCarbsG: 195,
  targetFatG: 55,
  targetWaterMl: 2500,
  status: 'draft',
  createdAt: '2026-11-30T00:00:00Z',
  updatedAt: '2026-11-30T00:00:00Z',
  mealsSummary: {
    totalMeals: 2,
    dailyTotals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, mealCount: 0 },
    byDay: {
      '1': { calories: 580, proteinG: 54, carbsG: 58, fatG: 14, mealCount: 1 },
      '3': { calories: 450, proteinG: 40, carbsG: 45, fatG: 10, mealCount: 1 },
    },
  },
  meals: [
    {
      mealId: '101',
      planId: '77',
      dayOfWeek: 1,
      mealType: 'lunch',
      orderIndex: 1,
      name: 'Ức gà áp chảo & cơm gạo lứt',
      portion: '180g Ức gà áp chảo + 150g Cơm gạo lứt',
      calories: 580,
      proteinG: 54,
      carbsG: 58,
      fatG: 14,
      notes: '12:00',
      items: [
        { itemId: '1001', mealId: '101', orderIndex: 1, foodName: 'Ức gà áp chảo', quantity: 180, unit: 'g' },
        { itemId: '1002', mealId: '101', orderIndex: 2, foodName: 'Cơm gạo lứt', quantity: 150, unit: 'g' },
      ],
    },
    {
      mealId: '102',
      planId: '77',
      dayOfWeek: 3,
      mealType: 'breakfast',
      orderIndex: 1,
      name: 'Phở gà ít bánh',
      portion: '150g Ức gà',
      calories: 450,
      proteinG: 40,
      carbsG: 45,
      fatG: 10,
      notes: null,
      items: [
        { itemId: '1003', mealId: '102', orderIndex: 1, foodName: 'Ức gà xé', quantity: 150, unit: 'g' },
      ],
    },
  ],
}

function renderBuilder() {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={['/trainer/nutrition-plans/77/builder']}>
      <Routes>
        <Route path="/trainer/nutrition-plans/:id/builder" element={<NutritionPlanBuilderPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('NutritionPlanBuilderPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetPlan.mockResolvedValue(sampleWeeklyDraftPlan)
    mockAddMeal.mockResolvedValue(sampleWeeklyDraftPlan.meals[0])
    mockAddMealItem.mockResolvedValue({
      itemId: '1099',
      mealId: '101',
      orderIndex: 3,
      foodName: 'Bông cải xanh',
      quantity: 150,
      unit: 'g',
    })
    mockCopyDay.mockResolvedValue(sampleWeeklyDraftPlan)
  })

  it('renders 5 macro stat cards, toggles meta form on draft, switches weekly day cards, and supports inline adding food row', async () => {
    const user = userEvent.setup()
    renderBuilder()

    expect(await screen.findByRole('heading', { name: 'Thực đơn Siết mỡ Nháp', level: 1 })).toBeInTheDocument()
    // 5 StatCards giống /member/nutrition
    expect(screen.getByText('1900 kcal')).toBeInTheDocument()
    expect(screen.getByText('155 g')).toBeInTheDocument()
    expect(screen.getByText('195 g')).toBeInTheDocument()
    expect(screen.getByText('55 g')).toBeInTheDocument()
    expect(screen.getByText('2500 ml')).toBeInTheDocument()

    // Form sửa thông tin ẩn mặc định, bấm "Chỉnh sửa thông tin" để bật/tắt
    expect(screen.queryByLabelText(/Tên giáo án/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Chỉnh sửa thông tin/i }))
    expect(screen.getByLabelText(/Tên giáo án/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Hủy/i }))
    expect(screen.queryByLabelText(/Tên giáo án/i)).not.toBeInTheDocument()

    // Mặc định chọn Thứ 2 -> chỉ thấy bữa ăn Thứ 2, không thấy Thứ 4
    expect(screen.getByText('Ức gà áp chảo')).toBeInTheDocument()
    expect(screen.getByText('180g')).toBeInTheDocument()
    expect(screen.getByText('Cơm gạo lứt')).toBeInTheDocument()
    expect(screen.queryByText('Ức gà xé')).not.toBeInTheDocument()
    expect(screen.getByText('1 bữa · 580 / 1900 kcal')).toBeInTheDocument()

    // Chuyển sang Thứ 4 trên dải 7 thẻ ngày
    await user.click(screen.getByRole('tab', { name: /Thứ 4/i }))
    expect(screen.getByText('Ức gà xé')).toBeInTheDocument()
    expect(screen.queryByText('Ức gà áp chảo')).not.toBeInTheDocument()

    // Quay lại Thứ 2 và thêm nhanh dòng thực phẩm inline
    await user.click(screen.getByRole('tab', { name: /Thứ 2/i }))
    await user.click(screen.getByRole('button', { name: /Thêm thực phẩm/i }))
    await user.type(screen.getByLabelText('Tên thực phẩm'), 'Bông cải xanh')
    const qtyInput = screen.getByLabelText('Khối lượng')
    await user.clear(qtyInput)
    await user.type(qtyInput, '150')
    await user.click(screen.getByRole('button', { name: /Thêm thực phẩm/i }))

    expect(mockAddMealItem).toHaveBeenCalledWith('77', '101', {
      foodName: 'Bông cải xanh',
      quantity: 150,
      unit: 'g',
    })
  })

  it('creates meal with multiple dynamic food rows and optional blank meal name', async () => {
    const user = userEvent.setup()
    renderBuilder()

    expect(await screen.findByRole('heading', { name: 'Thực đơn Siết mỡ Nháp', level: 1 })).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Thứ 2/i }))
    await user.click(screen.getByRole('button', { name: /Thêm bữa ăn/i }))

    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/Tên thực phẩm dòng 1/i), 'Yến mạch')
    const qty1 = within(dialog).getByLabelText(/Khối lượng dòng 1/i)
    await user.clear(qty1)
    await user.type(qty1, '60')

    await user.click(within(dialog).getByRole('button', { name: /Thêm dòng/i }))
    await user.type(within(dialog).getByLabelText(/Tên thực phẩm dòng 2/i), 'Sữa tươi')
    const qty2 = within(dialog).getByLabelText(/Khối lượng dòng 2/i)
    await user.clear(qty2)
    await user.type(qty2, '200')

    await user.click(within(dialog).getByRole('button', { name: /Lưu bữa ăn/i }))

    expect(mockAddMeal).toHaveBeenCalledWith(
      '77',
      expect.objectContaining({
        dayOfWeek: 1,
        name: '',
        items: [
          { orderIndex: 1, foodName: 'Yến mạch', quantity: 60, unit: 'g' },
          { orderIndex: 2, foodName: 'Sữa tươi', quantity: 200, unit: 'g' },
        ],
      })
    )
  })

  it('opens copy day modal, warns when overwriting populated day, and submits targetDays', async () => {
    const user = userEvent.setup()
    renderBuilder()

    expect(await screen.findByRole('heading', { name: 'Thực đơn Siết mỡ Nháp', level: 1 })).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Thứ 2/i }))
    await user.click(screen.getByRole('button', { name: /Sao chép sang ngày khác/i }))

    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByLabelText(/Thứ 4/i))
    expect(within(dialog).getByText(/sẽ bị ghi đè toàn bộ bữa ăn/i)).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /Sao chép thực đơn/i }))
    expect(mockCopyDay).toHaveBeenCalledWith('77', 1, { targetDays: [3] })
  })

  it('hides all edit controls in active read-only mode and hides week strip in daily mode', async () => {
    mockGetPlan.mockResolvedValue({
      ...sampleWeeklyDraftPlan,
      status: 'active',
      scheduleMode: 'daily',
      meals: [
        {
          ...sampleWeeklyDraftPlan.meals[0],
          dayOfWeek: null,
        },
      ],
    })

    renderBuilder()

    expect(await screen.findByRole('heading', { name: 'Thực đơn Siết mỡ Nháp', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('1900 kcal')).toBeInTheDocument()
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Chỉnh sửa thông tin/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Thêm bữa ăn/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Sao chép sang ngày khác/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Thêm thực phẩm/i })).not.toBeInTheDocument()
  })

  it('renders meal card as compact listitem with heading and validates empty inline food form', async () => {
    const user = userEvent.setup()
    renderBuilder()

    const mealHeading = await screen.findByRole('heading', {
      name: 'Ức gà áp chảo & cơm gạo lứt',
      level: 3,
    })
    const mealCard = mealHeading.closest('li')
    expect(mealCard).not.toBeNull()
    expect(within(mealCard!).getByText('580 kcal')).toBeInTheDocument()

    await user.click(within(mealCard!).getByRole('button', { name: /Thêm thực phẩm/i }))
    await user.click(within(mealCard!).getByRole('button', { name: /Thêm thực phẩm/i }))
    expect(within(mealCard!).getByText('Nhập tên thực phẩm và khối lượng > 0')).toBeInTheDocument()
    expect(mockAddMealItem).not.toHaveBeenCalled()
  })
})
