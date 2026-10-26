import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import StaffFeedbackPage from './FeedbackPage'
import { feedbackService } from '@/services/feedback.service'
import type { Feedback } from '@/types/feedback'

vi.mock('@/services/feedback.service', () => ({
  feedbackService: {
    list: vi.fn(),
    updateStatus: vi.fn(),
  },
}))

describe('Staff FeedbackPage Component', () => {
  const mockFeedbacks: Feedback[] = [
    {
      feedbackId: 'fb-001',
      memberId: 'mem-001',
      memberCode: 'MEM001',
      feedbackType: 'facility',
      content: 'Phòng gym rất sạch sẽ nhưng điều hòa hơi lạnh.',
      rating: 4,
      tags: ['DieuHoa', 'SachSe'],
      isAnonymous: false,
      imageUrls: ['https://example.com/gym.jpg'],
      severity: 'medium',
      status: 'open',
      subjectStaffId: null,
      subjectStaffName: null,
      subjectEquipmentId: null,
      subjectEquipmentName: null,
      subjectRoomId: 'room-1',
      subjectRoomName: 'Cardio Room',
      sessionId: null,
      handledByStaffId: null,
      handledAt: null,
      response: null,
      createdAt: '2026-10-10T08:00:00.000Z',
      member: {
        memberId: 'mem-001',
        memberCode: 'MEM001',
        fullName: 'Nguyen Van A',
      },
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(feedbackService.list).mockResolvedValue({
      data: mockFeedbacks,
      total: 1,
    })
  })

  it('TC-STAFF-FB-01: renders feedback header, filters, and list item', async () => {
    render(
      <MemoryRouter>
        <StaffFeedbackPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Phòng gym rất sạch sẽ nhưng điều hòa hơi lạnh.')).toBeInTheDocument()
      expect(screen.getByText('4/5')).toBeInTheDocument()
    })
  })

  it('TC-STAFF-FB-02: opens feedback detail modal when clicking on a card', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <StaffFeedbackPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Phòng gym rất sạch sẽ nhưng điều hòa hơi lạnh.')).toBeInTheDocument()
    })

    const card = screen.getByText('Phòng gym rất sạch sẽ nhưng điều hòa hơi lạnh.').closest('div[role="button"], button, [tabindex="0"]')
    if (card) {
      await user.click(card)
    }

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText('Hình ảnh minh chứng (1)')).toBeInTheDocument()
    })
  })

  it('TC-STAFF-FB-03: submits status update for feedback', async () => {
    const user = userEvent.setup()
    vi.mocked(feedbackService.updateStatus).mockResolvedValue({
      ...mockFeedbacks[0],
      status: 'in_progress',
      response: 'Đã tiếp nhận và sẽ điều chỉnh nhiệt độ.',
    })

    render(
      <MemoryRouter>
        <StaffFeedbackPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Phòng gym rất sạch sẽ nhưng điều hòa hơi lạnh.')).toBeInTheDocument()
    })

    const card = screen.getByText('Phòng gym rất sạch sẽ nhưng điều hòa hơi lạnh.').closest('div[role="button"], button, [tabindex="0"]')
    if (card) {
      await user.click(card)
    }

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    // Find textarea and type response
    const textarea = screen.getByPlaceholderText(/Nhập.*phản hồi/i)
    await user.type(textarea, 'Đã tiếp nhận và sẽ điều chỉnh nhiệt độ.')

    const submitBtn = screen.getByRole('button', { name: /Cập nhật|Lưu/i })
    await user.click(submitBtn)

    await waitFor(() => {
      expect(feedbackService.updateStatus).toHaveBeenCalledWith(
        'fb-001',
        expect.objectContaining({
          status: 'in_progress',
          resolutionNote: 'Đã tiếp nhận và sẽ điều chỉnh nhiệt độ.',
        })
      )
    })
  })
})
