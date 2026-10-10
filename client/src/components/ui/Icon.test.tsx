import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Check, Heart } from 'lucide-react'
import { Icon, type IconSize, type IconTone } from './Icon'

describe('Icon UI Primitive Component', () => {
  it('renders default icon with size md (20px) and aria-hidden="true" when no label is provided', () => {
    const { container } = render(<Icon icon={Check} data-testid="test-icon" />)
    const svg = container.querySelector('svg')

    expect(svg).toBeInTheDocument()
    expect(svg).toHaveAttribute('width', '20')
    expect(svg).toHaveAttribute('height', '20')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).not.toHaveAttribute('role')
    expect(svg).not.toHaveAttribute('aria-label')
  })

  it('renders with accessibility attributes when label is provided', () => {
    const { container } = render(<Icon icon={Heart} label="Thích bài viết" />)
    const svg = container.querySelector('svg')

    expect(svg).toBeInTheDocument()
    expect(svg).toHaveAttribute('role', 'img')
    expect(svg).toHaveAttribute('aria-label', 'Thích bài viết')
    expect(svg).not.toHaveAttribute('aria-hidden')
    expect(screen.getByRole('img', { name: 'Thích bài viết' })).toBe(svg)
  })

  it('correctly maps predefined size presets to pixel dimensions', () => {
    const sizeMap: Record<IconSize, string> = {
      xs: '14',
      sm: '16',
      md: '20',
      lg: '24',
      xl: '32',
    }

    for (const [size, expectedPx] of Object.entries(sizeMap)) {
      const { container } = render(
        <Icon icon={Check} size={size as IconSize} data-testid={`icon-${size}`} />
      )
      const svg = container.querySelector('svg')
      expect(svg).toHaveAttribute('width', expectedPx)
      expect(svg).toHaveAttribute('height', expectedPx)
    }
  })

  it('supports custom numeric size', () => {
    const { container } = render(<Icon icon={Check} size={48} />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('width', '48')
    expect(svg).toHaveAttribute('height', '48')
  })

  it('applies correct tone classes', () => {
    const toneClassMap: Record<IconTone, string> = {
      primary: 'text-primary',
      muted: 'text-muted-foreground',
      dim: 'text-dim',
      teal: 'text-accent',
      error: 'text-destructive',
      inherit: '',
    }

    for (const [tone, expectedClass] of Object.entries(toneClassMap)) {
      const { container } = render(
        <Icon icon={Check} tone={tone as IconTone} />
      )
      const svg = container.querySelector('svg')
      if (expectedClass) {
        expect(svg).toHaveClass(expectedClass)
      }
    }
  })

  it('merges custom className without losing tone classes', () => {
    const { container } = render(
      <Icon icon={Check} tone="teal" className="custom-spin-class" />
    )
    const svg = container.querySelector('svg')
    expect(svg).toHaveClass('text-accent')
    expect(svg).toHaveClass('custom-spin-class')
  })

  it('forwards ref to the underlying SVG element', () => {
    const ref = React.createRef<SVGSVGElement>()
    render(<Icon icon={Check} ref={ref} />)
    expect(ref.current).toBeInstanceOf(SVGElement)
  })
})
