import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SessionDetailModal } from './SessionDetailModal'
import { trainingSessionService } from '@/services/training-session.service'
import type { TrainingSessionDetail } from '@/types/training-session'
import { facilityService } from '@/services/facility.service'
import type { GymRoom } from '@/types/facility'

vi.mock('@/services/training-session.service', () => ({
  trainingSessionService: {
    getSession: vi.fn(),
    updateSessionStatus: vi.fn(),
    updateSession: vi.fn(),
    cancelSession: vi.fn(),
  },
}))

vi.mock('@/services/facility.service', () => ({
  facilityService: {
    listRooms: vi.fn(),
  },
}))

const mockSession: TrainingSessionDetail = {
  sessionId: 'sess-100',
  memberId: 'mem-1',
  memberName: 'Nguyễn Văn A',
  trainerStaffId: 'staff-1',
  trainerName: 'HLV Trưởng Tuấn',
  roomId: 'room-1',
  roomName: 'Phòng Tập A',
  assignmentId: 'assign-1',
  planDayId: 'day-1',
  workoutPlan: {
    planId: 'plan-1',
    name: 'Kế hoạch Hypertrophy',
    description: 'Tập trung cơ ngực',
    status: 'active',
  },
  planDay: {
    planDayId: 'day-1',
    planId: 'plan-1',
    dayNumber: 1,
    weekNumber: 1,
    dayOfWeek: 2,
    name: 'Buổi ngực & tay sau',
    notes: 'Khởi động kỹ',
  },
  startTime: '2026-12-01T08:00:00.000Z',
  endTime: '2026-12-01T09:00:00.000Z',
  status: 'scheduled',
  attendanceLogs: [],
}

const mockRooms: GymRoom[] = [
  { roomId: 'room-1', name: 'Phòng Tập A', roomCode: 'R1', capacity: 10, roomType: 'gym', description: null },
  { roomId: 'room-2', name: 'Phòng Tập B', roomCode: 'R2', capacity: 15, roomType: 'cardio', description: null },
]

describe('SessionDetailModal Component', () => {
  const onClose = vi.fn()
  const onUpdate = vi.fn()

  beforeEach(() => {
    // Khóa mốc thời gian hệ thống trước mockSession.startTime để đảm bảo tính tất định
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date('2026-11-20T08:00:00.000Z'))
    vi.clearAllMocks()
    vi.mocked(trainingSessionService.getSession).mockResolvedValue({ ...mockSession })
    vi.mocked(facilityService.listRooms).mockResolvedValue(mockRooms)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders loading initially and displays session detail on success', async () => {
    render(<SessionDetailModal sessionId="sess-100" onClose={onClose} onUpdate={onUpdate} />)

    expect(trainingSessionService.getSession).toHaveBeenCalledWith({ id: 'sess-100' })

    await waitFor(() => {
      expect(screen.getAllByText('Nguyễn Văn A').length).toBeGreaterThanOrEqual(1)
    })
    expect(screen.getByText('Phòng Tập A')).toBeInTheDocument()
  })

  it('calls onClose when clicking close button in header', async () => {
    render(<SessionDetailModal sessionId="sess-100" onClose={onClose} onUpdate={onUpdate} />)

    await waitFor(() => {
      expect(screen.getAllByText('Nguyễn Văn A').length).toBeGreaterThanOrEqual(1)
    })

    const closeBtn = screen.getByRole('button', { name: 'Đóng' })
    fireEvent.click(closeBtn)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('switches to status-confirm mode and confirms starting session', async () => {
    vi.mocked(trainingSessionService.updateSessionStatus).mockResolvedValue({
      ...mockSession,
      status: 'in_progress',
    })

    render(<SessionDetailModal sessionId="sess-100" onClose={onClose} onUpdate={onUpdate} />)

    await waitFor(() => {
      expect(screen.getAllByText('Nguyễn Văn A').length).toBeGreaterThanOrEqual(1)
    })

    // 1. Click button "Bắt đầu"
    const startBtn = screen.getByRole('button', { name: 'Bắt đầu' })
    fireEvent.click(startBtn)

    // 2. Expect confirm button visible
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Xác nhận bắt đầu' })).toBeInTheDocument()
    })

    // 3. Click "Xác nhận bắt đầu"
    const confirmStartBtn = screen.getByRole('button', { name: 'Xác nhận bắt đầu' })
    await act(async () => {
      fireEvent.click(confirmStartBtn)
    })

    expect(trainingSessionService.updateSessionStatus).toHaveBeenCalledWith('sess-100', 'in_progress')
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('switches to cancel mode and cancels session with reason', async () => {
    vi.mocked(trainingSessionService.cancelSession).mockResolvedValue(undefined)

    render(<SessionDetailModal sessionId="sess-100" onClose={onClose} onUpdate={onUpdate} />)

    await waitFor(() => {
      expect(screen.getAllByText('Nguyễn Văn A').length).toBeGreaterThanOrEqual(1)
    })

    // 1. Click button "Hủy buổi"
    const cancelModalBtn = screen.getByRole('button', { name: 'Hủy buổi' })
    fireEvent.click(cancelModalBtn)

    // 2. Expect reason textarea and confirm cancel button
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Xác nhận hủy' })).toBeInTheDocument()
    })

    const reasonInput = screen.getByRole('textbox')
    fireEvent.change(reasonInput, { target: { value: 'Bận đột xuất' } })

    // 3. Click Confirm cancel
    const confirmCancelBtn = screen.getByRole('button', { name: 'Xác nhận hủy' })
    await act(async () => {
      fireEvent.click(confirmCancelBtn)
    })

    expect(trainingSessionService.cancelSession).toHaveBeenCalledWith('sess-100', 'Bận đột xuất')
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('enters edit mode, modifies form and saves successfully', async () => {
    vi.mocked(trainingSessionService.updateSession).mockResolvedValue({ ...mockSession })

    const { container } = render(<SessionDetailModal sessionId="sess-100" onClose={onClose} onUpdate={onUpdate} />)

    await waitFor(() => {
      expect(screen.getAllByText('Nguyễn Văn A').length).toBeGreaterThanOrEqual(1)
    })

    // 1. Click button "Chỉnh sửa"
    const editBtn = screen.getByRole('button', { name: 'Chỉnh sửa' })
    fireEvent.click(editBtn)

    // 2. Expect save button
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toBeInTheDocument()
    })

    // 3. Submit form (direct form submit or click)
    const formElement = container.querySelector('#session-edit-form')!
    await act(async () => {
      fireEvent.submit(formElement)
    })

    expect(trainingSessionService.updateSession).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })
})
