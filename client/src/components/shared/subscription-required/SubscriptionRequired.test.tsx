import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { SubscriptionRequired } from './SubscriptionRequired'
import { useActiveSubscription } from '@/hooks/queries/useSubscriptionQueries'
import { useAuthStore } from '@/stores/authStore'

vi.mock('@/hooks/queries/useSubscriptionQueries', () => ({
  useActiveSubscription: vi.fn(),
}))

function renderGuard() {
  return render(
    <MemoryRouter initialEntries={['/member']}>
      <Routes>
        <Route element={<SubscriptionRequired />}>
          <Route path="/member" element={<div>Member content</div>} />
        </Route>
        <Route path="/member/subscription/setup" element={<div>Subscription setup</div>} />
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('SubscriptionRequired', () => {
  beforeEach(() => {
    localStorage.setItem('gym-locale', 'vi')
    vi.clearAllMocks()
    useAuthStore.getState().clearAuth()
  })

  it('shows a labelled spinner only while access is unresolved', () => {
    vi.mocked(useActiveSubscription).mockReturnValue({
      subscriptions: [],
      hasActiveSub: null,
      isLoading: true,
      isSuccess: false,
      isError: false,
      errorCode: null,
      checkedMemberId: '10',
      refetch: vi.fn(),
    })
    renderGuard()

    expect(screen.getByRole('status', { name: 'Đang kiểm tra quyền truy cập gói tập' })).toBeVisible()
    expect(screen.queryByText('Member content')).not.toBeInTheDocument()
  })

  it('renders member content after a successful active result', () => {
    vi.mocked(useActiveSubscription).mockReturnValue({
      subscriptions: [],
      hasActiveSub: true,
      isLoading: false,
      isSuccess: true,
      isError: false,
      errorCode: null,
      checkedMemberId: '10',
      refetch: vi.fn(),
    })
    renderGuard()

    expect(screen.getByText('Member content')).toBeVisible()
  })

  it('redirects a resolved inactive member to setup', () => {
    vi.mocked(useActiveSubscription).mockReturnValue({
      subscriptions: [],
      hasActiveSub: false,
      isLoading: false,
      isSuccess: true,
      isError: false,
      errorCode: null,
      checkedMemberId: '10',
      refetch: vi.fn(),
    })
    renderGuard()

    expect(screen.getByText('Subscription setup')).toBeVisible()
  })

  it('shows a retryable terminal error instead of an endless spinner', () => {
    const refetch = vi.fn()
    vi.mocked(useActiveSubscription).mockReturnValue({
      subscriptions: [],
      hasActiveSub: null,
      isLoading: false,
      isSuccess: false,
      isError: true,
      errorCode: 'network',
      checkedMemberId: '10',
      refetch,
    })
    renderGuard()

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('offers logout when the member profile is missing', () => {
    useAuthStore.getState().setAuth(
      {
        userId: '1',
        email: 'member@example.com',
        fullName: 'Member',
        roles: ['member'],
        memberId: null,
      },
      'token'
    )
    vi.mocked(useActiveSubscription).mockReturnValue({
      subscriptions: [],
      hasActiveSub: false,
      isLoading: false,
      isSuccess: false,
      isError: true,
      errorCode: 'missing_member_profile',
      checkedMemberId: null,
      refetch: vi.fn(),
    })
    renderGuard()

    fireEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    expect(screen.getByText('Login page')).toBeVisible()
    expect(useAuthStore.getState().user).toBeNull()
  })
})
