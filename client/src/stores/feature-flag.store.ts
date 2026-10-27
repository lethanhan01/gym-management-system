import { create } from 'zustand'

export interface FeatureFlags {
  enableVirtualTable: boolean
  enableNewAuthFlow: boolean
  enableTelemetry: boolean
  enableLanguageSwitch: boolean
}

const DEFAULT_FLAGS: FeatureFlags = {
  enableVirtualTable: false,
  enableNewAuthFlow: false,
  enableTelemetry: true,
  enableLanguageSwitch: true,
}

const STORAGE_KEY = 'rogym-feature-flags'

function loadSavedFlags(): FeatureFlags {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return { ...DEFAULT_FLAGS }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FeatureFlags>
      return { ...DEFAULT_FLAGS, ...parsed }
    }
  } catch {
    // Fallback an toàn về default nếu dữ liệu hỏng
  }
  return { ...DEFAULT_FLAGS }
}

function saveFlags(flags: FeatureFlags): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flags))
  } catch {
    // Bỏ qua lỗi storage
  }
}

export interface FeatureFlagState {
  flags: FeatureFlags
  setFlag: (key: keyof FeatureFlags, enabled: boolean) => void
  isEnabled: (key: keyof FeatureFlags) => boolean
  resetFlags: () => void
}

export const useFeatureFlagStore = create<FeatureFlagState>((set, get) => ({
  flags: loadSavedFlags(),
  setFlag: (key, enabled) => {
    const updated = {
      ...get().flags,
      [key]: enabled,
    }
    saveFlags(updated)
    set({ flags: updated })
  },
  isEnabled: (key) => Boolean(get().flags[key]),
  resetFlags: () => {
    saveFlags({ ...DEFAULT_FLAGS })
    set({ flags: { ...DEFAULT_FLAGS } })
  },
}))

/**
 * Atomic Selector Hook — Tiện ích kiểm tra cờ tính năng
 */
export const useFeatureFlag = (key: keyof FeatureFlags): boolean =>
  useFeatureFlagStore((s) => Boolean(s.flags[key]))

