import { create } from 'zustand'
import { onLogout } from './authStore'

export type WorkoutSessionControlStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'saving'
  | 'save-error'
  | 'completed'

export interface WorkoutSessionControl {
  status: WorkoutSessionControlStatus
  startTimer: () => void
  pauseTimer: () => void
  resumeTimer: () => void
  retrySave: () => void
}

interface WorkoutSessionControlState {
  controls: WorkoutSessionControl | null
  setControls: (controls: WorkoutSessionControl | null) => void
  resetControls: () => void
}

export const useWorkoutSessionControlStore = create<WorkoutSessionControlState>((set) => ({
  controls: null,
  setControls: (controls) => set({ controls }),
  resetControls: () => set({ controls: null }),
}))

// Đăng ký dọn dẹp timer session khi người dùng đăng xuất (Gate 4 Zero-Leak)
onLogout(() => {
  useWorkoutSessionControlStore.getState().resetControls()
})

/**
 * Atomic Selector Hook — Tiện ích truy xuất controls
 */
export const useWorkoutControls = (): WorkoutSessionControl | null =>
  useWorkoutSessionControlStore((s) => s.controls)

