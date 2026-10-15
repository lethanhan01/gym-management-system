import { describe, it, expect, beforeEach } from 'vitest'
import { useFeatureFlagStore } from './feature-flag.store'

describe('Feature Flag Store (feature-flag.store.ts)', () => {
  beforeEach(() => {
    useFeatureFlagStore.getState().resetFlags()
  })

  it('initializes with default feature flags', () => {
    const { flags, isEnabled } = useFeatureFlagStore.getState()
    expect(flags.enableVirtualTable).toBe(false)
    expect(flags.enableNewAuthFlow).toBe(false)
    expect(flags.enableTelemetry).toBe(true)
    expect(flags.enableLanguageSwitch).toBe(true)
    expect(isEnabled('enableTelemetry')).toBe(true)
    expect(isEnabled('enableVirtualTable')).toBe(false)
  })

  it('updates a specific feature flag when setFlag is invoked', () => {
    useFeatureFlagStore.getState().setFlag('enableVirtualTable', true)
    expect(useFeatureFlagStore.getState().flags.enableVirtualTable).toBe(true)
    expect(useFeatureFlagStore.getState().isEnabled('enableVirtualTable')).toBe(true)
  })

  it('resets all feature flags back to default state', () => {
    useFeatureFlagStore.getState().setFlag('enableVirtualTable', true)
    useFeatureFlagStore.getState().setFlag('enableTelemetry', false)
    expect(useFeatureFlagStore.getState().flags.enableVirtualTable).toBe(true)

    useFeatureFlagStore.getState().resetFlags()
    expect(useFeatureFlagStore.getState().flags.enableVirtualTable).toBe(false)
    expect(useFeatureFlagStore.getState().flags.enableTelemetry).toBe(true)
  })
})
