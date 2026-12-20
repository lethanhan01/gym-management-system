// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useThemeStore, useTheme, resolveTheme, applyTheme } from './themeStore'

describe('themeStore — Runtime Theme Management & Zero FOUT', () => {
  beforeEach(() => {
    useThemeStore.setState({ theme: 'dark', resolvedTheme: 'dark' })
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.style.colorScheme = ''
    vi.clearAllMocks()
  })

  it('TC-TS-01: sets theme to light and syncs DOM attributes', () => {
    useThemeStore.getState().setTheme('light')

    const state = useThemeStore.getState()
    expect(state.theme).toBe('light')
    expect(state.resolvedTheme).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(document.documentElement.style.colorScheme).toBe('light')
  })

  it('TC-TS-02: sets theme to dark and syncs DOM attributes', () => {
    useThemeStore.getState().setTheme('light')
    useThemeStore.getState().setTheme('dark')

    const state = useThemeStore.getState()
    expect(state.theme).toBe('dark')
    expect(state.resolvedTheme).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('TC-TS-03: toggleTheme toggles between dark and light', () => {
    useThemeStore.getState().setTheme('dark')
    useThemeStore.getState().toggleTheme()

    expect(useThemeStore.getState().theme).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')

    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('TC-TS-04: normalizes legacy "system" and unknown values to default "dark"', () => {
    expect(resolveTheme('system')).toBe('dark')
    expect(resolveTheme(undefined)).toBe('dark')

    const applied = applyTheme('system')
    expect(applied).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('TC-TS-05: useTheme hook reflects correct state and helper flags', () => {
    const { result } = renderHook(() => useTheme())

    act(() => {
      result.current.setTheme('dark')
    })
    expect(result.current.isDark).toBe(true)
    expect(result.current.isLight).toBe(false)

    act(() => {
      result.current.setTheme('light')
    })
    expect(result.current.isDark).toBe(false)
    expect(result.current.isLight).toBe(true)
  })

  it('TC-TS-06: applyTheme and resolveTheme work standalone', () => {
    expect(resolveTheme('dark')).toBe('dark')
    expect(resolveTheme('light')).toBe('light')

    const applied = applyTheme('light')
    expect(applied).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })
})
