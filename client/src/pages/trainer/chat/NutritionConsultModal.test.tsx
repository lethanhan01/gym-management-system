import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithQueryClient } from '@/test/query-test-utils'
import { NutritionConsultModal } from './NutritionConsultModal'

const mockGetProgress = vi.fn()
const mockGetMemberAssignments = vi.fn()
const mockGetPlans = vi.fn()
const mockSendConsultation = vi.fn()
const mockHandleIncomingMessage = vi.fn()
const mockToastSuccess = vi.fn()
const mockToastInfo = vi.fn()

vi.mock('@/services/member.service', () => ({
  memberService: {
    getProgress: (...args: unknown[]) => mockGetProgress(...args),
  },
}))

vi.mock('@/services/nutrition.service', () => ({
  default: {
    getMemberAssignments: (...args: unknown[]) => mockGetMemberAssignments(...args),
    getPlans: (...args: unknown[]) => mockGetPlans(...args),
    sendConsultation: (...args: unknown[]) => mockSendConsultation(...args),
  },
}))

vi.mock('@/stores/chat.store', () => ({
  useChatStore: {
    getState: () => ({
      handleIncomingMessage: mockHandleIncomingMessage,
    }),
  },
}))

vi.mock('@/lib/toast', () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    info: (...args: unknown[]) => mockToastInfo(...args),
    error: vi.fn(),
  },
}))

describe('NutritionConsultModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetProgress.mockResolvedValue([
      {
        progressId: '1',
        weight: '72.5',
        height: '175',
        bmi: '23.7',
        goal: 'Giảm mỡ',
        recordedAt: '2026-11-28T00:00:00Z',
      },
    ])
    mockGetMemberAssignments.mockResolvedValue([])
    mockGetPlans.mockResolvedValue([
      {
        planId: '10',
        name: 'Thực đơn 1800 kcal',
        status: 'active',
        targetCalories: 1800,
        meals: [],
        mealsSummary: { totalMeals: 3, dailyTotals: { calories: 1800, proteinG: 140, carbsG: 160, fatG: 50, mealCount: 3 }, byDay: {} },
      },
    ])
  })

  it('displays latest student BMI/goal and validates required advice fields', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <NutritionConsultModal open memberId="40" memberName="Nguyen Van A" onClose={() => {}} />
    )

    expect(await screen.findByText(/BMI: 23.7/i)).toBeInTheDocument()
    expect(screen.getByText(/Giảm mỡ/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Gửi thẻ tư vấn/i }))
    expect(await screen.findByText(/Vui lòng nhập chủ đề tư vấn/i)).toBeInTheDocument()
    expect(mockSendConsultation).not.toHaveBeenCalled()
  })

  it('submits advice consultation and displays LINE delivery toast', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    mockSendConsultation.mockResolvedValue({
      message: {
        messageId: '999',
        conversationId: '55',
        senderUserId: '10',
        senderName: 'Coach Alex',
        senderAvatarUrl: null,
        isSender: true,
        messageType: 'flex',
        content: '[RoGym] Tư vấn',
        attachmentUrl: null,
        createdAt: '2026-11-28T10:00:00Z',
      },
      lineDeliveryStatus: 'not_linked',
    })

    renderWithQueryClient(
      <NutritionConsultModal open memberId="40" memberName="Nguyen Van A" onClose={onClose} />
    )

    await user.type(screen.getByLabelText(/Chủ đề tư vấn/i), 'Bổ sung đạm')
    await user.type(screen.getByLabelText(/Lời khuyên chi tiết/i), 'Ăn thêm ức gà sau tập')
    await user.click(screen.getByRole('button', { name: /Gửi thẻ tư vấn/i }))

    await waitFor(() => {
      expect(mockSendConsultation).toHaveBeenCalledWith(
        expect.objectContaining({
          memberId: '40',
          mode: 'advice',
          topic: 'Bổ sung đạm',
          advice: 'Ăn thêm ức gà sau tập',
        })
      )
    })
    expect(mockHandleIncomingMessage).toHaveBeenCalled()
    expect(mockToastInfo).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it('shows empty state with assign redirect on meal tab when member has no active nutrition plan', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <NutritionConsultModal open memberId="40" memberName="Nguyen Van A" onClose={() => {}} />
    )

    await user.click(screen.getByRole('tab', { name: /Gửi bữa ăn/i }))
    expect(
      await screen.findByText(/Học viên chưa được gán giáo án dinh dưỡng đang hoạt động/i)
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Gửi thẻ tư vấn/i })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Chuyển sang gán giáo án/i }))
    expect(screen.getByText(/Chọn giáo án dinh dưỡng/i)).toBeInTheDocument()
  })

  it('pre-fills meal notes, previews items, and submits mode="meal" from active plan', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    mockGetMemberAssignments.mockResolvedValue([
      {
        assignmentId: '1',
        memberId: '40',
        planId: '10',
        assignedByStaffId: '20',
        assignedByTrainerName: 'Coach Alex',
        startDate: '2026-11-28',
        status: 'active',
        endedAt: null,
        notes: null,
        createdAt: '2026-11-28T00:00:00Z',
        plan: {
          planId: '10',
          creatorStaffId: '20',
          name: 'Thực đơn Tăng cơ',
          description: null,
          goalType: 'muscle_gain',
          scheduleMode: 'daily',
          targetCalories: 2600,
          targetProteinG: 180,
          targetCarbsG: 300,
          targetFatG: 75,
          targetWaterMl: 3000,
          status: 'active',
          createdAt: '2026-11-28T00:00:00Z',
          updatedAt: '2026-11-28T00:00:00Z',
          meals: [
            {
              mealId: '201',
              planId: '10',
              dayOfWeek: null,
              mealType: 'breakfast',
              orderIndex: 1,
              name: 'Yến mạch sữa tươi',
              portion: '60g yến mạch',
              calories: 460,
              proteinG: 28,
              carbsG: 52,
              fatG: 15,
              notes: '07:00 – Ăn nóng',
              items: [
                {
                  itemId: '1',
                  mealId: '201',
                  orderIndex: 1,
                  foodName: 'Yến mạch cán dẹt',
                  quantity: 60,
                  unit: 'g',
                },
              ],
            },
          ],
          mealsSummary: {
            totalMeals: 1,
            dailyTotals: { calories: 460, proteinG: 28, carbsG: 52, fatG: 15, mealCount: 1 },
            byDay: {},
          },
        },
      },
    ])
    mockSendConsultation.mockResolvedValue({
      message: {
        messageId: '1001',
        conversationId: '55',
        senderUserId: '10',
        senderName: 'Coach Alex',
        senderAvatarUrl: null,
        isSender: true,
        messageType: 'flex',
        content: '[RoGym] Bữa sáng: Yến mạch sữa tươi',
        attachmentUrl: null,
        createdAt: '2026-11-30T07:00:00Z',
      },
      lineDeliveryStatus: 'sent',
    })

    renderWithQueryClient(
      <NutritionConsultModal open memberId="40" memberName="Nguyen Van A" onClose={onClose} />
    )

    await user.click(screen.getByRole('tab', { name: /Gửi bữa ăn/i }))
    expect(await screen.findByText(/1\. Yến mạch cán dẹt/i)).toBeInTheDocument()
    const notesBox = screen.getByLabelText(/Ghi chú chế biến/i)
    expect(notesBox).toHaveValue('07:00 – Ăn nóng')

    await user.clear(notesBox)
    await user.type(notesBox, 'Nhớ uống thêm 300ml nước')
    await user.click(screen.getByRole('button', { name: /Gửi thẻ tư vấn/i }))

    await waitFor(() => {
      expect(mockSendConsultation).toHaveBeenCalledWith(
        expect.objectContaining({
          memberId: '40',
          mode: 'meal',
          mealId: '201',
          notes: 'Nhớ uống thêm 300ml nước',
        })
      )
    })
    expect(mockToastSuccess).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it('uses system DatePickerInput and validates required startDate when assigning plan', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <NutritionConsultModal open memberId="40" memberName="Nguyen Van A" onClose={() => {}} />
    )

    await user.click(screen.getByRole('tab', { name: /Chia sẻ \/ Gán giáo án/i }))
    await user.click(screen.getByRole('checkbox', { name: /Đồng thời gán giáo án/i }))

    const dateInput = screen.getByRole('textbox', { name: /Ngày bắt đầu áp dụng/i })
    expect(dateInput).toHaveAttribute('type', 'text')

    await user.clear(dateInput)
    await user.click(screen.getByRole('button', { name: /Gửi thẻ tư vấn/i }))

    expect(await screen.findByText(/Vui lòng chọn ngày bắt đầu áp dụng/i)).toBeInTheDocument()
    expect(mockSendConsultation).not.toHaveBeenCalled()
  })
})
