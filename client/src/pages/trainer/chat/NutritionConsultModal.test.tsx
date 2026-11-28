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
})
