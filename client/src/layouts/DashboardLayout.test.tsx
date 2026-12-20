import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import DashboardLayout from './DashboardLayout'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chat.store'
import subscriptionService from '@/services/subscription.service'
import { authService } from '@/services/auth.service'
import { makeSubscription } from '@/test/subscriptionFactory'
import { renderWithQueryClient, createTestQueryClient } from '@/test/query-test-utils'

vi.mock('@/components/shared/sidebar/Sidebar', () => ({
  Sidebar: ({
    isExpanded,
    onToggleExpand,
  }: {
    isExpanded?: boolean
    onToggleExpand?: () => void
  }) => (
    <div data-testid="mock-sidebar" data-expanded={String(isExpanded)}>
      Sidebar
      {onToggleExpand && (
        <button type="button" onClick={onToggleExpand}>
          Toggle Sidebar
        </button>
      )}
    </div>
  ),
}))
vi.mock('@/components/shared/topbar/Topbar', () => ({ Topbar: () => <div>Topbar</div> }))
const subscriptionExpiryCallbacks = vi.hoisted(() => [] as Array<() => void>)
const toastMock = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }))
vi.mock('@/hooks/useSubscriptionExpiry', () => ({
  useSubscriptionExpiry: vi.fn((callback: () => void) => {
    subscriptionExpiryCallbacks.push(callback)
  }),
}))
vi.mock('@/lib/toast', () => ({ toast: toastMock }))
vi.mock('@/services/subscription.service', async () => {
  const actual = await vi.importActual<typeof import('@/services/subscription.service')>(
    '@/services/subscription.service'
  )
  return {
    ...actual,
    default: { ...actual.default, getByMember: vi.fn() },
  }
})
vi.mock('@/services/auth.service', async () => {
  const actual = await vi.importActual<typeof import('@/services/auth.service')>(
    '@/services/auth.service'
  )
  return {
    ...actual,
    authService: { ...actual.authService, me: vi.fn() },
  }
})

const mockedGetByMember = vi.mocked(subscriptionService.getByMember)
const mockedMe = vi.mocked(authService.me)

function renderLayout(initialEntry = '/member', queryClient = createTestQueryClient()) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/member" element={<DashboardLayout />}>
          <Route index element={<div>Member page</div>} />
          <Route path="chat" element={<div>Chat page</div>} />
          <Route path="profile" element={<div>Profile page</div>} />
          <Route path="subscription/setup" element={<div>Setup page</div>} />
          <Route path="subscription/buy" element={<div>Buy page</div>} />
          <Route path="subscription/buy/payment" element={<div>Payment page</div>} />
          <Route path="subscription/renew" element={<div>Renew page</div>} />
          <Route path="subscription/renew/payment" element={<div>Renew payment page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
    { queryClient }
  )
}

function mockViewportMatchMedia(matchesDesktopWide: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const mql = {
    matches: matchesDesktopWide,
    media: '(min-width: 1024px)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((event: string, cb: (e: MediaQueryListEvent) => void) => {
      if (event === 'change') listeners.add(cb)
    }),
    removeEventListener: vi.fn((event: string, cb: (e: MediaQueryListEvent) => void) => {
      if (event === 'change') listeners.delete(cb)
    }),
    dispatchEvent: vi.fn(),
  }
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation(() => mql),
  })
  return {
    setMatches(next: boolean) {
      mql.matches = next
      listeners.forEach((cb) => cb({ matches: next, media: mql.media } as MediaQueryListEvent))
    },
  }
}

describe('DashboardLayout subscription orchestration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
    mockViewportMatchMedia(true)
    subscriptionExpiryCallbacks.length = 0
    useAuthStore.getState().clearAuth()
  })

  it('checks access when member is not the first role', async () => {
    useAuthStore.getState().setAuth(
      {
        userId: '1',
        email: 'member@example.com',
        fullName: 'Member',
        roles: ['staff', 'member'],
        memberId: '10',
      },
      'token'
    )
    mockedGetByMember.mockResolvedValue([makeSubscription({ endDate: '2099-01-01' })])

    renderLayout()

    await waitFor(() => expect(screen.getByText('Member page')).toBeVisible())
    expect(mockedGetByMember).toHaveBeenCalledTimes(1)
    expect(mockedMe).not.toHaveBeenCalled()
  })

  it('refreshes /auth/me once when memberId is missing', async () => {
    const user = {
      userId: '1',
      email: 'member@example.com',
      fullName: 'Member',
      roles: ['member'] as const,
      memberId: null,
    }
    useAuthStore.getState().setAuth({ ...user, roles: [...user.roles] }, 'token')
    mockedMe.mockResolvedValue({ ...user, roles: [...user.roles] })

    renderLayout()

    await waitFor(() => {
      expect(mockedMe).toHaveBeenCalledTimes(1)
    })
    expect(mockedGetByMember).not.toHaveBeenCalled()
  })

  it('forces an expired member from restricted member pages to subscription setup', async () => {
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
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ status: 'expired', endDate: '2026-06-30' }),
    ])

    renderLayout('/member')

    await waitFor(() => expect(screen.getByText('Setup page')).toBeVisible())
  })

  it('allows an expired member to access allowed utility pages like profile', async () => {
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
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ status: 'expired', endDate: '2026-06-30' }),
    ])

    renderLayout('/member/profile')

    await waitFor(() => expect(screen.getByText('Profile page')).toBeVisible())
  })

  it('keeps subscription setup accessible for an expired member', async () => {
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
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ status: 'expired', endDate: '2026-06-30' }),
    ])

    renderLayout('/member/subscription/setup')

    await waitFor(() => expect(screen.getByText('Setup page')).toBeVisible())
  })

  it('notifies the member when the subscription expires', async () => {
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
    mockedGetByMember.mockResolvedValue([makeSubscription({ endDate: '2099-01-01' })])

    renderLayout()

    act(() => {
      subscriptionExpiryCallbacks[0]?.()
    })

    expect(toastMock.error).toHaveBeenCalledWith('Gói tập đã hết hạn. Đang chuyển về trang đăng ký...')
  })

  it('toggles mobile sidebar drawer and closes via backdrop click', async () => {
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
    mockedGetByMember.mockResolvedValue([makeSubscription({ endDate: '2099-01-01' })])

    renderLayout()

    await waitFor(() => expect(screen.getByText('Sidebar')).toBeInTheDocument())

    // 1. Ban đầu backdrop chưa hiển thị
    expect(screen.queryByRole('button', { name: 'Đóng menu điều hướng' })).toBeNull()

    // 2. Click nút mở menu điều hướng trên mobile header
    const openMenuBtn = screen.getByRole('button', { name: 'Mở menu điều hướng' })
    act(() => {
      openMenuBtn.click()
    })

    // 3. Backdrop hiển thị với aria-label chuẩn
    const backdrop = screen.getByRole('button', { name: 'Đóng menu điều hướng' })
    expect(backdrop).toBeInTheDocument()

    // 4. Click backdrop để đóng menu
    act(() => {
      backdrop.click()
    })

    // 5. Backdrop biến mất sau khi đóng
    expect(screen.queryByRole('button', { name: 'Đóng menu điều hướng' })).toBeNull()
  })

  it('defaults sidebar expanded on desktop (>= 1024px) and collapsed on tablet (< 1024px)', async () => {
    useAuthStore.getState().setAuth(
      {
        userId: '2',
        email: 'staff@example.com',
        fullName: 'Staff',
        roles: ['staff'],
        memberId: null,
      },
      'token'
    )

    mockViewportMatchMedia(true)
    const { container, unmount } = renderLayout('/member')
    const desktopShell = container.querySelector('.rogym-dashboard-layout')
    expect(desktopShell).toHaveClass('has-sidebar', 'is-sidebar-expanded')
    expect(screen.getByTestId('mock-sidebar')).toHaveAttribute('data-expanded', 'true')
    unmount()

    mockViewportMatchMedia(false)
    const tabletRender = renderLayout('/member')
    const tabletShell = tabletRender.container.querySelector('.rogym-dashboard-layout')
    expect(tabletShell).toHaveClass('has-sidebar')
    expect(tabletShell).not.toHaveClass('is-sidebar-expanded')
    expect(screen.getByTestId('mock-sidebar')).toHaveAttribute('data-expanded', 'false')
  })

  it('toggles sidebar state manually and persists user preference to localStorage', () => {
    useAuthStore.getState().setAuth(
      {
        userId: '3',
        email: 'owner@example.com',
        fullName: 'Owner',
        roles: ['owner'],
        memberId: null,
      },
      'token'
    )

    mockViewportMatchMedia(true)
    const { container, unmount } = renderLayout('/member')
    const shell = container.querySelector('.rogym-dashboard-layout')
    expect(shell).toHaveClass('is-sidebar-expanded')

    act(() => {
      screen.getByRole('button', { name: 'Toggle Sidebar' }).click()
    })

    expect(shell).not.toHaveClass('is-sidebar-expanded')
    expect(window.localStorage.getItem('rogym-sidebar-expanded')).toBe('false')
    unmount()

    // Remounting preserves persisted collapsed preference even on wide desktop
    const remount = renderLayout('/member')
    expect(remount.container.querySelector('.rogym-dashboard-layout')).not.toHaveClass(
      'is-sidebar-expanded'
    )
    expect(screen.getByTestId('mock-sidebar')).toHaveAttribute('data-expanded', 'false')
  })

  it('keeps sidebar visible on non-setup allowed routes for expired members', async () => {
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
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ status: 'expired', endDate: '2026-06-30' }),
    ])

    const { container } = renderLayout('/member/profile')

    await waitFor(() => expect(screen.getByText('Profile page')).toBeVisible())
    expect(screen.getByText('Sidebar')).toBeInTheDocument()
    expect(container.querySelector('.rogym-dashboard-layout')).toHaveClass('has-sidebar')
  })

  it.each([
    ['/member/subscription/setup', 'Setup page'],
    ['/member/subscription/buy', 'Buy page'],
    ['/member/subscription/buy/payment', 'Payment page'],
    ['/member/subscription/renew', 'Renew page'],
    ['/member/subscription/renew/payment', 'Renew payment page'],
  ])('hides sidebar, mobile menu trigger, and BottomNav on %s while keeping Topbar', async (path, heading) => {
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
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ status: 'expired', endDate: '2026-06-30' }),
    ])

    const { container } = renderLayout(path)

    await waitFor(() => expect(screen.getByText(heading)).toBeVisible())
    expect(screen.queryByText('Sidebar')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Mở menu điều hướng' })).toBeNull()
    expect(container.querySelector('.rogym-dashboard-layout')).not.toHaveClass('has-sidebar', 'is-sidebar-expanded')
    expect(container.querySelector('.rogym-bottom-nav')).toBeNull()
    expect(screen.getByText('Topbar')).toBeInTheDocument()
  })

  it('does not auto-connect chat WebSocket on non-chat dashboard routes', async () => {
    const initSocketSpy = vi.fn()
    useChatStore.setState({ initSocket: initSocketSpy })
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
    mockedGetByMember.mockResolvedValue([makeSubscription({ endDate: '2099-01-01' })])

    renderLayout('/member')

    await waitFor(() => expect(screen.getByText('Member page')).toBeVisible())
    expect(initSocketSpy).not.toHaveBeenCalled()
  })

  it('uses full-bleed zero-padding main area and hides BottomNav on /member/chat', async () => {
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
    mockedGetByMember.mockResolvedValue([makeSubscription({ endDate: '2099-01-01' })])

    const { container } = renderLayout('/member/chat')

    await waitFor(() => expect(screen.getByText('Chat page')).toBeVisible())
    const main = screen.getByRole('main')
    expect(main).toHaveClass('p-0', 'overflow-hidden')
    expect(main).not.toHaveClass('px-4', 'pt-20', 'pb-24')
    expect(container.querySelector('.rogym-bottom-nav')).toBeNull()
  })
})
