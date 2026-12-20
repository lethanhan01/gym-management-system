import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import i18n from '@/lib/i18n'
import RevenuePage from './RevenuePage'
import { reportService } from '@/services/report.service'
import type { RevenueData, RenewalData, MemberData, TopPackageItem } from '@/types/report'

vi.mock('@/services/report.service', () => ({
  reportService: {
    getRevenue: vi.fn(),
    getRenewals: vi.fn(),
    getMembers: vi.fn(),
    getTopPackages: vi.fn(),
  },
}))

// Mock DOM APIs required by Radix UI Select in JSDOM
window.HTMLElement.prototype.scrollIntoView = vi.fn()
window.HTMLElement.prototype.hasPointerCapture = vi.fn(() => false)
window.HTMLElement.prototype.releasePointerCapture = vi.fn()

const translate = i18n.t.bind(i18n) as unknown as (
  key: string,
  opts?: Record<string, unknown>
) => string
const tOwner = (key: string, opts?: Record<string, unknown>) => translate(`owner:${key}`, opts)
const tCommon = (key: string, opts?: Record<string, unknown>) => translate(`common:${key}`, opts)

const mockRevenueCurrent: RevenueData = {
  total: '15000000',
  currency: 'VND',
  breakdown: [
    { date: '2026-10-01', amount: '5000000' },
    { date: '2026-10-02', amount: '10000000' },
  ],
}

const mockRevenuePrev: RevenueData = {
  total: '10000000',
  currency: 'VND',
  breakdown: [{ date: '2026-09-01', amount: '10000000' }],
}

const mockRenewals: RenewalData = {
  renewed: 16,
  churned: 4,
  renewalRate: 80.0,
}

const mockMembers: MemberData = {
  total: 25,
  breakdown: [],
}

const mockTopPackages: TopPackageItem[] = [
  { packageId: 'pkg-1', name: 'Gói VIP 12 Tháng', price: '12000000', durationDays: 365, count: 20 },
  { packageId: 'pkg-2', name: 'Gói Standard 6 Tháng', price: '6500000', durationDays: 180, count: 15 },
  { packageId: 'pkg-3', name: 'Gói Basic 3 Tháng', price: '3500000', durationDays: 90, count: 10 },
  { packageId: 'pkg-4', name: 'Gói Sinh Viên 1 Tháng', price: '1200000', durationDays: 30, count: 8 },
  { packageId: 'pkg-5', name: 'Gói Trải Nghiệm 2 Tuần', price: '500000', durationDays: 14, count: 4 },
]

function setupServiceSuccess() {
  vi.mocked(reportService.getRevenue).mockImplementation(({ to }) => {
    if (to && to < '2026-10-01') {
      return Promise.resolve(mockRevenuePrev)
    }
    return Promise.resolve(mockRevenueCurrent)
  })
  vi.mocked(reportService.getRenewals).mockResolvedValue(mockRenewals)
  vi.mocked(reportService.getMembers).mockResolvedValue(mockMembers)
  vi.mocked(reportService.getTopPackages).mockResolvedValue(mockTopPackages)
}

describe('Owner RevenuePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setupServiceSuccess()
  })

  it('renders KPI stat cards, chart title, and loads initial revenue data', async () => {
    render(<RevenuePage />)

    // Verify page header
    expect(await screen.findByText(tOwner('reports.revenue.title'))).toBeInTheDocument()

    // Verify KPI cards
    expect(screen.getByText(tOwner('reports.revenue.kpi.totalRevenue'))).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.revenue.kpi.newMembers'))).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.revenue.kpi.renewalRate'))).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.revenue.kpi.vsLastPeriod'))).toBeInTheDocument()

    // Verify member count rendered inside new members stat card
    const membersCard = screen
      .getByText(tOwner('reports.revenue.kpi.newMembers'))
      .closest('article')
    expect(membersCard).not.toBeNull()
    expect(within(membersCard as HTMLElement).getByText('25')).toBeInTheDocument()

    // Verify renewal rate rendered
    expect(screen.getByText('80.0%')).toBeInTheDocument()

    // Verify chart section title
    expect(screen.getByText(tOwner('reports.revenue.chartTitle'))).toBeInTheDocument()

    // Verify initial APIs called
    expect(reportService.getRevenue).toHaveBeenCalled()
    expect(reportService.getRenewals).toHaveBeenCalled()
    expect(reportService.getMembers).toHaveBeenCalled()
    expect(reportService.getTopPackages).toHaveBeenCalled()
  })

  it('switches filter mode tabs between Month, Week, Quarter, and Custom', async () => {
    render(<RevenuePage />)
    await screen.findByText(tOwner('reports.revenue.title'))

    // Switch to Week tab
    const weekBtn = screen.getByRole('button', { name: tOwner('reports.revenue.tabs.week') })
    fireEvent.click(weekBtn)
    expect(weekBtn).toHaveAttribute('aria-pressed', 'true')

    // Switch to Quarter tab
    const quarterBtn = screen.getByRole('button', { name: tOwner('reports.revenue.tabs.quarter') })
    fireEvent.click(quarterBtn)
    expect(quarterBtn).toHaveAttribute('aria-pressed', 'true')

    // Switch to Custom tab
    const customBtn = screen.getByRole('button', { name: tOwner('reports.revenue.tabs.custom') })
    fireEvent.click(customBtn)
    expect(customBtn).toHaveAttribute('aria-pressed', 'true')

    // In Custom tab, view report button should be present
    expect(screen.getByRole('button', { name: tOwner('reports.revenue.viewReport') })).toBeInTheDocument()
  })

  it('filters by payment method and triggers report reload', async () => {
    render(<RevenuePage />)
    await screen.findByText(tOwner('reports.revenue.title'))

    // Initially called with undefined payment method
    expect(reportService.getRevenue).toHaveBeenCalledWith({
      from: expect.any(String),
      to: expect.any(String),
      method: undefined,
    })

    // Open Payment Method Radix select trigger
    const selectTrigger = screen.getByRole('combobox', {
      name: tOwner('reports.revenue.filter.method'),
    })
    fireEvent.click(selectTrigger)

    // Select "Chuyển khoản" option
    const transferOption = await screen.findByRole('option', {
      name: tOwner('reports.revenue.paymentMethod.transfer'),
    })
    fireEvent.click(transferOption)

    // Verify reportService called with bank_card method
    await waitFor(() => {
      expect(reportService.getRevenue).toHaveBeenCalledWith({
        from: expect.any(String),
        to: expect.any(String),
        method: 'bank_card',
      })
    })
  })

  it('renders top packages list and toggles expand/collapse', async () => {
    render(<RevenuePage />)
    await screen.findByText(tOwner('reports.revenue.topPackages'))

    // First 3 packages should be visible
    expect(screen.getByText('Gói VIP 12 Tháng')).toBeInTheDocument()
    expect(screen.getByText('Gói Standard 6 Tháng')).toBeInTheDocument()
    expect(screen.getByText('Gói Basic 3 Tháng')).toBeInTheDocument()

    // 4th and 5th packages should NOT be visible initially
    expect(screen.queryByText('Gói Sinh Viên 1 Tháng')).toBeNull()
    expect(screen.queryByText('Gói Trải Nghiệm 2 Tuần')).toBeNull()

    // Toggle expand button: "Xem thêm (2 gói)"
    const expandBtn = screen.getByRole('button', {
      name: tOwner('reports.revenue.showMore', { count: 2 }),
    })
    fireEvent.click(expandBtn)

    // Now all 5 packages are visible
    expect(screen.getByText('Gói Sinh Viên 1 Tháng')).toBeInTheDocument()
    expect(screen.getByText('Gói Trải Nghiệm 2 Tuần')).toBeInTheDocument()

    // Button text changes to "Thu gọn"
    const collapseBtn = screen.getByRole('button', {
      name: tOwner('reports.revenue.collapse'),
    })
    expect(collapseBtn).toBeInTheDocument()

    // Click collapse
    fireEvent.click(collapseBtn)

    // 4th package is hidden again
    expect(screen.queryByText('Gói Sinh Viên 1 Tháng')).toBeNull()
  })

  it('handles error state on API failure and retries successfully', async () => {
    vi.mocked(reportService.getRevenue).mockRejectedValueOnce({})

    render(<RevenuePage />)

    // Error message should be displayed
    const retryBtn = await screen.findByRole('button', {
      name: tCommon('button.retry'),
    })
    expect(retryBtn).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.revenue.loadFailed'))).toBeInTheDocument()

    // Restore success for retry
    setupServiceSuccess()

    // Click retry
    fireEvent.click(retryBtn)

    // Data should reload and KPI cards reappear
    expect(await screen.findByText(tOwner('reports.revenue.chartTitle'))).toBeInTheDocument()
    expect(screen.getByText(tOwner('reports.revenue.kpi.totalRevenue'))).toBeInTheDocument()
  })

  it('formats 0..1 ratio renewalRate as percentage (e.g. 0.333 -> 33.3%)', async () => {
    vi.mocked(reportService.getRenewals).mockResolvedValue({
      renewed: 1,
      churned: 2,
      renewalRate: 0.333,
    })

    render(<RevenuePage />)

    expect(await screen.findByText('33.3%')).toBeInTheDocument()
  })
})
