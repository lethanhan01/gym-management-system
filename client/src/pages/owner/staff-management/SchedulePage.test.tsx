import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import i18n from '@/lib/i18n'
import OwnerSchedulePage from './SchedulePage'
import { staffService } from '@/services/staff.service'
import type { ScheduleWithStaff, StaffProfile } from '@/types/staff'
import { toScheduleISODate, getScheduleMonthRange } from '@/utils/staff-schedule-calendar'
import { toast } from '@/lib/toast'

vi.mock('@/services/staff.service', () => ({
  staffService: {
    getAllSchedules: vi.fn(),
    list: vi.fn(),
    createSchedules: vi.fn(),
    deleteSchedule: vi.fn(),
  },
}))

vi.mock('@/lib/toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const translate = i18n.t.bind(i18n) as unknown as (key: string, opts?: Record<string, unknown>) => string
const tOwner = (key: string, opts?: Record<string, unknown>) => translate(`owner:${key}`, opts)
const tCommon = (key: string) => translate(`common:${key}`)

const today = new Date()
const todayDay = String(today.getDate())
const todayISODate = toScheduleISODate(today)
const { monthStart, monthEnd } = getScheduleMonthRange(0)

const mockStaffA: StaffProfile = {
  staffId: 's1',
  userId: 'u1',
  staffCode: 'STF001',
  fullName: 'Nguyen Van A',
  position: 'staff',
  email: 'a@gym.local',
  phone: '0901234567',
  status: 'active',
}

const mockStaffB: StaffProfile = {
  staffId: 's2',
  userId: 'u2',
  staffCode: 'STF002',
  fullName: 'Tran Thi B',
  position: 'staff',
  email: 'b@gym.local',
  phone: '0907654321',
  status: 'active',
}

const mockSchedule1: ScheduleWithStaff = {
  scheduleId: 'sch-1',
  staffId: 's1',
  staffCode: 'STF001',
  fullName: 'Nguyen Van A',
  shift: 'morning',
  workDate: todayISODate,
}

describe('OwnerSchedulePage', () => {
  beforeEach(() => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn()
    window.HTMLElement.prototype.hasPointerCapture = vi.fn(() => false)
    window.HTMLElement.prototype.releasePointerCapture = vi.fn()
    vi.clearAllMocks()

    vi.mocked(staffService.getAllSchedules).mockResolvedValue([mockSchedule1])
    vi.mocked(staffService.list).mockResolvedValue({
      data: [mockStaffA, mockStaffB],
      total: 2,
    })
    vi.mocked(staffService.createSchedules).mockResolvedValue({ created: 1 })
    vi.mocked(staffService.deleteSchedule).mockResolvedValue(undefined)
  })

  function selectToday() {
    const dayEl = screen.getByText(todayDay)
    const btn = dayEl.closest('button')
    if (!btn) throw new Error(`Day button for ${todayDay} not found`)
    fireEvent.click(btn)
  }

  it('renders the schedule page with calendar, fetches schedules and staff', async () => {
    render(<OwnerSchedulePage />)

    expect(await screen.findByText(tOwner('staffManagement.schedule.title'))).toBeInTheDocument()
    expect(staffService.getAllSchedules).toHaveBeenCalledWith({ from: monthStart, to: monthEnd })
    expect(staffService.list).toHaveBeenCalledWith({ pageSize: 200, position: 'staff' })

    // Click today
    selectToday()

    // Nguyen Van A should be displayed under morning shift
    expect(await screen.findByText('Nguyen Van A')).toBeInTheDocument()
    expect(screen.getByText('STF001')).toBeInTheDocument()
  })

  it('filters available staff when adding schedule so already assigned staff in that shift is excluded', async () => {
    render(<OwnerSchedulePage />)
    await screen.findByText(tOwner('staffManagement.schedule.title'))

    // Select today
    selectToday()

    // Click Add button in headerAction
    const addButtons = screen.getAllByRole('button', { name: new RegExp(tCommon('button.add'), 'i') })
    fireEvent.click(addButtons[0])

    // Modal opens, default shift is 'morning'
    // In morning shift, Nguyen Van A (s1) is already assigned, only Tran Thi B should be in select
    expect(screen.getByText(/Tran Thi B/)).toBeInTheDocument()
    expect(screen.queryByText(/Nguyen Van A \(STF001\)/)).not.toBeInTheDocument()

    // Cancel modal
    fireEvent.click(screen.getByRole('button', { name: tCommon('button.cancel') }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('successfully submits the add schedule modal and refreshes schedules', async () => {
    render(<OwnerSchedulePage />)
    await screen.findByText(tOwner('staffManagement.schedule.title'))

    // Select today
    selectToday()

    // Click header add button
    const addButtons = screen.getAllByRole('button', { name: new RegExp(tCommon('button.add'), 'i') })
    fireEvent.click(addButtons[0])

    // Select Tran Thi B via Radix Select
    const selects = screen.getAllByRole('combobox')
    const staffTrigger = selects[1]
    fireEvent.click(staffTrigger)
    const option = await screen.findByRole('option', { name: /Tran Thi B/ })
    fireEvent.click(option)

    // Verify submit button is now enabled
    const modal = screen.getByRole('dialog')
    const submitBtn = within(modal).getByRole('button', { name: tCommon('button.add') })
    expect(submitBtn).not.toBeDisabled()

    // Submit form
    const form = document.getElementById('add-schedule-form')
    if (!form) throw new Error('add-schedule-form not found')
    fireEvent.submit(form)

    await waitFor(() => {
      expect(staffService.createSchedules).toHaveBeenCalledWith('s2', [
        { shift: 'morning', workDate: todayISODate },
      ])
    })

    // getAllSchedules should be called again to refresh
    expect(staffService.getAllSchedules).toHaveBeenCalledTimes(2)
  })

  it('deletes a schedule when clicking delete button on calendar entry', async () => {
    render(<OwnerSchedulePage />)
    await screen.findByText(tOwner('staffManagement.schedule.title'))

    // Select today
    selectToday()

    expect(await screen.findByText('Nguyen Van A')).toBeInTheDocument()

    const deleteBtn = screen.getByRole('button', {
      name: tOwner('staffManagement.schedule.removeAriaLabel', { name: 'Nguyen Van A' }),
    })
    fireEvent.click(deleteBtn)

    await waitFor(() => {
      expect(staffService.deleteSchedule).toHaveBeenCalledWith('s1', 'sch-1')
    })

    // Entry should be removed from view
    await waitFor(() => {
      expect(screen.queryByText('Nguyen Van A')).not.toBeInTheDocument()
    })
  })

  it('shows toast error when delete schedule fails', async () => {
    vi.mocked(staffService.deleteSchedule).mockRejectedValueOnce(new Error('Network error'))

    render(<OwnerSchedulePage />)
    await screen.findByText(tOwner('staffManagement.schedule.title'))

    // Select today
    selectToday()

    const deleteBtn = await screen.findByRole('button', {
      name: tOwner('staffManagement.schedule.removeAriaLabel', { name: 'Nguyen Van A' }),
    })
    fireEvent.click(deleteBtn)

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled()
    })
  })

  it('renders error state and retries loading when retry button is clicked', async () => {
    vi.mocked(staffService.getAllSchedules).mockRejectedValueOnce(new Error('Boom'))

    render(<OwnerSchedulePage />)

    expect(await screen.findByText('Boom')).toBeInTheDocument()

    const retryBtn = screen.getByRole('button', { name: tCommon('button.retry') })
    fireEvent.click(retryBtn)

    await waitFor(() => {
      expect(staffService.getAllSchedules).toHaveBeenCalledTimes(2)
    })
  })
})
