import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, beforeEach } from 'vitest'
import { ThemeSegmentedControl } from './ThemeSegmentedControl'
import { useThemeStore } from '@/stores/themeStore'

describe('ThemeSegmentedControl UI Primitive', () => {
  beforeEach(() => {
    useThemeStore.setState({ theme: 'dark', resolvedTheme: 'dark' })
    document.documentElement.dataset.theme = 'dark'
  })

  it('TC-SC-01: renders radiogroup with Light and Dark theme options', () => {
    render(<ThemeSegmentedControl />)
    const radiogroup = screen.getByRole('radiogroup')
    expect(radiogroup).toBeInTheDocument()

    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(2)
  })

  it('TC-SC-02: marks current active theme with aria-checked="true"', () => {
    render(<ThemeSegmentedControl />)
    const radios = screen.getAllByRole('radio')

    // Light (0), Dark (1)
    expect(radios[0]).toHaveAttribute('aria-checked', 'false')
    expect(radios[1]).toHaveAttribute('aria-checked', 'true')
  })

  it('TC-SC-03: clicking option changes theme in store and DOM', () => {
    render(<ThemeSegmentedControl />)
    const radios = screen.getAllByRole('radio')

    // Click Light
    fireEvent.click(radios[0])
    expect(useThemeStore.getState().theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')

    // Click Dark
    fireEvent.click(radios[1])
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('TC-SC-04: supports keyboard navigation using Arrow keys (W3C APG)', () => {
    render(<ThemeSegmentedControl />)
    const radios = screen.getAllByRole('radio')

    // Dark is index 1. Press ArrowRight -> wraps around to Light (index 0)
    fireEvent.keyDown(radios[1], { key: 'ArrowRight' })
    expect(useThemeStore.getState().theme).toBe('light')

    // From Light (index 0), ArrowLeft wraps to Dark (index 1)
    fireEvent.keyDown(radios[0], { key: 'ArrowLeft' })
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('TC-SC-05: supports fullWidth prop', () => {
    render(<ThemeSegmentedControl fullWidth />)
    const radiogroup = screen.getByRole('radiogroup')
    expect(radiogroup).toHaveClass('w-full')
    const radios = screen.getAllByRole('radio')
    radios.forEach((radio) => {
      expect(radio).toHaveClass('flex-auto', 'whitespace-nowrap')
    })
  })
})
