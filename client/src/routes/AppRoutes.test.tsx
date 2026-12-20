import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Suspense } from 'react'
import { MemoryRouter, Outlet } from 'react-router-dom'
import { AppRoutes } from './AppRoutes'
import { useAuthStore } from '@/stores/authStore'

import { createTestQueryClient } from '@/test/query-test-utils'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'

// Mock các trang lazy-load bằng placeholder gọn nhẹ
vi.mock('../pages/home/HomePage', () => ({
  default: () => <div data-testid="home-page">Home Page Content</div>,
}))

vi.mock('../pages/auth/LoginPage', () => ({
  default: () => <div data-testid="login-page">Login Page Content</div>,
}))

vi.mock('../pages/member/DashboardPage', () => ({
  default: () => <div data-testid="member-dashboard">Member Dashboard Content</div>,
}))

vi.mock('../layouts/AuthLayout', () => ({
  default: () => (
    <div data-testid="auth-layout">
      <Outlet />
    </div>
  ),
}))

vi.mock('../layouts/DashboardLayout', () => ({
  default: () => (
    <div data-testid="dashboard-layout">
      <Outlet />
    </div>
  ),
}))

function renderWithRouter(initialPath: string, client?: QueryClient) {
  const queryClient = client ?? createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Suspense fallback={<div>Loading...</div>}>
          <AppRoutes />
        </Suspense>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('AppRoutes Modular Routing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: true,
    })
  })

  it('renders HomePage on public root route "/"', async () => {
    renderWithRouter('/')
    expect(await screen.findByTestId('home-page')).toBeInTheDocument()
  })

  it('renders LoginPage within AuthLayout on "/login"', async () => {
    renderWithRouter('/login')
    expect(await screen.findByTestId('auth-layout')).toBeInTheDocument()
    expect(await screen.findByTestId('login-page')).toBeInTheDocument()
  })

  it('redirects unknown route to "/" fallback and displays HomePage', async () => {
    renderWithRouter('/unknown-path-that-does-not-exist')
    expect(await screen.findByTestId('home-page')).toBeInTheDocument()
  })

  it('redirects unauthenticated user accessing protected "/member" to "/login"', async () => {
    renderWithRouter('/member')
    expect(await screen.findByTestId('login-page')).toBeInTheDocument()
  })

  it('renders Member Dashboard for authenticated member with active subscription', async () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(queryKeys.subscription.member('member-1'), {
      subscriptions: [{ subscriptionId: 'sub-1', status: 'active', endDate: '2099-01-01' }],
      hasActiveSub: true,
    })

    useAuthStore.setState({
      user: {
        userId: 'member-1',
        memberId: 'member-1',
        email: 'member@test.com',
        fullName: 'Test Member',
        roles: ['member'],
      },
      token: 'mock-token',
      isAuthenticated: true,
      hasHydrated: true,
    })

    renderWithRouter('/member', queryClient)
    expect(await screen.findByTestId('dashboard-layout')).toBeInTheDocument()
    expect(await screen.findByTestId('member-dashboard')).toBeInTheDocument()
  })
})
