import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  useWorkoutSessionControlStore,
  type WorkoutSessionControl,
} from './workoutSessionControlStore'
import { useAuthStore } from './authStore'

describe('workoutSessionControlStore', () => {
  beforeEach(() => {
    useWorkoutSessionControlStore.getState().resetControls()
    vi.clearAllMocks()
  })

  it('TC-WSC-01: initializes with controls as null', () => {
    expect(useWorkoutSessionControlStore.getState().controls).toBeNull()
  })

  it('TC-WSC-02: setControls updates the active control handlers and status', () => {
    const mockControls: WorkoutSessionControl = {
      status: 'running',
      startTimer: vi.fn(),
      pauseTimer: vi.fn(),
      resumeTimer: vi.fn(),
      retrySave: vi.fn(),
    }

    useWorkoutSessionControlStore.getState().setControls(mockControls)
    expect(useWorkoutSessionControlStore.getState().controls?.status).toBe('running')
  })

  it('TC-WSC-03: resetControls resets controls back to null', () => {
    const mockControls: WorkoutSessionControl = {
      status: 'paused',
      startTimer: vi.fn(),
      pauseTimer: vi.fn(),
      resumeTimer: vi.fn(),
      retrySave: vi.fn(),
    }

    useWorkoutSessionControlStore.getState().setControls(mockControls)
    expect(useWorkoutSessionControlStore.getState().controls).not.toBeNull()

    useWorkoutSessionControlStore.getState().resetControls()
    expect(useWorkoutSessionControlStore.getState().controls).toBeNull()
  })

  it('TC-WSC-04: clears controls automatically when clearAuth (logout) is called', () => {
    const mockControls: WorkoutSessionControl = {
      status: 'running',
      startTimer: vi.fn(),
      pauseTimer: vi.fn(),
      resumeTimer: vi.fn(),
      retrySave: vi.fn(),
    }

    useWorkoutSessionControlStore.getState().setControls(mockControls)
    expect(useWorkoutSessionControlStore.getState().controls).not.toBeNull()

    // Trigger logout
    useAuthStore.getState().clearAuth()

    expect(useWorkoutSessionControlStore.getState().controls).toBeNull()
  })
})
