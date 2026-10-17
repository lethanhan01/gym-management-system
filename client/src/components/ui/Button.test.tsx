import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { Button, ButtonLink, ButtonAnchor } from './Button'

describe('Button Primitive', () => {
  it('renders default button and handles click event', () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Bấm vào đây</Button>)

    const button = screen.getByRole('button', { name: 'Bấm vào đây' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('bg-action-primary')

    fireEvent.click(button)
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('renders modern variants correctly', () => {
    const { rerender } = render(<Button variant="secondary">Secondary</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-surface-elevated')

    rerender(<Button variant="outline">Outline</Button>)
    expect(screen.getByRole('button')).toHaveClass('border-line-subtle')

    rerender(<Button variant="ghost">Ghost</Button>)
    expect(screen.getByRole('button')).toHaveClass('text-fg-secondary')

    rerender(<Button variant="danger">Danger</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-status-danger-solid')

    rerender(<Button variant="link">Link</Button>)
    expect(screen.getByRole('button')).toHaveClass('underline-offset-4')

    rerender(<Button variant="plain">Plain</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-transparent')
  })

  it('supports semantic tone on outline and link variants', () => {
    const { rerender } = render(
      <Button variant="outline" tone="accent">
        Outline Accent
      </Button>
    )
    expect(screen.getByRole('button')).toHaveClass('text-action-accent')

    rerender(
      <Button variant="link" tone="accent">
        Link Accent
      </Button>
    )
    expect(screen.getByRole('button')).toHaveClass('text-action-accent')

    rerender(
      <Button variant="outline" tone="danger">
        Outline Danger
      </Button>
    )
    expect(screen.getByRole('button')).toHaveClass('text-status-danger-fg')
  })

  it('supports various sizes and fullWidth', () => {
    const { rerender } = render(<Button size="sm">Small</Button>)
    expect(screen.getByRole('button')).toHaveClass('h-8')

    rerender(<Button size="lg">Large</Button>)
    expect(screen.getByRole('button')).toHaveClass('h-12')

    rerender(<Button size="icon" aria-label="Icon Action" />)
    expect(screen.getByRole('button')).toHaveClass('aspect-square')

    rerender(<Button fullWidth>Full Width</Button>)
    expect(screen.getByRole('button')).toHaveClass('w-full')
  })

  it('handles loading state with spinner and accessibility attributes', () => {
    const handleClick = vi.fn()
    render(
      <Button loading loadingText="Đang xử lý..." onClick={handleClick}>
        Lưu thay đổi
      </Button>
    )

    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Đang xử lý...')).toBeInTheDocument()
    expect(screen.queryByText('Lưu thay đổi')).not.toBeInTheDocument()

    fireEvent.click(button)
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('handles disabled state properly', () => {
    const handleClick = vi.fn()
    render(
      <Button disabled onClick={handleClick}>
        Vô hiệu hóa
      </Button>
    )

    const button = screen.getByRole('button', { name: 'Vô hiệu hóa' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-disabled', 'true')

    fireEvent.click(button)
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('supports legacy variants through backward-compatible normalization', () => {
    const { rerender } = render(<Button variant="outline-white">Legacy Outline</Button>)
    expect(screen.getByRole('button')).toHaveClass('border-line-subtle')

    rerender(<Button variant="outline-green">Legacy Outline Green</Button>)
    expect(screen.getByRole('button')).toHaveClass('text-action-accent')

    rerender(<Button variant="text-accent">Legacy Text Accent</Button>)
    expect(screen.getByRole('button')).toHaveClass('text-action-accent')

    rerender(<Button variant="text-muted">Legacy Text Muted</Button>)
    expect(screen.getByRole('button')).toHaveClass('text-fg-secondary')

    rerender(<Button size="compact">Legacy Compact</Button>)
    expect(screen.getByRole('button')).toHaveClass('h-8')

    rerender(<Button wide>Legacy Wide</Button>)
    expect(screen.getByRole('button')).toHaveClass('w-full')
  })

  it('renders left and right icons correctly', () => {
    render(
      <Button
        leftIcon={<span data-testid="left-icon">L</span>}
        rightIcon={<span data-testid="right-icon">R</span>}
      >
        Icon Button
      </Button>
    )

    expect(screen.getByTestId('left-icon')).toBeInTheDocument()
    expect(screen.getByTestId('right-icon')).toBeInTheDocument()
    expect(screen.getByText('Icon Button')).toBeInTheDocument()
  })

  it('renders ButtonLink as a router link and guards disabled clicks', () => {
    const handleClick = vi.fn()
    const { unmount } = render(
      <MemoryRouter>
        <ButtonLink to="/dashboard" onClick={handleClick}>
          Về trang chủ
        </ButtonLink>
      </MemoryRouter>
    )

    const link = screen.getByRole('link', { name: 'Về trang chủ' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/dashboard')

    fireEvent.click(link)
    expect(handleClick).toHaveBeenCalledTimes(1)

    unmount()

    const handleDisabledClick = vi.fn()
    render(
      <MemoryRouter>
        <ButtonLink to="/dashboard" disabled onClick={handleDisabledClick}>
          Liên kết bị khóa
        </ButtonLink>
      </MemoryRouter>
    )

    const disabledLink = screen.getByRole('link', { name: 'Liên kết bị khóa' })
    expect(disabledLink).toHaveAttribute('aria-disabled', 'true')
    expect(disabledLink).toHaveClass('pointer-events-none')

    fireEvent.click(disabledLink)
    expect(handleDisabledClick).not.toHaveBeenCalled()
  })

  it('renders ButtonAnchor as external anchor tag', () => {
    render(
      <ButtonAnchor href="https://example.com" target="_blank" rel="noopener">
        Liên kết ngoài
      </ButtonAnchor>
    )

    const anchor = screen.getByRole('link', { name: 'Liên kết ngoài' })
    expect(anchor).toBeInTheDocument()
    expect(anchor).toHaveAttribute('href', 'https://example.com')
  })
})
