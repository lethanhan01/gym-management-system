import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Suspense } from 'react'
import { MemoryRouter, Outlet } from 'react-router-dom'
import { AppRoutes } from './AppRoutes'
import { useAuthStore } from '@/stores/authStore'
import { useSubscriptionStore } from '@/stores/subscriptionStore'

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

function renderWithRouter(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Suspense fallback={<div>Loading...</div>}>
        <AppRoutes />
      </Suspense>
    </MemoryRouter>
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
    useSubscriptionStore.setState({
      status: 'idle',
      hasActiveSub: false,
      checkedMemberId: null,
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
    useAuthStore.setState({
      user: {
        id: 'member-1',
        email: 'member@test.com',
        fullName: 'Test Member',
        roles: ['member'],
        isActive: true,
        createdAt: '2026-01-01',
      },
      token: 'mock-token',
      isAuthenticated: true,
      hasHydrated: true,
    })
    useSubscriptionStore.setState({
      status: 'success',
      hasActiveSub: true,
      checkedMemberId: 'member-1',
    })

    renderWithRouter('/member')
    expect(await screen.findByTestId('dashboard-layout')).toBeInTheDocument()
    expect(await screen.findByTestId('member-dashboard')).toBeInTheDocument()
  })
})
