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

export interface FeatureFlagState {
  flags: FeatureFlags
  setFlag: (key: keyof FeatureFlags, enabled: boolean) => void
  isEnabled: (key: keyof FeatureFlags) => boolean
  resetFlags: () => void
}

export const useFeatureFlagStore = create<FeatureFlagState>((set, get) => ({
  flags: { ...DEFAULT_FLAGS },
  setFlag: (key, enabled) =>
    set((state) => ({
      flags: {
        ...state.flags,
        [key]: enabled,
      },
    })),
  isEnabled: (key) => Boolean(get().flags[key]),
  resetFlags: () => set({ flags: { ...DEFAULT_FLAGS } }),
}))
