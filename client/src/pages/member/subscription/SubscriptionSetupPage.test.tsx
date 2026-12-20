import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import SubscriptionSetupPage from './SubscriptionSetupPage'
import packageService from '@/services/package.service'
import type { Package } from '@/types/package'
import subscriptionService from '@/services/subscription.service'
import { useAuthStore } from '@/stores/authStore'
import { makeSubscription } from '@/test/subscriptionFactory'
import { renderWithQueryClient, createTestQueryClient } from '@/test/query-test-utils'
import { queryKeys } from '@/lib/query-keys'

vi.mock('@/components/subscription/PackagePicker', () => ({
  PackagePicker: ({ packages }: { packages: Package[] }) => (
    <div>Packages loaded {packages.length}</div>
  ),
  PackagePickerSkeleton: () => <div>Package skeleton</div>,
}))

vi.mock('@/services/package.service', () => ({
  default: { list: vi.fn() },
}))

vi.mock('@/services/subscription.service', async () => {
  const actual = await vi.importActual<typeof import('@/services/subscription.service')>(
    '@/services/subscription.service'
  )
  return {
    ...actual,
    default: { ...actual.default, getByMember: vi.fn() },
  }
})

const mockedListPackages = vi.mocked(packageService.list)
const mockedGetByMember = vi.mocked(subscriptionService.getByMember)

function makePackage(overrides: Partial<Package> = {}): Package {
  return {
    packageId: '20',
    packageCode: 'STANDARD',
    name: 'Standard',
    durationDays: 30,
    price: '500000.00',
    benefits: null,
    includesPt: false,
    status: 'active',
    stats: null,
    createdAt: '2026-06-01T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  }
}

function setMemberAuth(memberId = '10') {
  useAuthStore.getState().setAuth(
    {
      userId: '1',
      email: 'member@example.com',
      fullName: 'Member',
      roles: ['member'],
      memberId,
    },
    'token'
  )
}

function renderSetup(queryClient = createTestQueryClient()) {
  return renderWithQueryClient(
    <MemoryRouter initialEntries={['/member/subscription/setup']}>
      <Routes>
        <Route path="/member" element={<div>Member dashboard</div>} />
        <Route path="/member/subscription/setup" element={<SubscriptionSetupPage />} />
        <Route path="/member/subscription/buy/payment" element={<div>Payment page</div>} />
      </Routes>
    </MemoryRouter>,
    { queryClient }
  )
}

describe('SubscriptionSetupPage subscription bootstrap', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().clearAuth()
    mockedListPackages.mockResolvedValue({
      data: [makePackage()],
      meta: { page: 1, pageSize: 10, total: 1 },
    })
  })

  it('does not recheck subscription when the cache already has inactive status for the current member', async () => {
    setMemberAuth('10')
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(queryKeys.subscription.member('10'), {
      subscriptions: [],
      hasActiveSub: false,
    })

    renderSetup(queryClient)

    await screen.findByText('Packages loaded 1')
    expect(mockedGetByMember).not.toHaveBeenCalled()
    expect(mockedListPackages).toHaveBeenCalledWith({ status: 'active' })
  })

  it('rechecks when cached inactive status belongs to another member', async () => {
    setMemberAuth('10')
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(queryKeys.subscription.member('99'), {
      subscriptions: [],
      hasActiveSub: false,
    })
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ memberId: '10', status: 'expired', endDate: '2026-06-30' }),
    ])

    renderSetup(queryClient)

    await screen.findByText('Packages loaded 1')
    expect(mockedGetByMember).toHaveBeenCalledWith('10', expect.anything())
  })

  it('redirects to member dashboard when recheck finds an active subscription', async () => {
    setMemberAuth('10')
    mockedGetByMember.mockResolvedValue([
      makeSubscription({ memberId: '10', status: 'active', endDate: '2099-01-01' }),
    ])

    renderSetup()

    await screen.findByText('Member dashboard')
    await waitFor(() => expect(mockedGetByMember).toHaveBeenCalledWith('10', expect.anything()))
  })
})
