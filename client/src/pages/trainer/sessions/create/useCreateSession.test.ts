import { createElement, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCreateSession } from './useCreateSession'
import { facilityService } from '@/services/facility.service'
import { memberService } from '@/services/member.service'
import { trainingSessionService } from '@/services/training-session.service'
import workoutService from '@/services/workout.service'
import type { TrainingSessionDetail } from '@/types/training-session'

vi.mock('@/services/facility.service', () => ({
  facilityService: {
    listRooms: vi.fn(),
  },
}))

vi.mock('@/services/member.service', () => ({
  memberService: {
    list: vi.fn(),
  },
}))

vi.mock('@/services/training-session.service', () => ({
  trainingSessionService: {
    getSession: vi.fn(),
    getTrainerAvailabilityForTrainer: vi.fn(),
    createSession: vi.fn(),
    updateSession: vi.fn(),
  },
}))

vi.mock('@/services/workout.service', () => ({
  default: {
    getPlans: vi.fn(),
    getAssignments: vi.fn(),
    assignPlan: vi.fn(),
  },
}))

function createWrapper(initialEntry: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        MemoryRouter,
        { initialEntries: [initialEntry] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: '/trainer/sessions/new', element: children }),
          createElement(Route, { path: '/trainer/sessions/:id/edit', element: children })
        )
      )
    )
  }
}

describe('useCreateSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(memberService.list).mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      totalPages: 1,
    })
    vi.mocked(facilityService.listRooms).mockResolvedValue([])
    vi.mocked(workoutService.getPlans).mockResolvedValue([])
    vi.mocked(workoutService.getAssignments).mockResolvedValue([])
    vi.mocked(trainingSessionService.getTrainerAvailabilityForTrainer).mockResolvedValue({
      date: '2026-12-01',
      trainer: { staffId: '5', fullName: 'Coach Alex', avatarFileId: null },
      slots: [],
    })
  })

  it('hydrates editable fields and derived plan metadata from existingSession in edit mode', async () => {
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000)
    const end = new Date(start.getTime() + 90 * 60 * 1000)
    const existingSession: TrainingSessionDetail = {
      sessionId: 'sess-1',
      memberId: 'mem-1',
      memberName: 'Member One',
      trainerStaffId: 'staff-1',
      trainerName: 'Coach Alex',
      roomId: 'room-2',
      roomName: 'Room 2',
      assignmentId: 'assign-1',
      planDayId: 'day-3',
      workoutPlan: { planId: 'plan-1', name: 'Hypertrophy A', description: null, status: 'active' },
      planDay: {
        planDayId: 'day-3',
        planId: 'plan-1',
        dayNumber: 3,
        weekNumber: 1,
        dayOfWeek: 3,
        name: 'Push Day',
        notes: null,
      },
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      status: 'scheduled',
      attendanceLogs: [],
    }
    vi.mocked(trainingSessionService.getSession).mockResolvedValue(existingSession)

    const { result } = renderHook(() => useCreateSession(), {
      wrapper: createWrapper('/trainer/sessions/sess-1/edit'),
    })

    await waitFor(() => {
      expect(result.current.memberId).toBe('mem-1')
    })

    expect(result.current.editing).toBe(true)
    expect(result.current.roomId).toBe('room-2')
    expect(result.current.selectedPlanDayId).toBe('day-3')
    expect(result.current.linkedPlanName).toBe('Hypertrophy A')
    expect(result.current.linkedPlanDayName).toBe('Push Day')
    expect(result.current.duration).toBe(90)
    expect(result.current.editBlocked).toBe(false)
  })

  it('derives editBlocked when existingSession is completed or in the past', async () => {
    const pastStart = new Date(Date.now() - 2 * 60 * 60 * 1000)
    const pastEnd = new Date(pastStart.getTime() + 60 * 60 * 1000)
    const completedSession: TrainingSessionDetail = {
      sessionId: 'sess-2',
      memberId: 'mem-2',
      memberName: 'Member Two',
      trainerStaffId: 'staff-1',
      trainerName: 'Coach Alex',
      roomId: 'room-1',
      roomName: 'Room 1',
      assignmentId: null,
      planDayId: null,
      workoutPlan: null,
      planDay: null,
      startTime: pastStart.toISOString(),
      endTime: pastEnd.toISOString(),
      status: 'completed',
      attendanceLogs: [],
    }
    vi.mocked(trainingSessionService.getSession).mockResolvedValue(completedSession)

    const { result } = renderHook(() => useCreateSession(), {
      wrapper: createWrapper('/trainer/sessions/sess-2/edit'),
    })

    await waitFor(() => {
      expect(result.current.editBlocked).toBe(true)
    })

    expect(result.current.error).toBeTruthy()
  })

  it('resets dependent plan and slot selections when memberId or selectedDate changes in create mode', async () => {
    vi.mocked(trainingSessionService.getTrainerAvailabilityForTrainer).mockResolvedValue({
      date: '2026-12-01',
      trainer: { staffId: '5', fullName: 'Coach Alex', avatarFileId: null },
      slots: [
        {
          slotIndex: 0,
          startTime: '2026-12-01T09:00:00.000Z',
          endTime: '2026-12-01T10:00:00.000Z',
          available: true,
        },
      ],
    })

    const { result } = renderHook(() => useCreateSession(), {
      wrapper: createWrapper('/trainer/sessions/new?memberId=mem-1'),
    })

    await waitFor(() => {
      expect(result.current.availabilitySlots).toHaveLength(1)
    })

    act(() => {
      result.current.setSelectedPlanId('plan-1')
      result.current.setSelectedPlanDayId('day-1')
      result.current.setSelectedSlot({
        startTime: '2026-12-01T09:00:00.000Z',
        endTime: '2026-12-01T10:00:00.000Z',
      })
    })

    expect(result.current.selectedPlanId).toBe('plan-1')
    expect(result.current.selectedPlanDayId).toBe('day-1')
    expect(result.current.selectedSlot).not.toBeNull()

    act(() => {
      result.current.setSelectedDate('2026-12-02')
    })

    expect(result.current.selectedSlot).toBeNull()
    expect(result.current.selectedPlanId).toBe('plan-1')

    act(() => {
      result.current.setSelectedSlot({
        startTime: '2026-12-02T09:00:00.000Z',
        endTime: '2026-12-02T10:00:00.000Z',
      })
      result.current.setMemberId('mem-2')
    })

    expect(result.current.memberId).toBe('mem-2')
    expect(result.current.selectedPlanId).toBe('')
    expect(result.current.selectedPlanDayId).toBe('')
    expect(result.current.selectedSlot).toBeNull()
  })
})
