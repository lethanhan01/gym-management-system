import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '@/stores/authStore'
import { renderWithQueryClient } from '@/test/query-test-utils'

vi.mock('@/hooks/queries/useSubscriptionQueries', () => ({
  useActiveSubscription: () => ({ hasActiveSub: true }),
}))

function renderSidebar(
  props: {
    isExpanded?: boolean
    onToggleExpand?: () => void
    isMobileOpen?: boolean
    onCloseMobile?: () => void
  } = {},
  initialEntry = '/member/subscription/current'
) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Sidebar {...props} />
    </MemoryRouter>
  )
}

describe('Sidebar controlled desktop and mobile behavior', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().setAuth(
      {
        userId: '1',
        email: 'member@example.com',
        fullName: 'Member',
        roles: ['member'],
        memberId: '10',
      },
      'token'
    )
  })

  it('stays continuously expanded on desktop and does not auto-collapse on mouse leave', () => {
    vi.useFakeTimers()
    try {
      const { container } = renderSidebar({ isExpanded: true })
      const aside = container.querySelector('aside')
      expect(aside).toHaveClass('rogym-sidebar', 'is-expanded')

      fireEvent.mouseEnter(aside!)
      fireEvent.mouseLeave(aside!)
      act(() => {
        vi.advanceTimersByTime(2500)
      })

      expect(aside).toHaveClass('is-expanded')
    } finally {
      vi.useRealTimers()
    }
  })

  it('renders desktop toggle button with aria-expanded and calls onToggleExpand', () => {
    const onToggleExpand = vi.fn()
    const { rerender } = renderSidebar({ isExpanded: true, onToggleExpand })

    const collapseBtn = screen.getByRole('button', { name: /Thu gọn thanh bên|collapseSidebar/i })
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(collapseBtn)
    expect(onToggleExpand).toHaveBeenCalledTimes(1)

    rerender(
      <MemoryRouter initialEntries={['/member/subscription/current']}>
        <Sidebar isExpanded={false} onToggleExpand={onToggleExpand} />
      </MemoryRouter>
    )

    const expandBtn = screen.getByRole('button', { name: /Mở rộng thanh bên|expandSidebar/i })
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows active subnav on mobile drawer even when desktop isExpanded is false and closes on Escape', () => {
    const onCloseMobile = vi.fn()
    const { container } = renderSidebar(
      { isExpanded: false, isMobileOpen: true, onCloseMobile },
      '/member/subscription/current'
    )

    const aside = container.querySelector('aside')
    expect(aside).toHaveClass('is-mobile-open')
    expect(container.querySelector('.rogym-sidebar__subnav.is-open')).not.toBeNull()

    onCloseMobile.mockClear()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onCloseMobile).toHaveBeenCalledTimes(1)
  })
})
